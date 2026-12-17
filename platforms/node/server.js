"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const HOST = process.env.CC_HOST || "127.0.0.1";
const PORT = Number(process.env.CC_PORT || 4173);
const APP_ROOT = path.resolve(__dirname, "../..");
const DATA_DIR = path.resolve(process.env.CC_DATA_DIR || path.join(__dirname, "data"));
const DATA_FILE = path.join(DATA_DIR, "progress.json");
const MAX_BODY_BYTES = 512 * 1024;
const PYTHON_ENABLED = process.env.CC_ENABLE_PYTHON === "1" && ["127.0.0.1", "::1", "localhost"].includes(HOST);
const BUNDLED_PYTHON = process.platform === "win32"
    ? path.join(APP_ROOT, "runtime", "python", "python.exe")
    : path.join(APP_ROOT, "runtime", "python", "bin", "python3");
const PYTHON_EXECUTABLE = process.env.CC_PYTHON || (fs.existsSync(BUNDLED_PYTHON) ? BUNDLED_PYTHON : (process.platform === "win32" ? "python" : "python3"));
const PYTHON_RUNNER = path.join(__dirname, "python_runner.py");
const PYTHON_TIMEOUT_MS = Number(process.env.CC_PYTHON_TIMEOUT_MS || 2500);
const MAX_PYTHON_OUTPUT = 128 * 1024;
let activePythonJobs = 0;
const allowedExtensions = new Map([
    [".html", "text/html; charset=utf-8"], [".js", "text/javascript; charset=utf-8"],
    [".css", "text/css; charset=utf-8"], [".json", "application/json; charset=utf-8"],
    [".svg", "image/svg+xml"], [".png", "image/png"], [".jpg", "image/jpeg"],
    [".jpeg", "image/jpeg"], [".ico", "image/x-icon"]
]);

function loadStore() {
    try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
    catch { return { version: 1, learners: {} }; }
}

function saveStore(store) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const temporary = `${DATA_FILE}.tmp`;
    fs.writeFileSync(temporary, JSON.stringify(store, null, 2), "utf8");
    fs.renameSync(temporary, DATA_FILE);
}

function sendJson(response, status, body, headers = {}) {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
    response.end(JSON.stringify(body));
}

function learnerId(request) {
    const value = request.headers["x-learner-id"];
    return typeof value === "string" && /^[a-f0-9-]{16,64}$/i.test(value) ? value : null;
}

function readJsonBody(request) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        request.on("data", (chunk) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(Object.assign(new Error("Request body is too large."), { status: 413 }));
                request.destroy();
                return;
            }
            chunks.push(chunk);
        });
        request.on("end", () => {
            try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
            catch { reject(Object.assign(new Error("Invalid JSON."), { status: 400 })); }
        });
        request.on("error", reject);
    });
}

function validateSnapshot(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (value.completedChallenges && !Array.isArray(value.completedChallenges)) return false;
    if (value.completedChallenges && value.completedChallenges.some((id) => typeof id !== "string" || id.length > 80)) return false;
    return true;
}


function pythonRequestAllowed(request) {
    const contentType = String(request.headers["content-type"] || "").toLowerCase();
    if (!contentType.startsWith("application/json")) return false;
    const origin = request.headers.origin;
    if (!origin) return true;
    try {
        const parsed = new URL(origin);
        return parsed.host === request.headers.host && ["http:", "https:"].includes(parsed.protocol);
    } catch {
        return false;
    }
}

function executePython(payload) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    return new Promise((resolve, reject) => {
        const safeEnvironment = {
            PATH: process.env.PATH || "",
            SYSTEMROOT: process.env.SYSTEMROOT || "",
            WINDIR: process.env.WINDIR || "",
            TEMP: process.env.TEMP || "",
            TMP: process.env.TMP || "",
            PYTHONIOENCODING: "utf-8",
            PYTHONUTF8: "1"
        };
        const child = spawn(PYTHON_EXECUTABLE, ["-I", "-S", "-B", PYTHON_RUNNER], {
            cwd: DATA_DIR,
            env: safeEnvironment,
            windowsHide: true,
            stdio: ["pipe", "pipe", "pipe"]
        });
        const stdout = [];
        const stderr = [];
        let outputBytes = 0;
        let settled = false;

        const finish = (callback) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            callback();
        };
        const collect = (target) => (chunk) => {
            outputBytes += chunk.length;
            if (outputBytes > MAX_PYTHON_OUTPUT) {
                child.kill();
                finish(() => reject(Object.assign(new Error("Python output exceeded the lesson limit."), { status: 413 })));
                return;
            }
            target.push(chunk);
        };

        child.stdout.on("data", collect(stdout));
        child.stderr.on("data", collect(stderr));
        child.on("error", (error) => finish(() => reject(Object.assign(new Error(`Python could not start: ${error.message}`), { status: 503 }))));
        child.on("close", (code) => finish(() => {
            const errorText = Buffer.concat(stderr).toString("utf8").trim();
            if (code !== 0) {
                reject(Object.assign(new Error(errorText || "The Python worker stopped unexpectedly."), { status: 500 }));
                return;
            }
            try {
                resolve(JSON.parse(Buffer.concat(stdout).toString("utf8")));
            } catch {
                reject(Object.assign(new Error("The Python worker returned an invalid response."), { status: 500 }));
            }
        }));
        const timer = setTimeout(() => {
            child.kill();
            finish(() => resolve({ ok: false, error: `The program exceeded the ${PYTHON_TIMEOUT_MS / 1000} second lesson limit.`, kind: "timeout" }));
        }, PYTHON_TIMEOUT_MS);

        child.stdin.end(JSON.stringify(payload));
    });
}

async function handleApi(request, response, pathname) {
    if (pathname === "/api/health" && request.method === "GET") {
        sendJson(response, 200, { ok: true, edition: "node-portable", version: 1, pythonExecution: PYTHON_ENABLED });
        return true;
    }

    if (pathname === "/api/python/run" && request.method === "POST") {
        if (!PYTHON_ENABLED) {
            sendJson(response, 503, { error: "Local Python execution is disabled." });
            return true;
        }
        if (!pythonRequestAllowed(request)) {
            sendJson(response, 403, { error: "Only same-origin JSON requests are accepted." });
            return true;
        }
        if (activePythonJobs >= 2) {
            sendJson(response, 429, { error: "The lesson runner is busy. Try again shortly." });
            return true;
        }
        const body = await readJsonBody(request);
        if (typeof body.code !== "string" || body.code.length > 20000) {
            sendJson(response, 422, { error: "Python code must be 20,000 characters or fewer." });
            return true;
        }
        activePythonJobs += 1;
        try {
            sendJson(response, 200, await executePython({
                code: body.code,
                inputs: Array.isArray(body.inputs) ? body.inputs : [],
                files: body.files && typeof body.files === "object" ? body.files : {}
            }));
        } finally {
            activePythonJobs -= 1;
        }
        return true;
    }

    if (pathname === "/api/learner" && request.method === "POST") {
        const id = crypto.randomUUID();
        sendJson(response, 201, { learnerId: id });
        return true;
    }

    if (pathname === "/api/progress") {
        const id = learnerId(request);
        if (!id) {
            sendJson(response, 401, { error: "A valid X-Learner-Id header is required." });
            return true;
        }
        const store = loadStore();

        if (request.method === "GET") {
            sendJson(response, 200, store.learners[id] || { learnerId: id, revision: 0, updatedAt: null, snapshot: {} });
            return true;
        }

        if (request.method === "PUT") {
            const body = await readJsonBody(request);
            if (!validateSnapshot(body.snapshot)) {
                sendJson(response, 422, { error: "snapshot must be an object with valid progress fields." });
                return true;
            }
            const current = store.learners[id] || { revision: 0 };
            const expectedRevision = Number(body.revision || 0);
            if (expectedRevision !== current.revision) {
                sendJson(response, 409, { error: "Revision conflict.", current });
                return true;
            }
            const record = { learnerId: id, revision: current.revision + 1, updatedAt: new Date().toISOString(), snapshot: body.snapshot };
            store.learners[id] = record;
            saveStore(store);
            sendJson(response, 200, record);
            return true;
        }
    }
    return false;
}

function serveStatic(response, pathname) {
    const requested = pathname === "/" ? "/v2/index.html" : pathname;
    let decoded;
    try { decoded = decodeURIComponent(requested); }
    catch { sendJson(response, 400, { error: "Invalid URL encoding." }); return; }
    const candidate = path.resolve(APP_ROOT, `.${decoded}`);
    const relative = path.relative(APP_ROOT, candidate);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
        sendJson(response, 403, { error: "Forbidden." });
        return;
    }
    let file = candidate;
    try { if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html"); }
    catch { sendJson(response, 404, { error: "Not found." }); return; }
    const extension = path.extname(file).toLowerCase();
    const contentType = allowedExtensions.get(extension);
    if (!contentType) { sendJson(response, 403, { error: "File type is not served." }); return; }
    response.writeHead(200, { "Content-Type": contentType, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin" });
    fs.createReadStream(file).pipe(response);
}

const server = http.createServer(async (request, response) => {
    try {
        const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
        if (await handleApi(request, response, url.pathname)) return;
        if (request.method !== "GET" && request.method !== "HEAD") {
            sendJson(response, 405, { error: "Method not allowed." }, { Allow: "GET, HEAD" });
            return;
        }
        serveStatic(response, url.pathname);
    } catch (error) {
        sendJson(response, error.status || 500, { error: error.status ? error.message : "Internal server error." });
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Coding Champions is running at http://${HOST}:${PORT}`);
    console.log(`Progress data: ${DATA_FILE}`);
});
