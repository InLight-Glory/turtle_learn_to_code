/**
 * LPIC certification path on the Linux page.
 *
 * Lessons are original exam drills aligned to the public LPI objectives.
 * They are not a copy of the LPI learning books.
 *
 * LPIC-3 specialties are separate exams. A lesson file sets cert to
 * "lpic3-303" or "lpic3-305" and a script tag in linux.html loads it.
 * 300 and 306 stay on the hub until those lessons exist.
 */
(function () {
    var KEY = "cc_lpic_progress_v1";
    var CERTS = {
        lpic1: {
            name: "LPIC-1",
            blurb: "Linux Administrator. Two exams, 60 questions, 90 minutes each. Pass 101-500 and 102-500. Each lesson is one exam objective: the facts that objective scores, then a check. Weight is about how many of the 60 questions that objective gets. Pop quizzes pull from everything already covered."
        },
        lpic2: {
            name: "LPIC-2",
            blurb: "Linux Engineer. Two exams, 60 questions, 90 minutes each. LPI issues LPIC-2 only after you hold LPIC-1. These lessons follow the published version 4.5 objectives for 201-450 and 202-450. The LPIC-2 study books are not in docs yet, so this track uses the exam objective list directly."
        },
        lpic3: {
            name: "LPIC-3",
            hub: true,
            blurb: "One specialty exam after LPIC-2. Passing any one specialty grants LPIC-3 for that specialty, and only if the LPIC-2 certificate is active. Security and Virtualization follow the published version 3.0 objectives. Those study books are not in docs yet. Mixed Environments and High Availability stay empty until their PDFs are added."
        },
        "lpic3-303": {
            name: "LPIC-3 Security",
            blurb: "Security specialty. One exam, 303-300, 60 questions, 90 minutes. LPI issues this certificate only if you already hold LPIC-2. Each lesson is one objective from the published version 3.0 list. The Security study book is not in docs yet. Weight is about how many of the 60 questions that objective gets. Pop quizzes pull from everything already covered on this exam."
        },
        "lpic3-305": {
            name: "LPIC-3 Virtualization",
            blurb: "Virtualization and Containerization specialty. One exam, 305-300, 60 questions, 90 minutes. LPI issues this certificate only if you already hold LPIC-2. Each lesson is one objective from the published version 3.0 list. The study book is not in docs yet. Weight is about how many of the 60 questions that objective gets. Pop quizzes pull from everything already covered on this exam."
        }
    };

    var progress = { passed: {}, best: {}, place: {} };
    var mode = "bootcamp";
    var attempt = null;

    function lessonList(cert) {
        return (window.LPIC_BANK || []).filter(function (lesson) { return lesson.cert === cert; });
    }

    function byId(id) {
        var bank = window.LPIC_BANK || [];
        for (var i = 0; i < bank.length; i++) {
            if (bank[i].id === id) return bank[i];
        }
        return null;
    }

    function buildItems(cert) {
        var lessons = lessonList(cert);
        var items = [];
        var sinceQuiz = 0;
        lessons.forEach(function (lesson, index) {
            items.push({ kind: "lesson", id: lesson.id, exam: lesson.exam, lesson: lesson });
            sinceQuiz += 1;
            var next = lessons[index + 1];
            var examEnd = !next || next.exam !== lesson.exam;
            var covered = lessons.slice(0, index + 1);
            if (examEnd) {
                var examLessons = covered.filter(function (item) { return item.exam === lesson.exam; });
                items.push({
                    kind: "quiz",
                    id: "drill-" + lesson.exam,
                    exam: lesson.exam,
                    title: lesson.exam + " exam drill",
                    count: 10,
                    need: 8,
                    points: 25,
                    pool: examLessons.map(function (item) { return item.id; })
                });
                sinceQuiz = 0;
            } else if (sinceQuiz >= 3) {
                items.push({
                    kind: "quiz",
                    id: "pop-" + lesson.id,
                    exam: lesson.exam,
                    title: "Pop quiz",
                    count: 5,
                    need: 4,
                    points: 10,
                    pool: covered.map(function (item) { return item.id; })
                });
                sinceQuiz = 0;
            }
        });
        return items;
    }

    function loadProgress() {
        try {
            var raw = JSON.parse(localStorage.getItem(KEY) || "{}");
            progress.passed = raw.passed || {};
            progress.best = raw.best || {};
            progress.place = raw.place || {};
        } catch (err) {
            progress = { passed: {}, best: {}, place: {} };
        }
    }

    function saveProgress() {
        try {
            localStorage.setItem(KEY, JSON.stringify(progress));
        } catch (err) {
            console.error("Could not save LPIC progress", err);
        }
    }

    function esc(value) {
        return String(value).replace(/[&<>"']/g, function (ch) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
        });
    }

    function fmt(value) {
        return esc(value).replace(/`([^`]+)`/g, "<code>$1</code>");
    }

    function norm(value) {
        return String(value == null ? "" : value).trim().replace(/\s+/g, " ");
    }

    function isOpen(items, index) {
        if (progress.passed[items[index].id]) return true;
        for (var i = 0; i < index; i++) {
            if (!progress.passed[items[i].id]) return false;
        }
        return true;
    }

    function needFor(count) {
        return Math.ceil(count * 0.75);
    }

    function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i++) {
            h ^= text.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function priorLessons(lesson) {
        var mine = lessonList(lesson.cert);
        var idx = mine.findIndex(function (item) { return item.id === lesson.id; });
        var prior = idx > 0 ? mine.slice(0, idx) : [];
        if (prior.length) return prior;
        if (lesson.cert === "lpic2") return lessonList("lpic1");
        if (lesson.cert.indexOf("lpic3-") === 0) return lessonList("lpic2");
        return [];
    }

    function recallFor(lesson) {
        var pool = [];
        priorLessons(lesson).forEach(function (earlier) {
            (earlier.q || []).forEach(function (q, qi) {
                pool.push({ from: earlier.id, title: earlier.title, q: q, key: earlier.id + "#" + qi });
            });
        });
        if (!pool.length) return [];
        var h = hash(lesson.id);
        var first = pool[h % pool.length];
        var others = pool.filter(function (item) { return item.from !== first.from; });
        var use = others.length ? others : pool.filter(function (item) { return item.key !== first.key; });
        if (!use.length) return [first];
        return [first, use[(h >>> 8) % use.length]];
    }

    function rngFrom(seed) {
        var state = seed >>> 0;
        return function () {
            state = (state + 0x6D2B79F5) >>> 0;
            var t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function present(tuple, shuffle, rng) {
        if (tuple[0] === "fill") {
            return { type: "fill", prompt: tuple[1], accept: tuple[2], why: tuple[3] };
        }
        var choices = tuple[2].slice();
        var answer = tuple[3];
        if (shuffle && rng) {
            var order = choices.map(function (_, i) { return i; });
            for (var i = order.length - 1; i > 0; i--) {
                var j = Math.floor(rng() * (i + 1));
                var tmp = order[i];
                order[i] = order[j];
                order[j] = tmp;
            }
            choices = order.map(function (i) { return tuple[2][i]; });
            answer = order.indexOf(tuple[3]);
        }
        return { type: "mc", prompt: tuple[1], choices: choices, answer: answer, why: tuple[4] };
    }

    function lessonCards(lesson) {
        var cards = recallFor(lesson).map(function (item) {
            return {
                from: item.from,
                title: item.title,
                recall: true,
                presented: present(item.q, false, null)
            };
        });
        (lesson.q || []).forEach(function (tuple) {
            cards.push({
                from: lesson.id,
                title: lesson.title,
                recall: false,
                presented: present(tuple, false, null)
            });
        });
        return cards;
    }

    function drawQuiz(item) {
        if (!attempt || attempt.itemId !== item.id) {
            attempt = { itemId: item.id, seed: (Date.now() ^ (Math.random() * 0x100000000)) >>> 0 };
        }
        if (attempt.cards) return attempt.cards;
        var rng = rngFrom(attempt.seed);
        var buckets = item.pool.map(function (id) {
            var lesson = byId(id);
            return (lesson.q || []).map(function (tuple, qi) {
                return { from: lesson.id, title: lesson.title, tuple: tuple, key: lesson.id + "#" + qi };
            });
        }).filter(function (bucket) { return bucket.length; });
        for (var i = buckets.length - 1; i > 0; i--) {
            var j = Math.floor(rng() * (i + 1));
            var swap = buckets[i];
            buckets[i] = buckets[j];
            buckets[j] = swap;
        }
        var picked = [];
        var guard = 0;
        while (picked.length < item.count && guard < 1000) {
            guard += 1;
            var moved = false;
            for (var b = 0; b < buckets.length && picked.length < item.count; b++) {
                if (!buckets[b].length) continue;
                var at = Math.floor(rng() * buckets[b].length);
                picked.push(buckets[b].splice(at, 1)[0]);
                moved = true;
            }
            if (!moved) break;
        }
        attempt.cards = picked.map(function (card) {
            return {
                from: card.from,
                title: card.title,
                recall: true,
                presented: present(card.tuple, true, rng)
            };
        });
        return attempt.cards;
    }

    function cardsFor(item) {
        if (item.kind === "lesson") return lessonCards(item.lesson);
        return drawQuiz(item);
    }

    function correct(q, value) {
        if (q.type === "mc") return value === q.answer;
        var typed = norm(value);
        return (q.accept || []).some(function (answer) { return norm(answer) === typed; });
    }

    function readAnswers(form, cards) {
        return cards.map(function (card, index) {
            if (card.presented.type === "mc") {
                var chosen = form.querySelector('input[name="q' + index + '"]:checked');
                return chosen ? Number(chosen.value) : null;
            }
            var field = form.querySelector('[name="q' + index + '"]');
            return field ? field.value : "";
        });
    }

    function pointsFor(item) {
        if (item.kind === "quiz") return item.points;
        return 12;
    }

    function award(amount) {
        if (typeof window.addPoints === "function") window.addPoints(amount);
    }

    function setMode(next, push) {
        mode = next;
        document.body.classList.toggle("lx-show-lpic", next !== "bootcamp");
        var portal = document.querySelector(".lx-portal");
        var root = document.getElementById("lpic-root");
        if (portal) portal.hidden = next !== "bootcamp";
        if (root) root.hidden = next === "bootcamp";
        var bar = next.indexOf("lpic3") === 0 ? "lpic3" : next;
        document.querySelectorAll(".lx-mode").forEach(function (button) {
            var on = button.getAttribute("data-mode") === bar;
            button.classList.toggle("is-on", on);
            button.setAttribute("aria-selected", on ? "true" : "false");
        });
        var input = document.getElementById("lx-input");
        if (next !== "bootcamp" && input) input.blur();
        if (next !== "bootcamp") renderCert(next);
        if (push) writeUrl();
    }

    function writeUrl() {
        var url = window.location.pathname;
        if (mode === "bootcamp") {
            window.history.pushState({ lpic: mode }, "", url);
            return;
        }
        var step = progress.place[mode] || "";
        url += "?path=" + encodeURIComponent(mode);
        if (step) url += "&step=" + encodeURIComponent(step);
        window.history.pushState({ lpic: mode, step: step }, "", url);
    }

    function openItem(cert, itemId, push) {
        progress.place[cert] = itemId;
        saveProgress();
        if (attempt && attempt.itemId !== itemId) attempt = null;
        renderCert(cert, itemId);
        if (push) writeUrl();
    }

    function firstStop(items) {
        var saved = progress.place[mode];
        if (saved) {
            var savedIndex = items.findIndex(function (item) { return item.id === saved; });
            if (savedIndex >= 0 && isOpen(items, savedIndex)) return items[savedIndex].id;
        }
        for (var i = 0; i < items.length; i++) {
            if (!progress.passed[items[i].id] && isOpen(items, i)) return items[i].id;
        }
        return items.length ? items[items.length - 1].id : null;
    }

    function renderCert(cert, itemId) {
        var root = document.getElementById("lpic-root");
        if (!root) return;
        var meta = CERTS[cert];
        if (!meta) return;
        if (meta.hub) {
            renderHub();
            return;
        }
        if (meta.waiting && !lessonList(cert).length) {
            root.innerHTML = waitingHtml(meta);
            return;
        }
        var items = buildItems(cert);
        if (!items.length) {
            root.innerHTML = '<div class="lpic-app"><section class="lpic-main lpic-wait"><h2>' + esc(meta.name) + '</h2><p>No lessons are loaded for this track yet.</p></section></div>';
            return;
        }
        var current = itemId || firstStop(items);
        var index = items.findIndex(function (item) { return item.id === current; });
        if (index < 0 || !isOpen(items, index)) {
            current = firstStop(items);
            index = items.findIndex(function (item) { return item.id === current; });
        }
        progress.place[cert] = current;
        var done = items.filter(function (item) { return progress.passed[item.id]; }).length;
        root.innerHTML =
            '<div class="lpic-app">' +
            '<aside class="lpic-side"><div class="lpic-side-head"><h2>' + esc(meta.name) + '</h2>' +
            '<p>' + done + ' / ' + items.length + ' steps passed</p>' +
            '<div class="lpic-bar"><span style="width:' + Math.round((done / items.length) * 100) + '%"></span></div>' +
            (cert.indexOf("lpic3-") === 0 ? '<button type="button" class="lpic-hub-back" data-hub>All specialties</button>' : '') +
            '</div>' +
            '<nav class="lpic-nav" id="lpic-nav">' + navHtml(items, current) + '</nav></aside>' +
            '<section class="lpic-main" id="lpic-main">' + mainHtml(items[index], items, meta) + '</section></div>';
        bind(cert, items, index);
        var active = root.querySelector(".lpic-step.is-on");
        if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
    }

    function trackStats(cert) {
        var items = buildItems(cert);
        var done = items.filter(function (item) { return progress.passed[item.id]; }).length;
        return { done: done, total: items.length };
    }

    function renderHub() {
        var root = document.getElementById("lpic-root");
        var meta = CERTS.lpic3;
        var specs = [
            { id: "lpic3-303", code: "303-300", name: "Security", line: "Cryptography, host and network hardening, access control, and checks that the controls still hold." },
            { id: "lpic3-305", code: "305-300", name: "Virtualization and Containerization", line: "Xen, QEMU, libvirt, containers, and how images are built and booted." },
            { id: "", code: "300", name: "Mixed Environments", line: "Samba and identity management. This track stays empty until that PDF is in docs." },
            { id: "", code: "306", name: "High Availability and Storage Clusters", line: "Clusters and storage. This track stays empty until that PDF is in docs." }
        ];
        root.innerHTML = '<div class="lpic-app"><section class="lpic-main lpic-wait"><p class="lpic-kicker">LPIC-3</p><h2>Pick one specialty</h2>' +
            '<p class="lpic-lead">' + esc(meta.blurb) + '</p><div class="lpic-specialties">' +
            specs.map(function (row) {
                var stats = row.id ? trackStats(row.id) : null;
                var progressLine = stats ? stats.done + " / " + stats.total + " steps" : "Waiting on the learning PDF.";
                var body = '<b>' + esc(row.code + " " + row.name) + '</b><span>' + esc(progressLine) + '</span><span>' + esc(row.line) + '</span>';
                if (!row.id) return '<div class="lpic-spec is-wait">' + body + '</div>';
                return '<button type="button" class="lpic-spec" data-spec="' + esc(row.id) + '">' + body + '</button>';
            }).join('') + '</div></section></div>';
        root.querySelectorAll("[data-spec]").forEach(function (button) {
            button.addEventListener("click", function () { setMode(button.getAttribute("data-spec"), true); });
        });
    }

    function finishLine(cert) {
        if (cert === "lpic1") return "LPIC-1 path complete. Book 101-500 and 102-500. Both must be passed for the certificate.";
        if (cert === "lpic2") return "LPIC-2 path complete. Book 201-450 and 202-450. LPI issues LPIC-2 only if you already hold LPIC-1.";
        if (cert === "lpic3-303") return "Security path complete. Book 303-300. LPI issues LPIC-3 only if you already hold an active LPIC-2. Passing this one specialty exam is enough.";
        if (cert === "lpic3-305") return "Virtualization path complete. Book 305-300. LPI issues LPIC-3 only if you already hold an active LPIC-2. Passing this one specialty exam is enough.";
        return "Path complete.";
    }

    function waitingHtml(meta) {
        var specs = [
            ["300", "Mixed Environments"],
            ["303", "Security"],
            ["305", "Virtualization and Containerization"],
            ["306", "High Availability and Storage Clusters"]
        ];
        return '<div class="lpic-app"><section class="lpic-main lpic-wait"><p class="lpic-kicker">LPIC-3</p><h2>Specialty exams</h2>' +
            '<p class="lpic-lead">' + esc(meta.blurb) + ' Put the LPIC-3 learning PDFs in <code>docs</code> and this path will be built the same way as LPIC-1 and LPIC-2: objective, exam facts, a check, and pop quizzes of earlier material.</p>' +
            '<ul class="lpic-specialties">' + specs.map(function (row) {
                return '<li><b>' + row[0] + '</b>' + esc(row[1]) + '</li>';
            }).join('') + '</ul></section></div>';
    }

    function navHtml(items, current) {
        var html = "";
        var lastExam = "";
        var lastTopic = "";
        items.forEach(function (item, index) {
            if (item.exam !== lastExam) {
                lastExam = item.exam;
                lastTopic = "";
                var inExam = items.filter(function (candidate) { return candidate.exam === item.exam; });
                var examDone = inExam.filter(function (candidate) { return progress.passed[candidate.id]; }).length;
                html += '<div class="lpic-exam"><span>' + esc(item.exam) + '</span><span>' + examDone + '/' + inExam.length + '</span></div>';
            }
            if (item.kind === "lesson" && item.lesson.topic !== lastTopic) {
                lastTopic = item.lesson.topic;
                html += '<div class="lpic-topic"><span>' + esc(item.lesson.topic + ' ' + item.lesson.topicName) + '</span><span>w' + item.lesson.topicWeight + '</span></div>';
            }
            var open = isOpen(items, index);
            var done = !!progress.passed[item.id];
            var label = item.kind === "lesson" ? item.lesson.title : item.title;
            var mark = done ? "✓" : (item.kind === "quiz" ? (item.count === 10 ? "▣" : "?") : "▸");
            html += '<button type="button" class="lpic-step' +
                (item.id === current ? ' is-on' : '') +
                (done ? ' is-done' : '') +
                (item.kind === "quiz" ? ' is-quiz' : '') +
                '" data-item="' + esc(item.id) + '"' + (open ? '' : ' disabled') + '>' +
                '<span>' + mark + '</span><span>' + esc(item.kind === "lesson" ? item.id + '  ' + label : label) + '</span>' +
                '<small>' + (item.kind === "lesson"
                    ? (item.lesson.part ? item.lesson.part[0] + '/' + item.lesson.part[1] : 'w' + item.lesson.weight)
                    : item.need + '/' + item.count) + '</small></button>';
        });
        return html;
    }

    function mainHtml(item, items, meta) {
        if (!item) return '';
        if (item.kind === "quiz") return quizHtml(item);
        return lessonHtml(item.lesson, meta);
    }

    function lessonHtml(lesson, meta) {
        var part = lesson.part ? '<p class="lpic-expect">Part ' + lesson.part[0] + ' of ' + lesson.part[1] + '. The whole objective is weight ' + lesson.weight + ', about ' + lesson.weight + ' of the 60 questions.</p>' : '<p class="lpic-expect">Weight ' + lesson.weight + '. About ' + lesson.weight + ' of the 60 exam questions.</p>';
        var first = lessonList(lesson.cert)[0];
        var intro = first && first.id === lesson.id ? '<p class="lpic-lead">' + esc(meta.blurb) + '</p>' : '';
        var back = lesson.back ? '<div class="lpic-back"><strong>Brings back. </strong>' + fmt(lesson.back) + '</div>' : '';
        var know = (lesson.know || []).map(function (line) { return '<li>' + fmt(line) + '</li>'; }).join('');
        var cmds = (lesson.cmd || []).map(function (row) {
            return '<dt>' + esc(row[0]) + '</dt><dd>' + fmt(row[1]) + '</dd>';
        }).join('');
        var files = (lesson.files || []).map(function (row) {
            return '<dt>' + esc(row[0]) + '</dt><dd>' + fmt(row[1]) + '</dd>';
        }).join('');
        var traps = (lesson.traps || []).map(function (line) { return '<li>' + fmt(line) + '</li>'; }).join('');
        var cards = lessonCards(lesson);
        var recallCount = cards.filter(function (card) { return card.recall; }).length;
        var need = needFor(cards.length);
        var passLine = 'Pass mark ' + need + ' of ' + cards.length + '.' +
            (recallCount ? ' ' + recallCount + ' of these are from earlier objectives.' : '');
        return '<p class="lpic-kicker">' + esc(lesson.exam) + ' · Topic ' + esc(lesson.topic) + ' ' + esc(lesson.topicName) + ' · topic weight ' + lesson.topicWeight + '</p>' +
            '<h2>' + esc((lesson.obj || lesson.id) + '  ' + lesson.title) + ' <span class="lpic-weight">weight ' + lesson.weight + '</span></h2>' +
            part + intro + back +
            '<h3>Know this</h3><ul>' + know + '</ul>' +
            '<div class="lpic-cols"><section><h3>Commands</h3><dl>' + (cmds || '<dd>None. This objective is files and facts.</dd>') + '</dl></section>' +
            '<section><h3>Files</h3><dl>' + (files || '<dd>None called out on this objective.</dd>') + '</dl></section></div>' +
            (traps ? '<h3>Exam traps</h3><ul class="lpic-traps">' + traps + '</ul>' : '') +
            '<form class="lpic-check" id="lpic-form"><h3>Check</h3><p class="lpic-expect">' + esc(passLine) + '</p>' +
            questionsHtml(cards) +
            '<div class="lpic-actions"><button type="submit" class="lpic-grade">Grade</button></div></form>';
    }

    function quizHtml(item) {
        var cards = cardsFor(item);
        var from = item.pool[0];
        var to = item.pool[item.pool.length - 1];
        var lead = item.count === 10
            ? 'Exam drill for ' + item.exam + ' only. ' + item.need + ' of ' + item.count + ' to pass. A new draw every try.'
            : 'Random questions from ' + from + ' through ' + to + '. The pool is everything already covered on this certificate. ' + item.need + ' of ' + item.count + '. A new draw every try.';
        return '<p class="lpic-kicker">' + esc(item.exam) + '</p><h2>' + esc(item.title) + '</h2>' +
            '<p class="lpic-lead">' + esc(lead) + '</p>' +
            '<form class="lpic-check" id="lpic-form">' + questionsHtml(cards) +
            '<div class="lpic-actions"><button type="submit" class="lpic-grade">Grade</button></div></form>';
    }

    function questionsHtml(cards) {
        return cards.map(function (card, index) {
            var q = card.presented;
            var tag = card.recall ? 'From ' + card.from + ' · ' + card.title : 'This objective';
            var body = '<p>' + fmt(q.prompt) + '</p>';
            if (q.type === "mc") {
                body += q.choices.map(function (choice, choiceIndex) {
                    return '<label class="lpic-choice"><input type="radio" name="q' + index + '" value="' + choiceIndex + '" required> <span>' + fmt(choice) + '</span></label>';
                }).join('');
            } else {
                body += '<input class="lpic-fill" name="q' + index + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer" required placeholder="Exact command, path, or value">';
            }
            return '<fieldset class="lpic-q" data-q="' + index + '"><legend>' + (index + 1) + '. ' + esc(tag) + '</legend>' + body + '</fieldset>';
        }).join('');
    }

    function bind(cert, items, index) {
        var root = document.getElementById("lpic-root");
        root.querySelectorAll(".lpic-step").forEach(function (button) {
            button.addEventListener("click", function () {
                if (button.disabled) return;
                openItem(cert, button.getAttribute("data-item"), true);
            });
        });
        root.querySelectorAll("[data-hub]").forEach(function (button) {
            button.addEventListener("click", function () { setMode("lpic3", true); });
        });
        var form = document.getElementById("lpic-form");
        if (!form) return;
        var item = items[index];
        var cards = item.kind === "lesson" ? lessonCards(item.lesson) : cardsFor(item);
        var graded = false;
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (graded) return;
            graded = true;
            grade(cert, items, index, cards, form);
        });
    }

    function grade(cert, items, index, cards, form) {
        var item = items[index];
        var answers = readAnswers(form, cards);
        var got = 0;
        cards.forEach(function (card, qi) {
            var ok = correct(card.presented, answers[qi]);
            if (ok) got += 1;
            var box = form.querySelector('[data-q="' + qi + '"]');
            box.classList.toggle("is-right", ok);
            box.classList.toggle("is-wrong", !ok);
            var why = document.createElement("p");
            why.className = "lpic-why";
            var missed = "";
            if (!ok && card.presented.type === "mc") missed = " Correct: " + card.presented.choices[card.presented.answer] + ".";
            if (!ok && card.presented.type === "fill") missed = " Correct: " + card.presented.accept[0] + ".";
            why.innerHTML = fmt((ok ? "Right. " : "Not yet.") + missed + " " + card.presented.why);
            box.appendChild(why);
            box.querySelectorAll("input").forEach(function (input) { input.disabled = true; });
        });
        var need = item.kind === "quiz" ? item.need : needFor(cards.length);
        var ok = got >= need;
        var already = !!progress.passed[item.id];
        var paid = 0;
        if (ok && !already) {
            progress.passed[item.id] = true;
            paid = pointsFor(item);
            award(paid);
        }
        progress.best[item.id] = Math.max(progress.best[item.id] || 0, got);
        saveProgress();

        var banner = document.createElement("div");
        banner.className = "lpic-result " + (ok ? "is-pass" : "is-fail");
        banner.innerHTML = '<strong>' + got + ' / ' + cards.length + '. ' + (ok ? 'Passed.' : 'Need ' + need + '.') + '</strong> ' +
            (paid ? '+' + paid + ' pts. ' : (already && ok ? 'Already passed. ' : ''));
        form.insertBefore(banner, form.firstChild);

        var actions = form.querySelector(".lpic-actions");
        var gradeButton = actions.querySelector(".lpic-grade");
        if (gradeButton) gradeButton.remove();
        if (ok && index < items.length - 1) {
            var next = document.createElement("button");
            next.type = "button";
            next.className = "lpic-next";
            next.textContent = items[index + 1].kind === "quiz" ? "Next: " + items[index + 1].title : "Next objective";
            next.addEventListener("click", function () { openItem(cert, items[index + 1].id, true); });
            actions.appendChild(next);
        } else if (ok) {
            var done = document.createElement("p");
            done.className = "lpic-lead";
            done.textContent = finishLine(cert);
            actions.appendChild(done);
        } else {
            var retry = document.createElement("button");
            retry.type = "button";
            retry.className = "lpic-retry";
            retry.textContent = item.kind === "quiz" ? "New set" : "Try again";
            retry.addEventListener("click", function () {
                if (item.kind === "quiz") attempt = null;
                renderCert(cert, item.id);
            });
            actions.appendChild(retry);
        }
        var nav = document.getElementById("lpic-nav");
        if (nav) {
            var fresh = buildItems(cert);
            nav.innerHTML = navHtml(fresh, item.id);
            bindNavOnly(cert);
        }
        banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function bindNavOnly(cert) {
        var root = document.getElementById("lpic-root");
        root.querySelectorAll(".lpic-step").forEach(function (button) {
            button.addEventListener("click", function () {
                if (button.disabled) return;
                openItem(cert, button.getAttribute("data-item"), true);
            });
        });
    }

    function fromUrl() {
        var params = new URLSearchParams(window.location.search);
        var path = params.get("path");
        if (path && CERTS[path]) {
            if (params.get("step")) progress.place[path] = params.get("step");
            setMode(path, false);
            return;
        }
        setMode("bootcamp", false);
    }

    function init() {
        if (!document.getElementById("lpic-root")) return;
        loadProgress();
        document.querySelectorAll(".lx-mode").forEach(function (button) {
            button.addEventListener("click", function () {
                setMode(button.getAttribute("data-mode"), true);
            });
        });
        window.addEventListener("popstate", fromUrl);
        fromUrl();
    }

    window.lpicOpen = function (cert) {
        setMode(cert, true);
    };

    window.addEventListener("DOMContentLoaded", init);
})();
