(function () {
    "use strict";

    const COMPLETE_KEY = "cc_completedChallenges_v1";
    const LEGACY_KEY = "completedChallenges";
    const PATH_PROGRESS_KEY = "cc_pathProgress_v2";
    const gradeOrder = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

    function read(key, fallback) {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    }

    function completedChallenges() {
        const current = read(COMPLETE_KEY, []);
        return current.length ? current : read(LEGACY_KEY, []);
    }

    function sequence() {
        const result = [];
        gradeOrder.forEach((grade) => {
            const sets = window.ALL_DATA.curriculum[grade] || {};
            Object.keys(sets).sort((a, b) => Number(a) - Number(b)).forEach((set) => {
                sets[set].forEach((id, index) => result.push({ id, grade, set, index }));
            });
        });
        return result;
    }

    function coreIsComplete(items, completed) {
        return items.length > 0 && items.every((item) => completed.has(item.id));
    }

    function masteredConcepts(completed) {
        const counts = {};
        completed.forEach((id) => {
            (window.CC_CURRICULUM.challengeSkills[id] || []).forEach((skill) => { counts[skill] = (counts[skill] || 0) + 1; });
        });
        return counts;
    }

    function titleForConcept(id) {
        return window.CC_CURRICULUM.concepts[id]?.[0] || id;
    }

    function pathProgress() { return read(PATH_PROGRESS_KEY, {}); }

    function pathIsComplete(pathId) {
        const path = window.CC_CURRICULUM.paths.find((item) => item.id === pathId);
        const completed = pathProgress()[pathId] || [];
        return !!path && path.modules.every((module) => completed.includes(module.id));
    }

    function pathIsUnlocked(path, coreComplete) {
        if (path.prerequisite === "core-foundations") return coreComplete;
        return pathIsComplete(path.prerequisite);
    }

    function renderProgress(items, completed) {
        const count = items.filter((item) => completed.has(item.id)).length;
        const percent = items.length ? Math.round((count / items.length) * 100) : 0;
        document.getElementById("point-count").textContent = read("cc_wallet_v1", { points: 0 }).points || 0;
        document.getElementById("progress-percent").textContent = `${percent}%`;
        document.getElementById("progress-ring").style.setProperty("--progress", `${percent * 3.6}deg`);
        document.getElementById("progress-copy").textContent = `${count} of ${items.length} lessons complete. ${count === items.length ? "Your language pathways are ready." : "Your next lesson is selected below."}`;
        const next = items.find((item) => !completed.has(item.id));
        const button = document.getElementById("continue-button");
        if (next) {
            button.href = `lesson.html?id=${encodeURIComponent(next.id)}`;
            button.textContent = `Continue: ${window.ALL_DATA.challenges[next.id]?.title || "next lesson"}`;
        } else {
            button.href = "#paths";
            button.textContent = "Choose a language path";
        }
    }

    function renderMastery(completed) {
        const counts = masteredConcepts(completed);
        const host = document.getElementById("mastery-list");
        host.innerHTML = "";
        Object.entries(window.CC_CURRICULUM.concepts).forEach(([id, concept]) => {
            const count = counts[id] || 0;
            const level = count === 0 ? "Not started" : count < 2 ? "Introduced" : count < 4 ? "Practicing" : "Strong";
            const item = document.createElement("div");
            item.className = `mastery-chip mastery-${level.toLowerCase().replace(" ", "-")}`;
            item.innerHTML = `<span>${concept[0]}</span><small>${level}</small>`;
            host.appendChild(item);
        });
    }

    function renderFoundations(items, completed, preview) {
        const host = document.getElementById("foundation-list");
        host.innerHTML = "";
        const groups = new Map();
        items.forEach((item) => {
            const key = `${item.grade}-${item.set}`;
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(item);
        });

        let globalIndex = 0;
        let expandedSet = false;
        const groupKeys = Array.from(groups.keys());

        groups.forEach((groupItems, key) => {
            const first = groupItems[0];
            const section = document.createElement("section");
            section.className = "stage";
            
            const completeCount = groupItems.filter((item) => completed.has(item.id)).length;
            const isCompleted = completeCount === groupItems.length;

            // Expand by default if first incomplete stage, or last stage if everything is complete
            let expand = false;
            if (!isCompleted && !expandedSet) {
                expand = true;
                expandedSet = true;
            }
            if (key === groupKeys[groupKeys.length - 1] && !expandedSet) {
                expand = true;
                expandedSet = true;
            }

            if (!expand) {
                section.classList.add("is-collapsed");
            }

            section.innerHTML = `<div class="stage-heading"><div><p class="eyebrow">Stage ${groupKeys.indexOf(key) + 1}</p><h3>${first.grade === "K" ? "Kindergarten" : `Grade ${first.grade}`} &middot; Set ${first.set}</h3></div><div class="stage-controls"><span>${completeCount}/${groupItems.length}</span><span class="stage-toggle-icon">▼</span></div></div>`;
            
            const grid = document.createElement("div");
            grid.className = "lesson-grid";

            groupItems.forEach((item) => {
                const challenge = window.ALL_DATA.challenges[item.id];
                const done = completed.has(item.id);
                const unlocked = preview || globalIndex === 0 || completed.has(items[globalIndex - 1].id) || done;
                const skills = window.CC_CURRICULUM.challengeSkills[item.id] || [];
                const priorSkills = skills.filter((skill) => Object.keys(masteredConcepts(completed)).includes(skill));
                const card = document.createElement(unlocked ? "a" : "article");
                if (unlocked) card.href = `lesson.html?id=${encodeURIComponent(item.id)}`;
                card.className = `lesson-card ${done ? "is-complete" : ""} ${unlocked ? "" : "is-locked"}`;
                card.innerHTML = `<div class="lesson-number">${done ? "✓" : unlocked ? globalIndex + 1 : "🔒"}</div><div><h4>${challenge?.title || item.id}</h4><p>${challenge?.goal || "Practice the next connected skill."}</p><div class="skill-row">${skills.map((skill) => `<span>${titleForConcept(skill)}</span>`).join("")}</div>${priorSkills.length ? `<small class="builds-on">Builds on: ${priorSkills.map(titleForConcept).join(", ")}</small>` : ""}</div>`;
                grid.appendChild(card);
                globalIndex += 1;
            });
            
            section.appendChild(grid);
            
            // Add toggle event listener
            const heading = section.querySelector(".stage-heading");
            heading.onclick = () => {
                section.classList.toggle("is-collapsed");
            };

            host.appendChild(section);
        });
    }

    function moduleMarkup(path, unlocked) {
        return path.modules.map((module, index) => {
            if (module.isChallenge) {
                const isProgress = module.challengeType === 'progress';
                const icon = isProgress ? '🏆' : '⚡';
                const className = isProgress ? 'module-progress-challenge' : 'module-mini-challenge';
                return `<li class="${className}"><span>${icon}</span><div><b>${module.title}</b><p>${module.concepts}</p><small>${module.project}</small></div></li>`;
            } else {
                return `<li><span>${index + 1}</span><div><b>${module.title}</b><p>${module.concepts}</p><small>Build: ${module.project}</small></div></li>`;
            }
        }).join("");
    }

    function renderPaths(coreComplete, languageFilter) {
        const host = document.getElementById("path-list");
        const preview = document.getElementById("preview-toggle").checked;
        host.innerHTML = "";
        window.CC_CURRICULUM.paths.filter((path) => languageFilter === "all" || path.languageId === languageFilter).forEach((path) => {
            const unlocked = preview || pathIsUnlocked(path, coreComplete);
            const card = document.createElement("article");
            card.className = `path-card ${unlocked ? "" : "is-locked"}`;
            card.style.setProperty("--path-color", path.color);
            const prerequisite = path.prerequisite === "core-foundations" ? "Core Foundations" : window.CC_CURRICULUM.paths.find((item) => item.id === path.prerequisite)?.title;
            const customCoursePages = {
                "python-beginner": "python.html",
                "html-beginner": "html.html"
            };
            const customHref = customCoursePages[path.id];
            const baseHref = customHref || `course.html?path=${encodeURIComponent(path.id)}`;
            const href = preview
                ? baseHref + (baseHref.includes("?") ? "&preview=1" : "?preview=1")
                : baseHref;
            const courseAction = unlocked
                ? `<a class="path-action" href="${href}">Start ${path.title}</a>`
                : `<p class="curriculum-note">Complete the prerequisite to unlock this interactive course.</p>`;
            const status = unlocked ? "Course available" : "Locked";
            card.innerHTML = `<div class="path-heading"><span class="path-icon">${path.icon}</span><div><p class="eyebrow">${path.tier}</p><h3>${path.language}</h3></div><span class="status-pill">${status}</span></div><p class="path-prerequisite">Requires: ${prerequisite}</p><ol class="module-stair">${moduleMarkup(path, unlocked)}</ol>${courseAction}`;
            host.appendChild(card);
        });
    }

    function init() {
        const items = sequence();
        const completed = new Set(completedChallenges());
        const coreComplete = coreIsComplete(items, completed);
        renderProgress(items, completed);
        renderMastery(completed);
        renderFoundations(items, completed, false);

        const filter = document.getElementById("language-filter");
        const languages = [...new Map(window.CC_CURRICULUM.paths.map((path) => [path.languageId, path.language])).entries()];
        languages.forEach(([id, label]) => filter.add(new Option(label, id)));
        const readiness = document.getElementById("readiness-message");
        readiness.textContent = coreComplete ? "Core Foundations complete — Beginner pathways are unlocked." : "Finish Core Foundations to unlock Beginner pathways. You can still preview every curriculum staircase.";
        readiness.classList.toggle("is-ready", coreComplete);
        renderPaths(coreComplete, "all");

        filter.addEventListener("change", () => renderPaths(coreComplete, filter.value));
        document.getElementById("preview-toggle").addEventListener("change", (event) => {
            renderFoundations(items, completed, event.target.checked);
            renderPaths(coreComplete, filter.value);
        });
    }

    init();
}());
