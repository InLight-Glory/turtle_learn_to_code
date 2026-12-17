(function () {
    "use strict";

    const runButton = document.getElementById("run-python-button");
    const status = document.getElementById("runtime-status");
    const output = document.getElementById("runtime-output");
    const inputs = document.getElementById("python-inputs");
    if (!runButton || !status || !output || !inputs) return;

    let isClientSide = false;

    function show(message, kind) {
        output.textContent = message;
        output.className = `runtime-output ${kind || ""}`;
        output.hidden = false;
    }

    // A lightweight client-side Python interpreter for the beginner lessons subset
    function runPythonInBrowser(code, inputsArray) {
        const lines = code.split('\n');
        const variables = {};
        const stdout = [];
        let inputIndex = 0;

        function getNextInput() {
            if (inputIndex < inputsArray.length) {
                return inputsArray[inputIndex++];
            }
            const val = prompt("Enter program input:");
            return val || "";
        }

        function evaluateValue(valStr) {
            valStr = valStr.trim();
            
            // Handle input()
            if (valStr.startsWith('input(')) {
                return getNextInput();
            }
            
            // Handle int()
            if (valStr.startsWith('int(')) {
                const inner = valStr.substring(4, valStr.lastIndexOf(')'));
                const evaluatedInner = evaluateValue(inner);
                const num = parseInt(evaluatedInner, 10);
                if (isNaN(num)) throw new Error(`ValueError: invalid literal for int()`);
                return num;
            }

            // Handle string quotes
            if ((valStr.startsWith('"') && valStr.endsWith('"')) || (valStr.startsWith("'") && valStr.endsWith("'"))) {
                return valStr.substring(1, valStr.length - 1);
            }

            // Handle f-string
            if (valStr.startsWith('f"') || valStr.startsWith("f'")) {
                let inner = valStr.substring(2, valStr.length - 1);
                return inner.replace(/\{([^}]+)\}/g, (match, p1) => {
                    const varName = p1.trim();
                    if (variables[varName] !== undefined) {
                        return variables[varName];
                    }
                    throw new Error(`NameError: name '${varName}' is not defined`);
                });
            }

            // Handle numbers
            if (/^-?\d+$/.test(valStr)) {
                return parseInt(valStr, 10);
            }

            // Handle simple arithmetic with variables (+, -, *, /)
            if (/[+\-*/]/.test(valStr)) {
                const tokens = valStr.split(/\s*([+\-*/])\s*/);
                let result = 0;
                let currentOp = '+';
                
                for (let token of tokens) {
                    token = token.trim();
                    if (token === '') continue;
                    if (['+', '-', '*', '/'].includes(token)) {
                        currentOp = token;
                    } else {
                        let term = 0;
                        if (/^-?\d+$/.test(token)) {
                            term = parseInt(token, 10);
                        } else if (variables[token] !== undefined) {
                            term = variables[token];
                        } else if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
                            term = token.substring(1, token.length - 1);
                        } else {
                            throw new Error(`NameError: name '${token}' is not defined`);
                        }

                        if (currentOp === '+') {
                            result = typeof result === 'string' || typeof term === 'string' ? String(result) + String(term) : result + term;
                        } else if (currentOp === '-') {
                            result = result - term;
                        } else if (currentOp === '*') {
                            result = typeof result === 'string' ? result.repeat(term) : result * term;
                        } else if (currentOp === '/') {
                            result = result / term;
                        }
                    }
                }
                return result;
            }

            // Handle variable references
            if (variables[valStr] !== undefined) {
                return variables[valStr];
            }

            throw new Error(`NameError: name '${valStr}' is not defined`);
        }

        try {
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line === '' || line.startsWith('#')) continue;

                // Handle assignments
                if (line.includes('=')) {
                    const eqIdx = line.indexOf('=');
                    const varName = line.substring(0, eqIdx).trim();
                    const varValStr = line.substring(eqIdx + 1).trim();
                    
                    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(varName)) {
                        throw new Error(`SyntaxError: invalid syntax`);
                    }

                    variables[varName] = evaluateValue(varValStr);
                    continue;
                }

                // Handle print statements
                if (line.startsWith('print(')) {
                    const inner = line.substring(6, line.lastIndexOf(')'));
                    const val = evaluateValue(inner);
                    stdout.push(String(val));
                    continue;
                }

                throw new Error(`SyntaxError: invalid syntax on line ${i + 1}`);
            }
            return { ok: true, stdout: stdout.join('\n') };
        } catch (err) {
            return { ok: false, error: err.message };
        }
    }

    async function detectRuntime() {
        try {
            const response = await fetch("/api/health", { cache: "no-store" });
            const health = await response.json();
            if (response.ok && health.pythonExecution === true) {
                runButton.disabled = false;
                status.textContent = "Local Python runner ready";
                status.className = "runtime-status is-ready";
                isClientSide = false;
                return;
            }
        } catch {}
        
        // Offline Browser Sandbox Fallback
        runButton.disabled = false;
        status.textContent = "In-browser Python sandbox active";
        status.className = "runtime-status is-ready";
        isClientSide = true;
    }

    runButton.addEventListener("click", async () => {
        runButton.disabled = true;
        status.textContent = "Running…";
        show("Running…", "");

        if (isClientSide) {
            setTimeout(() => {
                const code = document.getElementById("python-editor").value;
                const inputsArray = inputs.value.split(/\r?\n/).map(x => x.trim()).filter(x => x !== "");
                const result = runPythonInBrowser(code, inputsArray);
                if (!result.ok) {
                    show(result.error, "is-error");
                } else {
                    show(result.stdout || "Program finished with no output.", "is-success");
                }
                runButton.disabled = false;
                status.textContent = "In-browser Python sandbox active";
            }, 100);
            return;
        }

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
            const response = await fetch("/api/python/run", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    code: document.getElementById("python-editor").value,
                    inputs: inputs.value.split(/\r?\n/).slice(0, 20),
                    files: { "goals.txt": "Learn Python\nBuild a project\nHelp a classmate\n" }
                }),
                signal: controller.signal
            });
            const result = await response.json();
            if (!response.ok || !result.ok) {
                const line = result.line ? ` (line ${result.line})` : "";
                show(`${result.error || "The program could not run."}${line}`, "is-error");
            } else {
                show(result.stdout || "Program finished with no output.", "is-success");
            }
        } catch (error) {
            show(error.name === "AbortError" ? "The browser stopped waiting for the runner." : "The local Python runner could not be reached.", "is-error");
        } finally {
            clearTimeout(timer);
            runButton.disabled = false;
            status.textContent = "Local Python runner ready";
        }
    });

    detectRuntime();
}());
