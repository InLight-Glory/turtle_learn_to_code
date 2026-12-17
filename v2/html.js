(function () {
    "use strict";

    const COURSE_KEY = "cc_htmlBeginner_v1";
    const PATH_PROGRESS_KEY = "cc_pathProgress_v2";
    const COMPLETE_KEY = "cc_completedChallenges_v1";
    const LEGACY_KEY = "completedChallenges";
    const WALLET_KEY = "cc_wallet_v1";
    const course = window.HTML_BEGINNER;
    const preview = new URLSearchParams(location.search).get("preview") === "1";
    let currentIndex = 0;
    let questionPassed = false;
    let checksPassed = false;

    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    };
    const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const save = (state) => write(COURSE_KEY, state);

    function state() {
        const saved = read(COURSE_KEY, {});
        return {
            completed: Array.isArray(saved.completed) ? saved.completed : [],
            drafts: saved.drafts || {},
            attempts: saved.attempts || {},
            hints: saved.hints || {},
            questions: saved.questions || {}
        };
    }

    function moduleLessons(id) { return course.lessons.filter((lesson) => lesson.moduleId === id); }

    function coreComplete() {
        const ids = [];
        const done = read(COMPLETE_KEY, []);
        const completed = new Set(done.length ? done : read(LEGACY_KEY, []));
        ["K", "1", "2", "3", "4", "5"].forEach((grade) => {
            const sets = window.ALL_DATA.curriculum[grade] || {};
            Object.keys(sets).sort((a, b) => Number(a) - Number(b)).forEach((set) => ids.push(...sets[set]));
        });
        return ids.length > 0 && ids.every((id) => completed.has(id));
    }

    function unlocked(index, saved = state()) {
        return preview || index === 0 || saved.completed.includes(course.lessons[index - 1].id) || saved.completed.includes(course.lessons[index].id);
    }

    function syncPath(saved) {
        const progress = read(PATH_PROGRESS_KEY, {});
        progress[course.id] = course.modules
            .filter((module) => moduleLessons(module.id).every((lesson) => saved.completed.includes(lesson.id)))
            .map((module) => module.id);
        write(PATH_PROGRESS_KEY, progress);
    }

    function award(lesson) {
        const wallet = read(WALLET_KEY, { points: 0, lifetimePoints: 0 });
        const amount = lesson.type === "build" ? 30 : 10;
        wallet.points = Number(wallet.points || 0) + amount;
        wallet.lifetimePoints = Number(wallet.lifetimePoints || 0) + amount;
        write(WALLET_KEY, wallet);
        return amount;
    }

    function esc(value) {
        return String(value).replace(/[&<>"]/g, (char) => char === "&" ? "&amp;" : char === "<" ? "&lt;" : char === ">" ? "&gt;" : "&quot;");
    }

    function parseHtml(source) {
        return new DOMParser().parseFromString(source, "text/html");
    }

    function selectAll(doc, selector) {
        try { return Array.from(doc.querySelectorAll(selector)); } catch { return []; }
    }

    function selectOne(doc, selector) {
        try { return doc.querySelector(selector); } catch { return null; }
    }

    function runRule(source, doc, rule) {
        if (rule.type === "all") return rule.values.every((value) => source.toLowerCase().includes(String(value).toLowerCase()));
        if (rule.type === "domExists") return !!selectOne(doc, rule.selector);
        if (rule.type === "domExistsAny") return rule.selectors.some((selector) => !!selectOne(doc, selector));
        if (rule.type === "domCount") {
            const count = selectAll(doc, rule.selector).length;
            return Object.prototype.hasOwnProperty.call(rule, "expected") ? count === rule.expected : count >= rule.minimum;
        }
        if (rule.type === "textLength") {
            const node = selectOne(doc, rule.selector);
            return !!node && node.textContent.trim().length >= rule.minimum;
        }
        if (rule.type === "attr") {
            return selectAll(doc, rule.selector).some((node) => {
                const value = node.getAttribute(rule.name);
                if (value === null) return false;
                if (rule.notEmpty && value.trim().length === 0) return false;
                return rule.pattern ? new RegExp(rule.pattern, rule.flags || "").test(value) : true;
            });
        }
        const regex = new RegExp(rule.pattern, rule.flags || "");
        if (rule.type === "noRegex") return !regex.test(source);
        if (rule.type === "regex") return regex.test(source);
        return false;
    }

    function updatePreview() {
        const frame = document.getElementById("html-preview");
        frame.srcdoc = document.getElementById("html-editor").value;
    }

    function renderNav() {
        const saved = state();
        const host = document.getElementById("module-navigation");
        host.innerHTML = "";
        course.modules.forEach((module, moduleIndex) => {
            const lessons = moduleLessons(module.id);
            const box = document.createElement("section");
            const isActive = lessons.some(l => course.lessons[currentIndex].id === l.id);
            box.className = "course-module" + (isActive ? "" : " is-collapsed");
            box.innerHTML = '<div class="module-heading"><span>' + (moduleIndex + 1) + '</span><div><b>' + esc(module.title) + '</b><small>' + lessons.filter((lesson) => saved.completed.includes(lesson.id)).length + '/' + lessons.length + ' complete</small></div><span class="module-toggle-icon">▼</span></div>';
            const list = document.createElement("div");
            lessons.forEach((lesson) => {
                const index = course.lessons.findIndex((item) => item.id === lesson.id);
                const ok = unlocked(index, saved);
                const button = document.createElement("button");
                button.className = "course-lesson-link " + (index === currentIndex ? "is-current " : "") + (saved.completed.includes(lesson.id) ? "is-complete" : "");
                button.disabled = !ok;
                button.innerHTML = "<span>" + (saved.completed.includes(lesson.id) ? "✓" : ok ? index + 1 : "🔒") + "</span><span>" + esc(lesson.title) + "</span>";
                button.onclick = () => load(index);
                list.appendChild(button);
            });
            box.appendChild(list);
            box.querySelector(".module-heading").onclick = () => box.classList.toggle("is-collapsed");
            host.appendChild(box);
        });
    }

    function renderQuestion(lesson) {
        const saved = state();
        const host = document.getElementById("question-options");
        const feedback = document.getElementById("question-feedback");
        questionPassed = saved.questions[lesson.id] === true;
        document.getElementById("question-prompt").textContent = lesson.question.prompt;
        host.innerHTML = "";
        feedback.textContent = questionPassed ? "Correct. " + lesson.question.why : "";
        feedback.className = "inline-feedback " + (questionPassed ? "is-success" : "");
        lesson.question.options.forEach((option, index) => {
            const button = document.createElement("button");
            button.textContent = option;
            button.className = questionPassed && index === lesson.question.answer ? "is-correct" : "";
            button.disabled = questionPassed;
            button.onclick = () => {
                if (index === lesson.question.answer) {
                    const next = state();
                    next.questions[lesson.id] = true;
                    save(next);
                    questionPassed = true;
                    renderQuestion(lesson);
                    renderCompletion();
                } else {
                    feedback.textContent = "Not yet. Re-read the explanation, then try the idea in your own words.";
                    feedback.className = "inline-feedback is-error";
                }
            };
            host.appendChild(button);
        });
    }

    function showResults(items) {
        const host = document.getElementById("check-results");
        const ok = items.every((item) => item.pass);
        host.innerHTML = "<h3>" + (ok ? "All lesson checks passed" : "Keep iterating") + "</h3><ul>" + items.map((item) => '<li class="' + (item.pass ? "pass" : "fail") + '"><span>' + (item.pass ? "✓" : "•") + "</span>" + esc(item.label) + "</li>").join("") + "</ul>";
        host.classList.add("is-visible");
    }

    function runChecks() {
        const lesson = course.lessons[currentIndex];
        const source = document.getElementById("html-editor").value;
        const doc = parseHtml(source);
        const items = lesson.checks.map((rule) => ({ label: rule.label, pass: runRule(source, doc, rule) }));
        const saved = state();
        saved.drafts[lesson.id] = source;
        saved.attempts[lesson.id] = Number(saved.attempts[lesson.id] || 0) + 1;
        save(saved);
        checksPassed = items.every((item) => item.pass);
        updatePreview();
        showResults(items);
        renderCompletion();
    }

    function renderCompletion() {
        const lesson = course.lessons[currentIndex];
        const done = state().completed.includes(lesson.id);
        const button = document.getElementById("complete-button");
        button.disabled = !(questionPassed && checksPassed) || done;
        if (done) {
            button.textContent = currentIndex === course.lessons.length - 1 ? "Course complete" : "Completed - next lesson";
            button.disabled = false;
            document.getElementById("completion-heading").textContent = "Lesson evidence recorded";
            document.getElementById("completion-copy").textContent = "Your next connected lesson is unlocked.";
        } else {
            button.textContent = "Complete & continue";
            document.getElementById("completion-heading").textContent = "Pass the question and lesson checks";
            document.getElementById("completion-copy").textContent = "Completion records demonstrated understanding and applied work, not simply opening the page.";
        }
    }

    function renderProgress() {
        const count = state().completed.length;
        const total = course.lessons.length;
        document.getElementById("course-progress-copy").textContent = count + " / " + total;
        document.getElementById("course-progress-bar").style.width = Math.round((count / total) * 100) + "%";
    }

    function load(index) {
        if (!unlocked(index)) return;
        currentIndex = index;
        questionPassed = false;
        checksPassed = false;
        const lesson = course.lessons[index];
        const saved = state();
        const moduleIndex = course.modules.findIndex((module) => module.id === lesson.moduleId);
        document.getElementById("course-location").textContent = "Module " + (moduleIndex + 1) + " · Lesson " + (moduleLessons(lesson.moduleId).findIndex((item) => item.id === lesson.id) + 1);
        document.getElementById("lesson-type").textContent = lesson.type === "build" ? "Build project" : lesson.type;
        document.getElementById("lesson-title").textContent = lesson.title;
        document.getElementById("lesson-objective").textContent = lesson.objective;
        document.getElementById("lesson-time").textContent = lesson.minutes + " min";
        document.getElementById("lesson-retrieve").textContent = lesson.retrieve;
        document.getElementById("lesson-explain").textContent = lesson.explain;
        document.getElementById("lesson-example").textContent = lesson.example;
        document.getElementById("practice-prompt").textContent = lesson.prompt;
        document.getElementById("lesson-debug").textContent = lesson.debug;
        document.getElementById("html-editor").value = saved.drafts[lesson.id] ?? lesson.starter;
        document.getElementById("hint-panel").hidden = true;
        document.getElementById("hint-panel").textContent = lesson.hint;
        document.getElementById("check-results").innerHTML = "";
        document.getElementById("check-results").classList.remove("is-visible");
        updatePreview();
        renderQuestion(lesson);
        renderNav();
        renderProgress();
        renderCompletion();
        history.replaceState(null, "", location.pathname + (preview ? "?preview=1" : "") + "#" + lesson.id);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function finish() {
        const lesson = course.lessons[currentIndex];
        const saved = state();
        if (saved.completed.includes(lesson.id)) {
            if (currentIndex < course.lessons.length - 1) load(currentIndex + 1);
            return;
        }
        if (!questionPassed || !checksPassed) return;
        saved.completed.push(lesson.id);
        save(saved);
        syncPath(saved);
        const points = award(lesson);
        document.getElementById("completion-heading").textContent = "Lesson complete · +" + points + " points";
        renderNav();
        renderProgress();
        if (currentIndex < course.lessons.length - 1) load(currentIndex + 1); else renderCompletion();
    }

    function init() {
        const allowed = coreComplete() || preview;
        document.getElementById("course-gate").hidden = allowed;
        document.getElementById("course-app").hidden = !allowed;
        if (!allowed) return;
        document.getElementById("check-button").onclick = runChecks;
        document.getElementById("complete-button").onclick = finish;
        document.getElementById("refresh-preview-button").onclick = updatePreview;
        document.getElementById("html-editor").oninput = (event) => {
            const lesson = course.lessons[currentIndex];
            const saved = state();
            saved.drafts[lesson.id] = event.target.value;
            save(saved);
            checksPassed = false;
            updatePreview();
            renderCompletion();
        };
        document.getElementById("hint-button").onclick = () => {
            const lesson = course.lessons[currentIndex];
            const saved = state();
            saved.hints[lesson.id] = Number(saved.hints[lesson.id] || 0) + 1;
            save(saved);
            document.getElementById("hint-panel").hidden = false;
        };
        document.getElementById("sidebar-toggle").onclick = (event) => {
            const open = document.querySelector(".course-sidebar").classList.toggle("is-open");
            event.currentTarget.setAttribute("aria-expanded", String(open));
        };
        const requestedId = location.hash.slice(1);
        const requested = course.lessons.findIndex((lesson) => lesson.id === requestedId);
        const firstIncomplete = course.lessons.findIndex((lesson) => !state().completed.includes(lesson.id));
        const next = firstIncomplete < 0 ? course.lessons.length - 1 : firstIncomplete;
        load(requested >= 0 && unlocked(requested) ? requested : next);
    }

    init();
}());
