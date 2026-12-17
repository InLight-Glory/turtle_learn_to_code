/**
 * THE HARE — nightmare mode engine
 *
 * Five seconds to learn. Immediate application. Everything already seen can come
 * back at any moment. One wrong answer — or one expired timer — ends the run.
 *
 * All concepts are pulled from the turtle side by bridge.js. Nothing is taught twice.
 */

// =====================================================================
// Tunables
// =====================================================================
const HARE_CFG = {
    doorChoiceMs: 10000,   // before the eyes choose for you
    teachMs: 5000,         // five seconds. that is the whole deal.
    askNewMs: 12000,       // time to apply a concept you just met
    askRecallMs: 9000,     // less time for something you should already know
    speedFloorMs: 6000,    // the timer tightens as you descend, but never below this
    tightenPerStep: 220,
    conceptsPerRun: 10,    // a run pulls this many concepts from the door's deck
    flashMs: 1000,
    failCountdown: 5,
    pointsNew: 10,
    pointsRecall: 15,      // remembering pays better than learning
    speedBonusMax: 10
};

const HARE_KEYS = {
    wallet: 'cc_wallet_v1',
    stats: 'cc_hare_v1'
};

// Narrator lines
const HARE_TAUNTS = [
    "Oh, you're a quick one.. lets see if you can handle what's next.",
    'Faster than you look. Keep up.',
    'Still breathing? Good.',
    'Hm. Lucky, or listening?',
    "Don't slow down now.",
    'Again. Deeper.'
];
const HARE_RECALL_TAUNTS = [
    'You remembered. I am almost impressed.',
    'Old ground. You held it.',
    'Memory is the only thing that saves you down here.'
];

// =====================================================================
// State
// =====================================================================
const hare = {
    door: null,
    deck: [],
    queue: [],
    step: 0,
    seen: [],
    score: 0,
    depth: 0,
    streak: 0,
    usedQs: {},
    timer: null,
    tick: null,
    deadline: 0,
    answered: false,
    running: false
};

// =====================================================================
// Small helpers
// =====================================================================
function $(id) { return document.getElementById(id); }

function hareShuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
}

function harePick(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function hareEscape(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function hareRead(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
}

function hareWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
}

/** Points land in the same wallet the turtle side uses — earned is earned. */
function hareBank(points) {
    const wallet = hareRead(HARE_KEYS.wallet, { points: 0, lifetimePoints: 0 });
    wallet.points += points;
    wallet.lifetimePoints = (wallet.lifetimePoints || 0) + points;
    hareWrite(HARE_KEYS.wallet, wallet);
}

function hareStats() {
    return hareRead(HARE_KEYS.stats, { best: {}, runs: 0, deaths: 0, clears: 0, bestScore: 0 });
}

// =====================================================================
// The eyes
// =====================================================================
function hareEyesMarkup() {
    return '' +
        '<svg class="eyes" viewBox="0 0 260 100" aria-hidden="true">' +
        '  <g class="eye eye-l">' +
        '    <ellipse class="eye-glow" cx="72" cy="50" rx="46" ry="30"/>' +
        '    <ellipse class="eye-ball" cx="72" cy="50" rx="34" ry="21"/>' +
        '    <ellipse class="eye-pupil" cx="72" cy="50" rx="9" ry="16"/>' +
        '    <circle class="eye-shine" cx="63" cy="42" r="4"/>' +
        '  </g>' +
        '  <g class="eye eye-r">' +
        '    <ellipse class="eye-glow" cx="188" cy="50" rx="46" ry="30"/>' +
        '    <ellipse class="eye-ball" cx="188" cy="50" rx="34" ry="21"/>' +
        '    <ellipse class="eye-pupil" cx="188" cy="50" rx="9" ry="16"/>' +
        '    <circle class="eye-shine" cx="179" cy="42" r="4"/>' +
        '  </g>' +
        '</svg>';
}

function hareRenderEyes() {
    document.querySelectorAll('.eyes-slot').forEach(slot => {
        slot.innerHTML = hareEyesMarkup();
        hareSetMood(slot, slot.getAttribute('data-mood') || 'idle');
    });
}

function hareSetMood(slot, mood) {
    const svg = slot.querySelector('.eyes');
    if (!svg) return;
    svg.classList.remove('is-idle', 'is-watch', 'is-pleased', 'is-angry');
    svg.classList.add('is-' + mood);
}

// =====================================================================
// Screens
// =====================================================================
function hareShow(screenId) {
    ['screen-doors', 'screen-run'].forEach(id => {
        $(id).classList.toggle('active', id === screenId);
    });
}

function hareClearTimers() {
    clearTimeout(hare.timer);
    clearInterval(hare.tick);
    hare.timer = null;
    hare.tick = null;
}

// =====================================================================
// Door selection
// =====================================================================
let hareDoorDeadline = 0;

function hareRenderDoors() {
    const wrap = $('doors');
    const stats = hareStats();
    wrap.innerHTML = '';

    HARE_DOORS.forEach((door, i) => {
        const deck = hareBuildDeck(door);
        const btn = document.createElement('button');
        btn.className = 'door accent-' + door.accent;
        btn.disabled = deck.length === 0;
        const best = stats.best[door.id] || 0;
        btn.innerHTML =
            '<span class="door-num">door ' + (i + 1) + '</span>' +
            '<span class="door-name">' + hareEscape(door.name) + '</span>' +
            '<span class="door-tease">' + hareEscape(deck.length ? door.tease : 'sealed — nothing to pull from') + '</span>' +
            '<span class="door-best">' + (deck.length ? deck.length + ' concepts · best depth ' + best : 'locked') + '</span>' +
            '<span class="keyhole"></span>';
        btn.onclick = () => hareChooseDoor(door, false);
        wrap.appendChild(btn);
    });
}

function hareStartDoorClock() {
    const ring = $('doors-ring');
    const count = $('doors-count');
    const box = $('doors-timer');
    const total = HARE_CFG.doorChoiceMs;
    hareDoorDeadline = Date.now() + total;
    box.classList.remove('urgent');

    hareClearTimers();
    const paint = function () {
        const left = Math.max(0, hareDoorDeadline - Date.now());
        const secs = Math.ceil(left / 1000);
        count.textContent = String(secs);
        ring.style.strokeDashoffset = String(119.4 * (1 - left / total));
        box.classList.toggle('urgent', secs <= 3);
        if (left <= 0) {
            clearInterval(hare.tick);
            const open = HARE_DOORS.filter(d => hareBuildDeck(d).length);
            if (open.length) hareChooseDoor(harePick(open), true);
        }
    };
    paint();
    hare.tick = setInterval(paint, 200);
}

function hareChooseDoor(door, wasChosenForYou) {
    hareClearTimers();
    const deck = hareBuildDeck(door);
    if (!deck.length) return;

    if (wasChosenForYou) {
        $('doors-line').innerHTML = 'too slow. i chose <b>' + hareEscape(door.name) + '</b> for you<span class="dots">...</span>';
    }

    const buttons = Array.from(document.querySelectorAll('.door'));
    const index = HARE_DOORS.indexOf(door);
    if (buttons[index]) buttons[index].classList.add('chosen');

    setTimeout(() => hareStartRun(door, deck), wasChosenForYou ? 900 : 520);
}

// =====================================================================
// Building a run
// =====================================================================
function hareBuildQueue(deck) {
    const concepts = hareShuffle(deck).slice(0, HARE_CFG.conceptsPerRun);
    const queue = [];
    const seen = [];

    concepts.forEach(concept => {
        queue.push({ kind: 'teach', concept: concept });
        queue.push({ kind: 'ask', concept: concept, recall: false });
        seen.push(concept);

        // The deeper you are, the more of your past comes back for you.
        const recalls = Math.min(2, Math.floor(seen.length / 3));
        for (let r = 0; r < recalls; r++) {
            const past = seen[Math.floor(Math.random() * seen.length)];
            queue.push({ kind: 'ask', concept: past, recall: true });
        }
    });

    return queue;
}

function hareStartRun(door, deck) {
    hare.door = door;
    hare.deck = deck;
    hare.queue = hareBuildQueue(deck);
    hare.step = 0;
    hare.seen = [];
    hare.score = 0;
    hare.depth = 0;
    hare.streak = 0;
    hare.usedQs = {};
    hare.running = true;

    const stats = hareStats();
    stats.runs = (stats.runs || 0) + 1;
    hareWrite(HARE_KEYS.stats, stats);

    $('hud-door').textContent = door.name;
    $('hud-score').textContent = '0';
    $('hud-depth').textContent = '0';
    $('hud-streak').textContent = 'streak 0';
    $('screen-doors').classList.remove('active');
    hareShow('screen-run');
    hareNextStep();
}

function hareNextStep() {
    hareClearTimers();
    if (!hare.running) return;

    if (hare.step >= hare.queue.length) {
        hareRunCleared();
        return;
    }

    const item = hare.queue[hare.step++];
    if (item.kind === 'teach') hareTeach(item.concept);
    else hareAsk(item.concept, item.recall);
}

// =====================================================================
// Five seconds to learn
// =====================================================================
function hareTeach(concept) {
    $('card-ask').classList.remove('show');
    const card = $('card-teach');
    card.classList.add('show');

    $('teach-title').textContent = concept.title;
    $('teach-rule').textContent = concept.rule;

    const codeBox = $('teach-code');
    if (concept.code) {
        codeBox.textContent = concept.code;
        codeBox.style.display = '';
    } else {
        codeBox.style.display = 'none';
    }

    document.querySelectorAll('.eyes-corner .eyes-slot').forEach(s => hareSetMood(s, 'watch'));

    hareRunTimer(HARE_CFG.teachMs, function (leftMs) {
        $('teach-count').textContent = String(Math.ceil(leftMs / 1000));
    }, function () {
        hareNextStep();
    });
}

// =====================================================================
// Apply it. Now.
// =====================================================================
function hareQuestionFor(concept) {
    const used = hare.usedQs[concept.id] || [];
    const fresh = concept.qs.filter((q, i) => used.indexOf(i) === -1);
    const pool = fresh.length ? fresh : concept.qs;
    const question = harePick(pool);
    const index = concept.qs.indexOf(question);
    hare.usedQs[concept.id] = used.concat([index]);
    return question;
}

function hareAskMs(recall) {
    const base = recall ? HARE_CFG.askRecallMs : HARE_CFG.askNewMs;
    return Math.max(HARE_CFG.speedFloorMs, base - hare.depth * HARE_CFG.tightenPerStep);
}

function hareAsk(concept, recall) {
    const question = hareQuestionFor(concept);
    hare.answered = false;
    hare.question = question;
    hare.concept = concept;

    $('card-teach').classList.remove('show');
    const card = $('card-ask');
    card.classList.add('show');

    const tag = $('ask-tag');
    tag.textContent = recall ? 'from memory — ' + concept.title : 'apply it';
    tag.classList.toggle('recall', !!recall);

    $('ask-prompt').innerHTML = question.q;

    const optionsBox = $('ask-options');
    const fillForm = $('ask-fill');
    optionsBox.innerHTML = '';

    if (question.type === 'fill') {
        optionsBox.style.display = 'none';
        fillForm.classList.add('show');
        $('keys-hint').textContent = 'type it, then Enter';
        const input = $('ask-input');
        input.value = '';
        input.disabled = false;
        setTimeout(() => input.focus(), 30);
        fillForm.onsubmit = function (e) {
            e.preventDefault();
            hareResolve(hareFillCorrect(question, input.value), question, recall, null);
        };
    } else {
        fillForm.classList.remove('show');
        fillForm.onsubmit = null;
        optionsBox.style.display = '';
        $('keys-hint').textContent = 'press 1 – ' + question.options.length;

        // The right answer is authored first — shuffle so it never sits still.
        const order = hareShuffle(question.options.map((text, i) => ({ text: text, i: i })));
        order.forEach((opt, slot) => {
            const btn = document.createElement('button');
            btn.className = 'option';
            btn.type = 'button';
            btn.innerHTML = '<span class="key">' + (slot + 1) + '</span><span>' + hareEscape(opt.text) + '</span>';
            btn.onclick = () => hareResolve(opt.i === question.a, question, recall, btn);
            optionsBox.appendChild(btn);
        });
    }

    document.querySelectorAll('.eyes-corner .eyes-slot').forEach(s => hareSetMood(s, 'idle'));

    hareRunTimer(hareAskMs(recall), null, function () {
        if (!hare.answered) hareResolve(false, question, recall, null, true);
    });
}

/** Loose but honest comparison for typed answers. */
function hareNormalise(text) {
    return String(text)
        .toLowerCase()
        .replace(/["`]/g, "'")
        .replace(/\s+/g, ' ')
        .replace(/;\s*$/, '')
        .trim();
}

function hareFillCorrect(question, value) {
    const given = hareNormalise(value);
    if (!given) return false;
    return question.a.some(accepted => hareNormalise(accepted) === given);
}

function hareCorrectText(question) {
    if (question.type === 'fill') return question.a[0];
    return question.options[question.a];
}

// =====================================================================
// Timer plumbing
// =====================================================================
function hareRunTimer(durationMs, onTick, onExpire) {
    hareClearTimers();
    hare.deadline = Date.now() + durationMs;

    const bar = $('timer-bar');
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(1)';
    bar.classList.remove('danger');
    // force reflow so the reset takes before the drain starts
    void bar.offsetWidth;
    bar.style.transition = 'transform ' + durationMs + 'ms linear';
    bar.style.transform = 'scaleX(0)';

    const paint = function () {
        const left = Math.max(0, hare.deadline - Date.now());
        if (onTick) onTick(left);
        if (left < durationMs * 0.28) bar.classList.add('danger');
        if (left <= 0) clearInterval(hare.tick);
    };
    paint();
    hare.tick = setInterval(paint, 100);
    hare.timer = setTimeout(function () {
        hareClearTimers();
        onExpire();
    }, durationMs);
}

// =====================================================================
// Judgement
// =====================================================================
function hareResolve(correct, question, recall, buttonEl, timedOut) {
    if (hare.answered) return;
    hare.answered = true;
    hareClearTimers();

    const remaining = Math.max(0, hare.deadline - Date.now());
    const total = hareAskMs(recall);

    document.querySelectorAll('.option').forEach(b => { b.disabled = true; });
    $('ask-input').disabled = true;

    if (!correct) {
        if (buttonEl) buttonEl.classList.add('wrong');
        hareFail(question, timedOut);
        return;
    }

    if (buttonEl) buttonEl.classList.add('right');

    const base = recall ? HARE_CFG.pointsRecall : HARE_CFG.pointsNew;
    const speed = Math.round(HARE_CFG.speedBonusMax * (remaining / total));
    const gained = base + speed;

    hare.score += gained;
    hare.depth += 1;
    hare.streak += 1;
    hareBank(gained);

    $('hud-score').textContent = String(hare.score);
    $('hud-depth').textContent = String(hare.depth);
    $('hud-streak').textContent = 'streak ' + hare.streak;
    $('hud-streak').classList.toggle('hot', hare.streak >= 3);

    hareFlash(recall ? harePick(HARE_RECALL_TAUNTS) : harePick(HARE_TAUNTS));
}

function hareFlash(line) {
    const flash = $('flash');
    $('flash-line').textContent = line;
    flash.classList.add('show');
    hare.timer = setTimeout(function () {
        flash.classList.remove('show');
        hareNextStep();
    }, HARE_CFG.flashMs);
}

// =====================================================================
// "Oh you must be a turtle..."
// =====================================================================
function hareFail(question, timedOut) {
    hare.running = false;
    hareClearTimers();

    const stats = hareStats();
    stats.deaths = (stats.deaths || 0) + 1;
    if (hare.door) {
        stats.best[hare.door.id] = Math.max(stats.best[hare.door.id] || 0, hare.depth);
    }
    stats.bestScore = Math.max(stats.bestScore || 0, hare.score);
    hareWrite(HARE_KEYS.stats, stats);

    $('fail-truth').textContent = (timedOut ? 'Too slow. ' : '') +
        'The answer was: ' + hareCorrectText(question);
    $('fail-score').textContent = 'depth ' + hare.depth + ' · ' + hare.score +
        ' points kept (they are already in your wallet)';

    const overlay = $('screen-fail');
    overlay.classList.add('show');
    document.querySelectorAll('#screen-fail .eyes-slot').forEach(s => hareSetMood(s, 'angry'));

    let left = HARE_CFG.failCountdown;
    $('fail-count').textContent = String(left);
    hare.tick = setInterval(function () {
        left -= 1;
        $('fail-count').textContent = String(Math.max(0, left));
        if (left <= 0) {
            clearInterval(hare.tick);
            // back to the slow world, like nothing ever happened
            window.location.href = '../index.html';
        }
    }, 1000);
}

// =====================================================================
// "You just may be as fast as I..."
// =====================================================================
function hareRunCleared() {
    hare.running = false;
    hareClearTimers();

    const stats = hareStats();
    stats.clears = (stats.clears || 0) + 1;
    if (hare.door) {
        stats.best[hare.door.id] = Math.max(stats.best[hare.door.id] || 0, hare.depth);
    }
    stats.bestScore = Math.max(stats.bestScore || 0, hare.score);
    hareWrite(HARE_KEYS.stats, stats);

    $('clear-score').textContent = hare.door.name + ' survived · depth ' + hare.depth +
        ' · ' + hare.score + ' points banked';

    const overlay = $('screen-clear');
    overlay.classList.add('show');
    document.querySelectorAll('#screen-clear .eyes-slot').forEach(s => hareSetMood(s, 'pleased'));
}

function hareBackToDoors() {
    hareClearTimers();
    $('screen-clear').classList.remove('show');
    $('screen-fail').classList.remove('show');
    $('flash').classList.remove('show');
    $('card-teach').classList.remove('show');
    $('card-ask').classList.remove('show');
    $('doors-line').innerHTML = 'hurry and choose a door, before i choose one for you<span class="dots">...</span>';
    hareShow('screen-doors');
    hareRenderDoors();
    hareStartDoorClock();
}

// =====================================================================
// Keyboard: speed is the whole point
// =====================================================================
function hareKeys(e) {
    if (!hare.running || hare.answered) return;
    if (!$('card-ask').classList.contains('show')) return;
    if (document.activeElement === $('ask-input')) return;

    const n = parseInt(e.key, 10);
    if (!n) return;
    const buttons = document.querySelectorAll('#ask-options .option');
    if (n >= 1 && n <= buttons.length) {
        e.preventDefault();
        buttons[n - 1].click();
    }
}

// =====================================================================
// Boot
// =====================================================================
function hareInit() {
    hareRenderEyes();
    hareRenderDoors();
    hareStartDoorClock();

    $('clear-btn').addEventListener('click', hareBackToDoors);
    document.addEventListener('keydown', hareKeys);

    // Leaving the tab mid-run is not an escape route.
    document.addEventListener('visibilitychange', function () {
        if (document.hidden && hare.running) {
            const bar = $('timer-bar');
            if (bar) bar.classList.add('danger');
        }
    });
}

window.addEventListener('DOMContentLoaded', hareInit);
