/**
 * Linux Bootcamp - Core JavaScript Logic
 * Coding Champions
 *
 * A safe, in-browser Linux terminal simulator with a gamified curriculum:
 * every mission teaches one command, mini-challenges force recall of older ones,
 * badges unlock at mile markers, and the final gauntlet crowns a Proficient Linux User.
 */

// =====================================================================
// 1. VIRTUAL FILE SYSTEM
// =====================================================================

const LX_HOME = '/home/champ';
const LX_USER = 'champ';
const LX_HOST = 'turtle';

function lxDir(children) {
    return { type: 'dir', mode: '755', children: children || {} };
}

function lxFile(content, mode) {
    return { type: 'file', mode: mode || '644', content: content || '' };
}

const LX_LOG_CONTENT =
    '2026-08-01 10:02 INFO  boot sequence started\n' +
    '2026-08-01 10:02 INFO  turtle driver loaded\n' +
    '2026-08-01 10:03 WARN  low ink in the pen\n' +
    '2026-08-01 10:04 ERROR could not open shell.png\n' +
    '2026-08-01 10:05 INFO  retrying image load\n' +
    '2026-08-01 10:06 ERROR could not open shell.png\n' +
    '2026-08-01 10:07 INFO  fallback image used\n' +
    '2026-08-01 10:08 WARN  disk almost full\n' +
    '2026-08-01 10:09 INFO  saving drawing\n' +
    '2026-08-01 10:10 ERROR pen ran out of ink\n' +
    '2026-08-01 10:11 INFO  turtle is napping\n' +
    '2026-08-01 10:12 INFO  shutdown clean\n';

function lxBuildFs() {
    return lxDir({
        etc: lxDir({
            motd: lxFile('Welcome back, champion.\n')
        }),
        tmp: lxDir({}),
        home: lxDir({
            champ: lxDir({
                'notes.txt': lxFile('The terminal is just a conversation.\nYou talk, the computer answers.\n'),
                '.secret-plan.txt': lxFile('Step 1: learn Linux.\nStep 2: become unstoppable.\n'),
                projects: lxDir({
                    turtle: lxDir({
                        'turtle.py': lxFile('forward(100)\nright(90)\n'),
                        'ideas.txt': lxFile('draw a house\ndraw a star\n')
                    }),
                    web: lxDir({
                        'index.html': lxFile('<h1>Hello</h1>\n')
                    })
                }),
                pets: lxDir({
                    'turtle-facts.txt': lxFile('Turtles can live over 100 years.\nTheir shell is part of their skeleton.\n')
                }),
                logs: lxDir({
                    'app.log': lxFile(LX_LOG_CONTENT)
                }),
                scripts: lxDir({
                    'backup.sh': lxFile('#!/bin/bash\necho "backing up the turtle drawings..."\n', '644')
                })
            })
        })
    });
}

function lxSplit(p) {
    return p.split('/').filter(Boolean);
}

function lxResolve(sh, p) {
    if (p === undefined || p === null || p === '') return sh.cwd;
    let parts;
    if (p === '~') parts = lxSplit(LX_HOME);
    else if (p.indexOf('~/') === 0) parts = lxSplit(LX_HOME + p.slice(1));
    else if (p[0] === '/') parts = lxSplit(p);
    else parts = lxSplit(sh.cwd).concat(lxSplit(p));

    const out = [];
    parts.forEach(seg => {
        if (seg === '.') return;
        if (seg === '..') { out.pop(); return; }
        out.push(seg);
    });
    return '/' + out.join('/');
}

function lxGetNode(sh, abs) {
    let node = sh.fs;
    const parts = lxSplit(abs);
    for (let i = 0; i < parts.length; i++) {
        if (!node || node.type !== 'dir') return null;
        node = node.children[parts[i]];
    }
    return node || null;
}

function lxBase(abs) {
    const parts = lxSplit(abs);
    return parts.length ? parts[parts.length - 1] : '/';
}

function lxDirname(abs) {
    const parts = lxSplit(abs);
    parts.pop();
    return '/' + parts.join('/');
}

function lxParentNode(sh, abs) {
    return lxGetNode(sh, lxDirname(abs));
}

function lxClone(node) {
    if (node.type === 'file') return lxFile(node.content, node.mode);
    const copy = lxDir({});
    copy.mode = node.mode;
    Object.keys(node.children).forEach(k => { copy.children[k] = lxClone(node.children[k]); });
    return copy;
}

function lxModeString(node) {
    const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
    const mode = node.mode || (node.type === 'dir' ? '755' : '644');
    let s = node.type === 'dir' ? 'd' : '-';
    String(mode).split('').forEach(d => { s += map[parseInt(d, 10)] || '---'; });
    return s;
}

function lxSize(node) {
    return node.type === 'dir' ? 4096 : node.content.length;
}

// =====================================================================
// 2. THE SHELL
// =====================================================================

function lxTokenize(line) {
    const tokens = [];
    let cur = '';
    let hasCur = false;
    let quote = null;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quote) {
            if (ch === quote) quote = null;
            else cur += ch;
            continue;
        }
        if (ch === '"' || ch === "'") { quote = ch; hasCur = true; continue; }
        if (ch === ' ' || ch === '\t') {
            if (hasCur) { tokens.push(cur); cur = ''; hasCur = false; }
            continue;
        }
        if (ch === '|' || ch === '>') {
            if (hasCur) { tokens.push(cur); cur = ''; hasCur = false; }
            if (ch === '>' && line[i + 1] === '>') { tokens.push('>>'); i++; }
            else tokens.push(ch);
            continue;
        }
        cur += ch;
        hasCur = true;
    }
    if (hasCur) tokens.push(cur);
    return tokens;
}

function lxParsePipeline(tokens) {
    const segments = [];
    let cur = { name: null, args: [], redirect: null };

    for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        if (t === '|') {
            segments.push(cur);
            cur = { name: null, args: [], redirect: null };
            continue;
        }
        if (t === '>' || t === '>>') {
            const target = tokens[i + 1];
            if (!target || target === '|' || target === '>' || target === '>>') {
                return { error: 'bash: syntax error near unexpected token' };
            }
            cur.redirect = { mode: t, target: target };
            i++;
            continue;
        }
        if (cur.name === null) cur.name = t;
        else cur.args.push(t);
    }
    segments.push(cur);
    return { segments: segments.filter(s => s.name !== null || s.redirect) };
}

function lxFlags(args) {
    const flags = {};
    const rest = [];
    args.forEach(a => {
        if (a.length > 1 && a[0] === '-' && !/^-\d+$/.test(a)) {
            a.slice(1).split('').forEach(c => { flags[c] = true; });
        } else {
            rest.push(a);
        }
    });
    return { flags: flags, rest: rest };
}

function lxGlobToRegex(pattern) {
    const escaped = pattern.replace(/[.+^${}()[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.');
    return new RegExp('^' + escaped + '$');
}

function lxReadTarget(sh, path, cmdName) {
    const abs = lxResolve(sh, path);
    const node = lxGetNode(sh, abs);
    if (!node) return { err: cmdName + ': ' + path + ': No such file or directory\n' };
    if (node.type === 'dir') return { err: cmdName + ': ' + path + ': Is a directory\n' };
    return { content: node.content };
}

// --- Command implementations: fn(args, sh, stdin) -> { out, err } ---
const LX_COMMANDS = {

    help: function () {
        const names = Object.keys(LX_COMMANDS).sort();
        return {
            out: 'Commands available in this sandbox:\n\n  ' +
                names.join('  ') +
                '\n\nTry "man <command>" for a mini manual, e.g. man grep\n'
        };
    },

    pwd: function (args, sh) {
        return { out: sh.cwd + '\n' };
    },

    whoami: function (args, sh) {
        // with sudo in front, you really are somebody else for one command
        return { out: (sh && sh.asRoot ? 'root' : LX_USER) + '\n' };
    },

    date: function () {
        return { out: new Date().toString() + '\n' };
    },

    clear: function (args, sh) {
        sh.clearScreen = true;
        return { out: '' };
    },

    history: function (args, sh) {
        let out = '';
        sh.history.forEach((h, i) => { out += String(i + 1).padStart(4, ' ') + '  ' + h + '\n'; });
        return { out: out };
    },

    echo: function (args) {
        const noNewline = args[0] === '-n';
        const parts = noNewline ? args.slice(1) : args;
        return { out: parts.join(' ') + (noNewline ? '' : '\n') };
    },

    ls: function (args, sh) {
        const parsed = lxFlags(args);
        const target = parsed.rest[0] || '.';
        const abs = lxResolve(sh, target);
        const node = lxGetNode(sh, abs);
        if (!node) return { err: "ls: cannot access '" + target + "': No such file or directory\n" };

        let entries;
        if (node.type === 'file') {
            entries = [{ name: lxBase(abs), node: node }];
        } else {
            let names = Object.keys(node.children).sort();
            if (!parsed.flags.a) names = names.filter(n => n[0] !== '.');
            entries = names.map(n => ({ name: n, node: node.children[n] }));
            if (parsed.flags.a) {
                entries = [{ name: '.', node: node }, { name: '..', node: lxParentNode(sh, abs) || node }].concat(entries);
            }
        }

        if (parsed.flags.l) {
            let out = '';
            if (node.type === 'dir') out += 'total ' + entries.length + '\n';
            entries.forEach(e => {
                out += lxModeString(e.node) + ' 1 ' + LX_USER + ' ' + LX_USER + ' ' +
                    String(lxSize(e.node)).padStart(5, ' ') + ' Aug 12 09:14 ' + e.name + '\n';
            });
            return { out: out };
        }

        if (!entries.length) return { out: '' };
        return { out: entries.map(e => e.name).join('  ') + '\n' };
    },

    cd: function (args, sh) {
        const target = args[0] || '~';
        const abs = lxResolve(sh, target);
        const node = lxGetNode(sh, abs);
        if (!node) return { err: 'bash: cd: ' + target + ': No such file or directory\n' };
        if (node.type !== 'dir') return { err: 'bash: cd: ' + target + ': Not a directory\n' };
        sh.cwd = abs === '' ? '/' : abs;
        sh.visited.push(sh.cwd);
        return { out: '' };
    },

    mkdir: function (args, sh) {
        const parsed = lxFlags(args);
        if (!parsed.rest.length) return { err: 'mkdir: missing operand\n' };
        let err = '';
        parsed.rest.forEach(target => {
            const abs = lxResolve(sh, target);
            if (parsed.flags.p) {
                const parts = lxSplit(abs);
                let node = sh.fs;
                for (let i = 0; i < parts.length; i++) {
                    if (!node.children[parts[i]]) node.children[parts[i]] = lxDir({});
                    node = node.children[parts[i]];
                    if (node.type !== 'dir') { err += 'mkdir: cannot create directory: not a directory\n'; return; }
                }
                return;
            }
            const parent = lxParentNode(sh, abs);
            if (!parent || parent.type !== 'dir') {
                err += "mkdir: cannot create directory '" + target + "': No such file or directory\n";
                return;
            }
            if (parent.children[lxBase(abs)]) {
                err += "mkdir: cannot create directory '" + target + "': File exists\n";
                return;
            }
            parent.children[lxBase(abs)] = lxDir({});
        });
        return { out: '', err: err };
    },

    touch: function (args, sh) {
        if (!args.length) return { err: 'touch: missing file operand\n' };
        let err = '';
        args.forEach(target => {
            const abs = lxResolve(sh, target);
            const parent = lxParentNode(sh, abs);
            if (!parent || parent.type !== 'dir') {
                err += "touch: cannot touch '" + target + "': No such file or directory\n";
                return;
            }
            if (!parent.children[lxBase(abs)]) parent.children[lxBase(abs)] = lxFile('');
        });
        return { out: '', err: err };
    },

    rm: function (args, sh) {
        const parsed = lxFlags(args);
        if (!parsed.rest.length) return { err: 'rm: missing operand\n' };
        let err = '';
        parsed.rest.forEach(target => {
            const abs = lxResolve(sh, target);
            const node = lxGetNode(sh, abs);
            if (!node) {
                if (!parsed.flags.f) err += "rm: cannot remove '" + target + "': No such file or directory\n";
                return;
            }
            if (node.type === 'dir' && !(parsed.flags.r || parsed.flags.R)) {
                err += "rm: cannot remove '" + target + "': Is a directory (use -r for folders)\n";
                return;
            }
            const parent = lxParentNode(sh, abs);
            if (!parent) { err += "rm: cannot remove '" + target + "'\n"; return; }
            delete parent.children[lxBase(abs)];
        });
        return { out: '', err: err };
    },

    cp: function (args, sh) {
        const parsed = lxFlags(args);
        if (parsed.rest.length < 2) return { err: 'cp: missing destination file operand\n' };
        const destRaw = parsed.rest.pop();
        const destAbs = lxResolve(sh, destRaw);
        const destNode = lxGetNode(sh, destAbs);
        let err = '';

        parsed.rest.forEach(srcRaw => {
            const srcAbs = lxResolve(sh, srcRaw);
            const srcNode = lxGetNode(sh, srcAbs);
            if (!srcNode) {
                err += "cp: cannot stat '" + srcRaw + "': No such file or directory\n";
                return;
            }
            if (srcNode.type === 'dir' && !(parsed.flags.r || parsed.flags.R)) {
                err += "cp: -r not specified; omitting directory '" + srcRaw + "'\n";
                return;
            }
            if (destNode && destNode.type === 'dir') {
                destNode.children[lxBase(srcAbs)] = lxClone(srcNode);
                return;
            }
            const parent = lxParentNode(sh, destAbs);
            if (!parent || parent.type !== 'dir') {
                err += "cp: cannot create '" + destRaw + "': No such file or directory\n";
                return;
            }
            parent.children[lxBase(destAbs)] = lxClone(srcNode);
        });
        return { out: '', err: err };
    },

    mv: function (args, sh) {
        const parsed = lxFlags(args);
        if (parsed.rest.length < 2) return { err: 'mv: missing destination file operand\n' };
        const destRaw = parsed.rest.pop();
        const destAbs = lxResolve(sh, destRaw);
        const destNode = lxGetNode(sh, destAbs);
        let err = '';

        parsed.rest.forEach(srcRaw => {
            const srcAbs = lxResolve(sh, srcRaw);
            const srcNode = lxGetNode(sh, srcAbs);
            const srcParent = lxParentNode(sh, srcAbs);
            if (!srcNode || !srcParent) {
                err += "mv: cannot stat '" + srcRaw + "': No such file or directory\n";
                return;
            }
            if (destNode && destNode.type === 'dir') {
                destNode.children[lxBase(srcAbs)] = srcNode;
                delete srcParent.children[lxBase(srcAbs)];
                return;
            }
            const destParent = lxParentNode(sh, destAbs);
            if (!destParent || destParent.type !== 'dir') {
                err += "mv: cannot move '" + srcRaw + "': No such file or directory\n";
                return;
            }
            destParent.children[lxBase(destAbs)] = srcNode;
            delete srcParent.children[lxBase(srcAbs)];
        });
        return { out: '', err: err };
    },

    cat: function (args, sh, stdin) {
        if (!args.length) return { out: stdin || '' };
        let out = '';
        let err = '';
        args.forEach(target => {
            const res = lxReadTarget(sh, target, 'cat');
            if (res.err) err += res.err;
            else out += res.content;
        });
        return { out: out, err: err };
    },

    head: function (args, sh, stdin) {
        return lxHeadTail(args, sh, stdin, 'head');
    },

    tail: function (args, sh, stdin) {
        return lxHeadTail(args, sh, stdin, 'tail');
    },

    wc: function (args, sh, stdin) {
        const parsed = lxFlags(args);
        const sources = [];
        let err = '';

        if (parsed.rest.length) {
            parsed.rest.forEach(target => {
                const res = lxReadTarget(sh, target, 'wc');
                if (res.err) err += res.err;
                else sources.push({ name: target, content: res.content });
            });
        } else {
            sources.push({ name: '', content: stdin || '' });
        }

        let out = '';
        sources.forEach(src => {
            const lines = src.content === '' ? 0 : src.content.replace(/\n$/, '').split('\n').length;
            const words = src.content.split(/\s+/).filter(Boolean).length;
            const chars = src.content.length;
            let cols = [];
            if (parsed.flags.l) cols.push(lines);
            if (parsed.flags.w) cols.push(words);
            if (parsed.flags.c) cols.push(chars);
            if (!cols.length) cols = [lines, words, chars];
            out += cols.map(c => String(c).padStart(cols.length > 1 ? 7 : 1, ' ')).join(' ') +
                (src.name ? ' ' + src.name : '') + '\n';
        });
        return { out: out, err: err };
    },

    grep: function (args, sh, stdin) {
        const parsed = lxFlags(args);
        const pattern = parsed.rest.shift();
        if (pattern === undefined) return { err: 'usage: grep [-inrvc] PATTERN [FILE]...\n' };

        let matcher;
        try {
            matcher = new RegExp(pattern, parsed.flags.i ? 'i' : '');
        } catch (e) {
            matcher = null;
        }
        const test = function (line) {
            if (matcher) return matcher.test(line);
            return parsed.flags.i
                ? line.toLowerCase().indexOf(pattern.toLowerCase()) !== -1
                : line.indexOf(pattern) !== -1;
        };

        const sources = [];
        let err = '';

        if (parsed.rest.length) {
            parsed.rest.forEach(target => {
                const abs = lxResolve(sh, target);
                const node = lxGetNode(sh, abs);
                if (!node) { err += 'grep: ' + target + ': No such file or directory\n'; return; }
                if (node.type === 'dir') {
                    if (!(parsed.flags.r || parsed.flags.R)) {
                        err += 'grep: ' + target + ': Is a directory\n';
                        return;
                    }
                    lxWalk(node, target, (path, child) => {
                        if (child.type === 'file') sources.push({ name: path, content: child.content });
                    });
                    return;
                }
                sources.push({ name: target, content: node.content });
            });
        } else {
            sources.push({ name: '', content: stdin || '' });
        }

        const showName = sources.length > 1;
        let out = '';
        sources.forEach(src => {
            const lines = src.content.replace(/\n$/, '').split('\n');
            let count = 0;
            lines.forEach((line, idx) => {
                if (src.content === '' ) return;
                let hit = test(line);
                if (parsed.flags.v) hit = !hit;
                if (!hit) return;
                count++;
                if (parsed.flags.c) return;
                let prefix = showName ? src.name + ':' : '';
                if (parsed.flags.n) prefix += (idx + 1) + ':';
                out += prefix + line + '\n';
            });
            if (parsed.flags.c) out += (showName ? src.name + ':' : '') + count + '\n';
        });
        return { out: out, err: err };
    },

    find: function (args, sh) {
        let start = null;
        let namePat = null;
        let typeFilter = null;

        for (let i = 0; i < args.length; i++) {
            const a = args[i];
            if (a === '-name') { namePat = args[++i]; continue; }
            if (a === '-type') { typeFilter = args[++i]; continue; }
            if (a[0] === '-') continue;
            if (start === null) start = a;
        }
        if (start === null) start = '.';

        const abs = lxResolve(sh, start);
        const node = lxGetNode(sh, abs);
        if (!node) return { err: "find: '" + start + "': No such file or directory\n" };

        const rx = namePat ? lxGlobToRegex(namePat) : null;
        const results = [];

        const consider = function (path, n) {
            if (typeFilter === 'f' && n.type !== 'file') return;
            if (typeFilter === 'd' && n.type !== 'dir') return;
            if (rx && !rx.test(lxBase(path) || path)) return;
            results.push(path);
        };

        consider(start, node);
        if (node.type === 'dir') lxWalk(node, start, consider);
        return { out: results.length ? results.join('\n') + '\n' : '' };
    },

    tree: function (args, sh) {
        const start = args[0] || '.';
        const abs = lxResolve(sh, start);
        const node = lxGetNode(sh, abs);
        if (!node) return { err: 'tree: ' + start + ': No such file or directory\n' };
        let out = start + '\n';
        const walk = function (dirNode, prefix) {
            const names = Object.keys(dirNode.children).filter(n => n[0] !== '.').sort();
            names.forEach((name, i) => {
                const last = i === names.length - 1;
                const child = dirNode.children[name];
                out += prefix + (last ? '`-- ' : '|-- ') + name + '\n';
                if (child.type === 'dir') walk(child, prefix + (last ? '    ' : '|   '));
            });
        };
        if (node.type === 'dir') walk(node, '');
        return { out: out };
    },

    sort: function (args, sh, stdin) {
        const parsed = lxFlags(args);
        let content = stdin || '';
        let err = '';
        if (parsed.rest.length) {
            const res = lxReadTarget(sh, parsed.rest[0], 'sort');
            if (res.err) return { err: res.err };
            content = res.content;
        }
        const lines = content.replace(/\n$/, '').split('\n').filter(l => l !== '');
        lines.sort();
        if (parsed.flags.r) lines.reverse();
        return { out: lines.length ? lines.join('\n') + '\n' : '', err: err };
    },

    uniq: function (args, sh, stdin) {
        let content = stdin || '';
        const parsed = lxFlags(args);
        if (parsed.rest.length) {
            const res = lxReadTarget(sh, parsed.rest[0], 'uniq');
            if (res.err) return { err: res.err };
            content = res.content;
        }
        const lines = content.replace(/\n$/, '').split('\n');
        const out = [];
        lines.forEach(l => { if (out[out.length - 1] !== l) out.push(l); });
        return { out: out.length ? out.join('\n') + '\n' : '' };
    },

    chmod: function (args, sh) {
        const parsed = lxFlags(args);
        const mode = args[0];
        const targets = args.slice(1);
        if (!mode || !targets.length) return { err: 'chmod: missing operand\n' };

        let err = '';
        targets.forEach(target => {
            const abs = lxResolve(sh, target);
            const node = lxGetNode(sh, abs);
            if (!node) { err += "chmod: cannot access '" + target + "': No such file or directory\n"; return; }

            if (/^[0-7]{3}$/.test(mode)) {
                node.mode = mode;
                return;
            }
            const sym = /^([ugoa]*)([+-])([rwx]+)$/.exec(mode);
            if (!sym) { err += 'chmod: invalid mode: ' + mode + '\n'; return; }

            const who = sym[1] === '' || sym[1] === 'a' ? 'ugo' : sym[1];
            const add = sym[2] === '+';
            const bits = { r: 4, w: 2, x: 1 };
            const digits = String(node.mode || '644').split('').map(d => parseInt(d, 10));
            const slot = { u: 0, g: 1, o: 2 };
            who.split('').forEach(w => {
                sym[3].split('').forEach(b => {
                    if (add) digits[slot[w]] |= bits[b];
                    else digits[slot[w]] &= ~bits[b];
                });
            });
            node.mode = digits.join('');
        });
        return { out: '', err: err };
    },

    man: function (args) {
        const name = args[0];
        if (!name) return { err: 'What manual page do you want?\n' };
        const page = LX_MAN_PAGES[name];
        if (!page) return { err: 'No manual entry for ' + name + '\n' };
        return { out: page };
    },

    // ============================================================
    // INTERMEDIATE TRACK
    // ============================================================

    which: function (args, sh) {
        if (!args.length) return { out: '' };
        let out = '';
        args.forEach(name => {
            if (LX_COMMANDS[name] || sh.packages.indexOf(name) !== -1) out += '/usr/bin/' + name + '\n';
        });
        return { out: out };
    },

    env: function (args, sh) {
        const keys = Object.keys(sh.env).sort();
        return { out: keys.map(k => k + '=' + sh.env[k]).join('\n') + '\n' };
    },

    printenv: function (args, sh) {
        if (!args.length) return LX_COMMANDS.env(args, sh);
        return { out: args.map(k => sh.env[k] || '').join('\n') + '\n' };
    },

    export: function (args, sh) {
        if (!args.length) return LX_COMMANDS.env(args, sh);
        let err = '';
        args.forEach(pair => {
            const eq = pair.indexOf('=');
            if (eq <= 0) {
                if (sh.env[pair] === undefined) err += 'export: ' + pair + ': not a valid identifier\n';
                return;
            }
            sh.env[pair.slice(0, eq)] = pair.slice(eq + 1);
        });
        return { out: '', err: err };
    },

    unset: function (args, sh) {
        args.forEach(k => { delete sh.env[k]; });
        return { out: '' };
    },

    apt: function (args, sh) {
        const sub = args[0];
        const names = args.slice(1).filter(a => a[0] !== '-');
        const flags = args.slice(1).filter(a => a[0] === '-');
        const needsRoot = ['update', 'upgrade', 'install', 'remove', 'autoremove'];

        if (!sub) return { err: 'usage: apt <update|upgrade|install|remove|search|show|list>\n' };

        if (needsRoot.indexOf(sub) !== -1 && !sh.asRoot) {
            return {
                err: 'E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\n' +
                    'E: Unable to acquire the dpkg frontend lock. Are you root?\n' +
                    'Hint: put sudo in front of it.\n'
            };
        }

        if (sub === 'update') {
            sh.aptUpdated = true;
            return {
                out: 'Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease\n' +
                    'Get:2 http://archive.ubuntu.com/ubuntu jammy-updates InRelease [119 kB]\n' +
                    'Fetched 119 kB in 1s (119 kB/s)\n' +
                    'Reading package lists... Done\n' +
                    'Building dependency tree... Done\n' +
                    '4 packages can be upgraded. Run "apt list --upgradable" to see them.\n'
            };
        }

        if (sub === 'upgrade') {
            return { out: 'Reading package lists... Done\nCalculating upgrade... Done\n4 upgraded, 0 newly installed, 0 to remove.\n' };
        }

        if (sub === 'install') {
            if (!names.length) return { err: 'E: No packages given to install.\n' };
            // not fatal in real life either, but the lists really are stale
            let out = sh.aptUpdated ? ''
                : 'Note: package lists were never refreshed. "sudo apt update" first is the habit.\n';
            names.forEach(name => {
                if (!LX_PACKAGES[name]) {
                    out += 'E: Unable to locate package ' + name + '\n';
                    return;
                }
                if (sh.packages.indexOf(name) !== -1) {
                    out += name + ' is already the newest version (' + LX_PACKAGES[name].version + ').\n';
                    return;
                }
                sh.packages.push(name);
                out += 'Reading package lists... Done\n' +
                    'The following NEW packages will be installed:\n  ' + name + '\n' +
                    'Need to get ' + LX_PACKAGES[name].size + ' of archives.\n' +
                    'Selecting previously unselected package ' + name + '.\n' +
                    'Unpacking ' + name + ' (' + LX_PACKAGES[name].version + ') ...\n' +
                    'Setting up ' + name + ' (' + LX_PACKAGES[name].version + ') ...\n';
            });
            return { out: out };
        }

        if (sub === 'remove' || sub === 'autoremove') {
            let out = '';
            names.forEach(name => {
                const at = sh.packages.indexOf(name);
                if (at === -1) {
                    out += 'Package "' + name + '" is not installed, so not removed\n';
                    return;
                }
                sh.packages.splice(at, 1);
                out += 'The following packages will be REMOVED:\n  ' + name + '\n' +
                    'Removing ' + name + ' ...\n';
            });
            return { out: out };
        }

        if (sub === 'search') {
            const term = (names[0] || '').toLowerCase();
            let out = 'Sorting... Done\nFull Text Search... Done\n';
            Object.keys(LX_PACKAGES).sort().forEach(name => {
                const pkg = LX_PACKAGES[name];
                if (name.indexOf(term) === -1 && pkg.desc.toLowerCase().indexOf(term) === -1) return;
                out += name + '/jammy ' + pkg.version + '\n  ' + pkg.desc + '\n';
            });
            return { out: out };
        }

        if (sub === 'show') {
            const name = names[0];
            const pkg = LX_PACKAGES[name];
            if (!pkg) return { err: 'E: No packages found\n' };
            return {
                out: 'Package: ' + name + '\nVersion: ' + pkg.version + '\nInstalled-Size: ' + pkg.size +
                    '\nDescription: ' + pkg.desc + '\n'
            };
        }

        if (sub === 'list') {
            if (flags.indexOf('--installed') !== -1) {
                return {
                    out: 'Listing... Done\n' + sh.packages.slice().sort()
                        .map(p => p + '/jammy ' + ((LX_PACKAGES[p] && LX_PACKAGES[p].version) || '1.0') + ' [installed]')
                        .join('\n') + '\n'
                };
            }
            return { out: 'Listing... Done\n' + Object.keys(LX_PACKAGES).sort().join('\n') + '\n' };
        }

        return { err: 'E: Invalid operation ' + sub + '\n' };
    },

    conda: function (args, sh) {
        const sub = args[0];
        sh.condaTouched = true;
        if (!sub) return { err: 'usage: conda <env list|create|activate|deactivate|install|list>\n' };

        if ((sub === 'env' && args[1] === 'list') || (sub === 'info' && args[1] === '--envs')) {
            let out = '# conda environments:\n#\n';
            Object.keys(sh.conda.envs).forEach(name => {
                const path = name === 'base' ? '/opt/conda' : '/opt/conda/envs/' + name;
                out += name.padEnd(22, ' ') + (name === sh.conda.active ? '*' : ' ') + '  ' + path + '\n';
            });
            return { out: out };
        }

        if (sub === 'create') {
            let name = null;
            for (let i = 1; i < args.length; i++) {
                if (args[i] === '-n' || args[i] === '--name') { name = args[i + 1]; break; }
            }
            if (!name) return { err: 'CondaValueError: no environment name given. Use -n NAME\n' };
            if (sh.conda.envs[name]) return { err: 'CondaValueError: prefix already exists: /opt/conda/envs/' + name + '\n' };
            const extras = args.slice(1).filter(a => a !== '-n' && a !== '--name' && a !== name && a[0] !== '-');
            sh.conda.envs[name] = extras.length ? extras.slice() : ['python=3.11'];
            return {
                out: 'Collecting package metadata (repodata.json): done\nSolving environment: done\n\n' +
                    '## Package Plan ##\n\n  environment location: /opt/conda/envs/' + name + '\n\n' +
                    'Preparing transaction: done\nVerifying transaction: done\nExecuting transaction: done\n#\n' +
                    '# To activate this environment, use\n#\n#     $ conda activate ' + name + '\n'
            };
        }

        if (sub === 'activate') {
            const name = args[1] || 'base';
            if (!sh.conda.envs[name]) {
                return { err: 'EnvironmentNameNotFound: Could not find conda environment: ' + name + '\n' };
            }
            sh.conda.active = name;
            return { out: '' };
        }

        if (sub === 'deactivate') {
            sh.conda.active = 'base';
            return { out: '' };
        }

        if (sub === 'install') {
            const pkgs = args.slice(1).filter(a => a[0] !== '-');
            if (!pkgs.length) return { err: 'CondaValueError: no packages given\n' };
            const env = sh.conda.envs[sh.conda.active];
            pkgs.forEach(p => { if (env.indexOf(p) === -1) env.push(p); });
            return {
                out: 'Collecting package metadata: done\nSolving environment: done\n\n' +
                    '## Package Plan ##\n\n  environment location: /opt/conda/envs/' + sh.conda.active + '\n\n' +
                    '  added / updated specs:\n' + pkgs.map(p => '    - ' + p).join('\n') + '\n\n' +
                    'Preparing transaction: done\nExecuting transaction: done\n'
            };
        }

        if (sub === 'list') {
            const env = sh.conda.envs[sh.conda.active];
            return {
                out: '# packages in environment at /opt/conda/envs/' + sh.conda.active + ':\n#\n' +
                    '# Name                    Version\n' +
                    env.map(p => {
                        const bits = p.split('=');
                        return bits[0].padEnd(26, ' ') + (bits[1] || 'latest');
                    }).join('\n') + '\n'
            };
        }

        return { err: 'CondaError: unknown command: conda ' + sub + '\n' };
    },

    git: function (args, sh) {
        return lxGit(args, sh);
    },

    ps: function (args, sh) {
        const wide = args.some(a => /a/.test(a) && a[0] === '-') || args.indexOf('aux') !== -1;
        if (wide) {
            let out = 'USER       PID %CPU COMMAND\n';
            sh.processes.forEach(p => {
                out += LX_USER.padEnd(9, ' ') + String(p.pid).padStart(5, ' ') +
                    String(p.cpu.toFixed(1)).padStart(6, ' ') + ' ' + p.cmd + '\n';
            });
            return { out: out };
        }
        let out = '  PID TTY          TIME CMD\n';
        sh.processes.forEach(p => {
            out += String(p.pid).padStart(5, ' ') + ' pts/0    ' + p.time + ' ' + p.cmd.split(' ')[0] + '\n';
        });
        return { out: out };
    },

    kill: function (args, sh) {
        const targets = args.filter(a => a[0] !== '-');
        if (!targets.length) return { err: 'kill: usage: kill [-9] pid\n' };
        let err = '';
        targets.forEach(t => {
            const pid = parseInt(t, 10);
            const at = sh.processes.findIndex(p => p.pid === pid);
            if (at === -1) { err += 'kill: (' + t + ') - No such process\n'; return; }
            sh.processes.splice(at, 1);
        });
        return { out: '', err: err };
    },

    df: function (args) {
        const human = args.some(a => a.indexOf('h') !== -1 && a[0] === '-');
        if (human) {
            return {
                out: 'Filesystem      Size  Used Avail Use% Mounted on\n' +
                    '/dev/sda1        40G   12G   26G  32% /\n' +
                    'tmpfs           2.0G     0  2.0G   0% /dev/shm\n'
            };
        }
        return {
            out: 'Filesystem     1K-blocks     Used Available Use% Mounted on\n' +
                '/dev/sda1       41943040 12582912  27262976  32% /\n' +
                'tmpfs            2097152        0   2097152   0% /dev/shm\n'
        };
    },

    du: function (args, sh) {
        const flags = args.filter(a => a[0] === '-').join('');
        const human = flags.indexOf('h') !== -1;
        const summary = flags.indexOf('s') !== -1;
        const targets = args.filter(a => a[0] !== '-');
        const start = targets.length ? targets : ['.'];
        let out = '';
        let err = '';

        start.forEach(target => {
            const abs = lxResolve(sh, target);
            const node = lxGetNode(sh, abs);
            if (!node) { err += 'du: cannot access \'' + target + '\': No such file or directory\n'; return; }

            const sizeOf = function (n) {
                if (n.type === 'file') return Math.max(1, n.content.length);
                let total = 4096;
                Object.keys(n.children).forEach(k => { total += sizeOf(n.children[k]); });
                return total;
            };

            if (!summary && node.type === 'dir') {
                Object.keys(node.children).sort().forEach(name => {
                    const child = node.children[name];
                    if (child.type !== 'dir') return;
                    out += (human ? lxHuman(sizeOf(child)) : Math.ceil(sizeOf(child) / 1024)) +
                        '\t' + target.replace(/\/$/, '') + '/' + name + '\n';
                });
            }
            out += (human ? lxHuman(sizeOf(node)) : Math.ceil(sizeOf(node) / 1024)) + '\t' + target + '\n';
        });
        return { out: out, err: err };
    },

    tar: function (args, sh) {
        const flags = args.filter(a => a[0] === '-').join('') || '';
        const rest = args.filter(a => a[0] !== '-');
        const create = flags.indexOf('c') !== -1;
        const extract = flags.indexOf('x') !== -1;
        const listOnly = flags.indexOf('t') !== -1;
        const verbose = flags.indexOf('v') !== -1;

        if (!create && !extract && !listOnly) {
            return { err: 'tar: You must specify one of the -c, -x or -t options\n' };
        }
        const archiveRaw = rest[0];
        if (!archiveRaw) return { err: 'tar: no archive file name given\n' };
        const archiveAbs = lxResolve(sh, archiveRaw);

        if (create) {
            const targets = rest.slice(1);
            if (!targets.length) return { err: 'tar: Cowardly refusing to create an empty archive\n' };
            const stored = {};
            let err = '';
            let out = '';
            targets.forEach(t => {
                const node = lxGetNode(sh, lxResolve(sh, t));
                if (!node) { err += 'tar: ' + t + ': Cannot stat: No such file or directory\n'; return; }
                stored[lxBase(lxResolve(sh, t))] = lxClone(node);
                if (verbose) out += t + '\n';
            });
            if (!Object.keys(stored).length) return { err: err };
            const parent = lxParentNode(sh, archiveAbs);
            if (!parent || parent.type !== 'dir') return { err: 'tar: ' + archiveRaw + ': Cannot open\n' };
            const file = lxFile('gzip compressed data - ' + Object.keys(stored).join(', ') + '\n');
            file.archive = stored;
            parent.children[lxBase(archiveAbs)] = file;
            return { out: out, err: err };
        }

        const archive = lxGetNode(sh, archiveAbs);
        if (!archive || archive.type !== 'file' || !archive.archive) {
            return { err: 'tar: ' + archiveRaw + ': Cannot open: No such file or directory\n' };
        }

        if (listOnly) {
            return { out: Object.keys(archive.archive).join('\n') + '\n' };
        }

        const dest = lxGetNode(sh, sh.cwd);
        let out = '';
        Object.keys(archive.archive).forEach(name => {
            dest.children[name] = lxClone(archive.archive[name]);
            if (verbose) out += name + '\n';
        });
        return { out: out };
    },

    cowsay: function (args, sh) {
        if (sh.packages.indexOf('cowsay') === -1) {
            return { err: 'bash: cowsay: command not found\nTry: sudo apt install cowsay\n' };
        }
        const text = args.join(' ') || 'moo';
        const line = ' ' + '_'.repeat(text.length + 2);
        return {
            out: line + '\n< ' + text + ' >\n ' + '-'.repeat(text.length + 2) + '\n' +
                '        \\   ^__^\n' +
                '         \\  (oo)\\_______\n' +
                '            (__)\\       )\\/\\\n' +
                '                ||----w |\n' +
                '                ||     ||\n'
        };
    },

    htop: function (args, sh) {
        if (sh.packages.indexOf('htop') === -1) {
            return { err: 'bash: htop: command not found\nTry: sudo apt install htop\n' };
        }
        let out = '  CPU[|||||||||||||||||||||||||          78.0%]   Tasks: ' + sh.processes.length + '\n' +
            '  Mem[||||||||||                     2.10G/8.00G]   Load average: 1.42 0.98 0.71\n\n' +
            '  PID USER      CPU%  COMMAND\n';
        sh.processes.slice().sort((a, b) => b.cpu - a.cpu).forEach(p => {
            out += String(p.pid).padStart(5, ' ') + ' ' + LX_USER.padEnd(9, ' ') +
                String(p.cpu.toFixed(1)).padStart(5, ' ') + '  ' + p.cmd + '\n';
        });
        return { out: out + '\n(this sandbox shows a snapshot - press nothing, it is already over)\n' };
    },

    neofetch: function (args, sh) {
        if (sh.packages.indexOf('neofetch') === -1) {
            return { err: 'bash: neofetch: command not found\nTry: sudo apt install neofetch\n' };
        }
        return {
            out: '       _____        ' + LX_USER + '@' + LX_HOST + '\n' +
                '      /     \\       -----------------\n' +
                '     | () () |      OS: Champion Linux (sandbox)\n' +
                '      \\  ^  /       Shell: bash 5.1\n' +
                '       |||||        Packages: ' + sh.packages.length + '\n' +
                '       |||||        Conda env: ' + sh.conda.active + '\n'
        };
    },

    ping: function (args, sh) {
        let count = 4;
        const ci = args.indexOf('-c');
        if (ci !== -1 && args[ci + 1]) count = Math.max(1, parseInt(args[ci + 1], 10) || 4);
        const host = args.filter((a, i) => a[0] !== '-' && i !== ci + 1)[0];
        if (!host) return { err: 'usage: ping [-c count] <host>\n' };
        const ip = LX_HOSTS[host];
        if (!ip) return { err: 'ping: ' + host + ': Name or service not known\n' };
        let out = 'PING ' + host + ' (' + ip + ') 56(84) bytes of data.\n';
        let total = 0;
        for (let i = 1; i <= count; i++) {
            const t = 10 + Math.random() * 3;
            total += t;
            out += '64 bytes from ' + ip + ': icmp_seq=' + i + ' ttl=56 time=' + t.toFixed(1) + ' ms\n';
        }
        const avg = (total / count).toFixed(1);
        out += '\n--- ' + host + ' ping statistics ---\n' +
            count + ' packets transmitted, ' + count + ' received, 0% packet loss, time ' + (count * 703) + 'ms\n' +
            'rtt min/avg/max/mdev = ' + avg + '/' + avg + '/' + avg + '/0.3 ms\n';
        return { out: out };
    },

    curl: function (args, sh) {
        if (sh.packages.indexOf('curl') === -1) {
            return { err: 'bash: curl: command not found\nTry: sudo apt install curl\n' };
        }
        const parsed = lxFlags(args);
        const url = parsed.flags.o ? parsed.rest[1] : parsed.rest[0];
        if (!url) return { err: "curl: try 'curl --help' for more information\n" };
        const host = url.replace(/^https?:\/\//, '').split('/')[0];
        if (!LX_HOSTS[host]) return { err: 'curl: (6) Could not resolve host: ' + host + '\n' };
        const body = LX_URL_BODIES[url] || ('{"ok":true,"path":"' + url + '"}\n');

        if (parsed.flags.o) {
            const dest = parsed.rest[0];
            const abs = lxResolve(sh, dest);
            const parent = lxParentNode(sh, abs);
            if (!parent || parent.type !== 'dir') return { err: "curl: cannot save to '" + dest + "'\n" };
            parent.children[lxBase(abs)] = lxFile(body);
            return {
                out: '  % Total    % Received % Xferd  Average Speed   Time\n' +
                    '100  ' + body.length + '  100  ' + body.length + '    0     0  --:--:-- --:--:-- fetched\n'
            };
        }
        return { out: body };
    },

    wget: function (args, sh) {
        if (sh.packages.indexOf('wget') === -1) {
            return { err: 'bash: wget: command not found\nTry: sudo apt install wget\n' };
        }
        const rest = args.filter(a => a[0] !== '-');
        const url = rest[rest.length - 1];
        if (!url) return { err: 'wget: missing URL\n' };
        const host = url.replace(/^https?:\/\//, '').split('/')[0];
        if (!LX_HOSTS[host]) {
            return {
                err: '--  Resolving ' + host + '... failed: Name or service not known.\n' +
                    "wget: unable to resolve host address '" + host + "'\n"
            };
        }
        const body = LX_URL_BODIES[url] || ('<html><body>hello from ' + host + '</body></html>\n');
        const filename = url.split('/').pop() || 'index.html';
        const dest = lxGetNode(sh, sh.cwd);
        dest.children[filename] = lxFile(body);
        return {
            out: '--  Connecting to ' + host + '... connected.\n' +
                'HTTP request sent, awaiting response... 200 OK\n' +
                'Length: ' + body.length + '\n' +
                "Saving to: '" + filename + "'\n\n" +
                filename + '  100%[===================>]  ' + body.length + '  --.-KB/s   in 0s\n\n' +
                "'" + filename + "' saved.\n"
        };
    },

    ip: function (args, sh) {
        const sub = args[0];
        if (!sub || sub === 'a' || sub === 'addr') {
            return {
                out: '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n' +
                    '    inet 127.0.0.1/8 scope host lo\n' +
                    '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n' +
                    '    inet 10.0.2.15/24 brd 10.0.2.255 scope global eth0\n'
            };
        }
        return { err: 'Object "' + sub + '" is unknown, try "ip help".\n' };
    },

    ifconfig: function (args, sh) {
        return {
            out: 'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n' +
                '        inet 10.0.2.15  netmask 255.255.255.0  broadcast 10.0.2.255\n\n' +
                'lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n' +
                '        inet 127.0.0.1  netmask 255.0.0.0\n'
        };
    },

    hostname: function (args, sh) {
        if (args.indexOf('-I') !== -1 || args.indexOf('-i') !== -1) return { out: '10.0.2.15\n' };
        return { out: LX_HOST + '\n' };
    }
};

// --- Fake internet: hostnames that resolve, and what a fetch returns ---
const LX_HOSTS = {
    'example.com': '93.184.216.34',
    'api.turtle.dev': '192.0.2.42',
    'raw.githubusercontent.com': '185.199.108.133',
    'github.com': '140.82.121.3'
};

const LX_URL_BODIES = {
    'https://api.turtle.dev/status': '{"status":"ok","turtles":42}\n',
    'https://example.com': '<!doctype html>\n<html><head><title>Example Domain</title></head>\n' +
        '<body>\n<h1>Example Domain</h1>\n</body></html>\n',
    'https://raw.githubusercontent.com/turtle/notes/main/README.md':
        '# Turtle Notes\n\nHello from the internet. If you can read this, curl or wget worked.\n'
};

// --- Package catalog for apt ---
const LX_PACKAGES = {
    cowsay: { version: '3.03', size: '22.5 kB', desc: 'configurable talking cow' },
    htop: { version: '3.0.5', size: '133 kB', desc: 'interactive process viewer' },
    neofetch: { version: '7.1.0', size: '98.3 kB', desc: 'shows system info with an ASCII logo' },
    tree: { version: '2.0.2', size: '47.0 kB', desc: 'displays directories as trees' },
    git: { version: '2.34.1', size: '3.1 MB', desc: 'fast, scalable, distributed version control' },
    curl: { version: '7.81.0', size: '194 kB', desc: 'command line tool for transferring data' },
    wget: { version: '1.21.2', size: '350 kB', desc: 'non-interactive network downloader' },
    nano: { version: '6.2', size: '280 kB', desc: 'small, friendly text editor' },
    python3: { version: '3.10.6', size: '5.9 MB', desc: 'interactive high-level object-oriented language' },
    ffmpeg: { version: '4.4.2', size: '1.6 MB', desc: 'tools for transcoding audio and video' }
};

function lxHuman(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + 'M';
    if (bytes >= 1024) return Math.round(bytes / 1024) + 'K';
    return bytes + 'B';
}

// =====================================================================
// A small but honest git
// =====================================================================

/** Every tracked file in the working tree, keyed by path relative to the repo root. */
function lxGitScan(sh) {
    const rootNode = lxGetNode(sh, sh.git.root);
    const files = {};
    if (rootNode && rootNode.type === 'dir') {
        lxWalk(rootNode, '', function (path, child) {
            const rel = path.replace(/^\//, '');
            if (rel === '.git' || rel.indexOf('.git/') === 0) return;
            if (child.type === 'file') files[rel] = child.content;
        });
    }
    return files;
}

function lxGitHash() {
    let hash = '';
    while (hash.length < 7) hash += Math.random().toString(16).slice(2);
    return hash.slice(0, 7);
}

function lxGitState(sh) {
    const files = lxGitScan(sh);
    const head = sh.git.snapshot;
    const staged = sh.git.staged;

    const stagedList = [];
    const modified = [];
    const untracked = [];

    Object.keys(staged).forEach(path => {
        stagedList.push({ path: path, isNew: head[path] === undefined });
    });

    Object.keys(files).sort().forEach(path => {
        const inHead = head[path] !== undefined;
        const inStage = staged[path] !== undefined;
        if (inStage && staged[path] === files[path]) return;
        if (!inHead && !inStage) { untracked.push(path); return; }
        if (inHead && files[path] !== head[path]) modified.push(path);
        else if (inStage && staged[path] !== files[path]) modified.push(path);
    });

    return { files: files, staged: stagedList, modified: modified, untracked: untracked };
}

function lxGitDiffText(oldText, newText, path) {
    const oldLines = (oldText || '').replace(/\n$/, '').split('\n');
    const newLines = (newText || '').replace(/\n$/, '').split('\n');
    let out = 'diff --git a/' + path + ' b/' + path + '\n--- a/' + path + '\n+++ b/' + path + '\n';
    oldLines.forEach(line => { if (newLines.indexOf(line) === -1) out += '-' + line + '\n'; });
    newLines.forEach(line => { if (oldLines.indexOf(line) === -1) out += '+' + line + '\n'; });
    return out;
}

function lxGit(args, sh) {
    const sub = args[0];
    if (!sub) {
        return { out: 'usage: git <command>\n\nThe ones that matter today:\n  init add status commit log branch checkout diff remote push\n' };
    }

    if (sub === 'init') {
        const rootNode = lxGetNode(sh, sh.cwd);
        if (sh.git && sh.git.root === sh.cwd) {
            return { out: 'Reinitialized existing Git repository in ' + sh.cwd + '/.git/\n' };
        }
        rootNode.children['.git'] = lxDir({ HEAD: lxFile('ref: refs/heads/main\n') });
        sh.git = {
            root: sh.cwd,
            branch: 'main',
            branches: { main: [] },
            staged: {},
            snapshot: {},
            remote: null,
            config: {}
        };
        return { out: 'Initialized empty Git repository in ' + sh.cwd + '/.git/\n' };
    }

    if (!sh.git || sh.cwd.indexOf(sh.git.root) !== 0) {
        return { err: 'fatal: not a git repository (or any of the parent directories): .git\n' };
    }

    const repo = sh.git;
    const commits = repo.branches[repo.branch];

    if (sub === 'config') {
        const key = args[1];
        if (key && args[2] !== undefined) { repo.config[key] = args.slice(2).join(' '); return { out: '' }; }
        return { out: Object.keys(repo.config).map(k => k + '=' + repo.config[k]).join('\n') + '\n' };
    }

    if (sub === 'status') {
        const state = lxGitState(sh);
        let out = 'On branch ' + repo.branch + '\n';
        if (!commits.length) out += '\nNo commits yet\n';

        if (state.staged.length) {
            out += '\nChanges to be committed:\n  (use "git restore --staged <file>..." to unstage)\n';
            state.staged.forEach(s => {
                out += '\t' + (s.isNew ? 'new file:   ' : 'modified:   ') + s.path + '\n';
            });
        }
        if (state.modified.length) {
            out += '\nChanges not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n';
            state.modified.forEach(p => { out += '\tmodified:   ' + p + '\n'; });
        }
        if (state.untracked.length) {
            out += '\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n';
            state.untracked.forEach(p => { out += '\t' + p + '\n'; });
        }
        if (!state.staged.length && !state.modified.length && !state.untracked.length) {
            out += '\nnothing to commit, working tree clean\n';
        } else if (!state.staged.length) {
            out += '\nnothing added to commit but untracked files present (use "git add")\n';
        }
        return { out: out };
    }

    if (sub === 'add') {
        const paths = args.slice(1).filter(a => a[0] !== '-');
        if (!paths.length) return { err: 'Nothing specified, nothing added.\nhint: Maybe you wanted to say "git add ."?\n' };
        const files = lxGitScan(sh);
        let err = '';
        paths.forEach(p => {
            if (p === '.' || p === '-A' || p === '*') {
                Object.keys(files).forEach(f => { repo.staged[f] = files[f]; });
                return;
            }
            const abs = lxResolve(sh, p);
            const rel = abs.slice(repo.root.length).replace(/^\//, '');
            const node = lxGetNode(sh, abs);
            if (node && node.type === 'dir') {
                Object.keys(files).forEach(f => { if (f.indexOf(rel + '/') === 0) repo.staged[f] = files[f]; });
                return;
            }
            if (files[rel] === undefined) {
                err += "fatal: pathspec '" + p + "' did not match any files\n";
                return;
            }
            repo.staged[rel] = files[rel];
        });
        return { out: '', err: err };
    }

    if (sub === 'commit') {
        let message = null;
        for (let i = 1; i < args.length; i++) {
            if (args[i] === '-m' || args[i] === '--message') { message = args[i + 1]; break; }
            if (args[i] === '-am' || args[i] === '-ma') { message = args[i + 1]; break; }
        }
        const stagedPaths = Object.keys(repo.staged);
        if (!stagedPaths.length) {
            const state = lxGitState(sh);
            return {
                err: 'On branch ' + repo.branch + '\n' +
                    (state.untracked.length || state.modified.length
                        ? 'no changes added to commit (use "git add")\n'
                        : 'nothing to commit, working tree clean\n')
            };
        }
        if (!message) {
            return { err: 'Aborting commit due to empty commit message.\nhint: use git commit -m "your message"\n' };
        }

        let insertions = 0;
        stagedPaths.forEach(p => {
            insertions += repo.staged[p].replace(/\n$/, '').split('\n').filter(l => l !== '').length;
        });

        const isRoot = commits.length === 0;
        const commit = {
            hash: lxGitHash(),
            message: message,
            files: stagedPaths.slice(),
            when: new Date().toDateString()
        };
        commits.push(commit);
        stagedPaths.forEach(p => { repo.snapshot[p] = repo.staged[p]; });
        repo.staged = {};

        return {
            out: '[' + repo.branch + (isRoot ? ' (root-commit)' : '') + ' ' + commit.hash + '] ' + message + '\n' +
                ' ' + stagedPaths.length + ' file' + (stagedPaths.length === 1 ? '' : 's') +
                ' changed, ' + insertions + ' insertion' + (insertions === 1 ? '' : 's') + '(+)\n'
        };
    }

    if (sub === 'log') {
        if (!commits.length) {
            return { err: "fatal: your current branch '" + repo.branch + "' does not have any commits yet\n" };
        }
        const oneline = args.indexOf('--oneline') !== -1;
        const newestFirst = commits.slice().reverse();
        if (oneline) {
            return { out: newestFirst.map(c => c.hash + ' ' + c.message).join('\n') + '\n' };
        }
        let out = '';
        newestFirst.forEach((c, i) => {
            out += 'commit ' + c.hash + (i === 0 ? ' (HEAD -> ' + repo.branch + ')' : '') + '\n' +
                'Author: ' + LX_USER + ' <' + LX_USER + '@' + LX_HOST + '>\n' +
                'Date:   ' + c.when + '\n\n    ' + c.message + '\n\n';
        });
        return { out: out };
    }

    if (sub === 'branch') {
        const names = args.slice(1).filter(a => a[0] !== '-');
        if (!names.length) {
            return {
                out: Object.keys(repo.branches).sort()
                    .map(b => (b === repo.branch ? '* ' : '  ') + b).join('\n') + '\n'
            };
        }
        const name = names[0];
        if (repo.branches[name]) return { err: "fatal: a branch named '" + name + "' already exists\n" };
        repo.branches[name] = commits.slice();
        return { out: '' };
    }

    if (sub === 'checkout' || sub === 'switch') {
        const makeNew = args.indexOf('-b') !== -1 || args.indexOf('-c') !== -1;
        const name = args.slice(1).filter(a => a[0] !== '-')[0];
        if (!name) return { err: 'fatal: missing branch name\n' };
        if (makeNew) {
            if (repo.branches[name]) return { err: "fatal: a branch named '" + name + "' already exists\n" };
            repo.branches[name] = commits.slice();
            repo.branch = name;
            return { out: "Switched to a new branch '" + name + "'\n" };
        }
        if (!repo.branches[name]) {
            return { err: "error: pathspec '" + name + "' did not match any file(s) known to git\n" };
        }
        repo.branch = name;
        return { out: "Switched to branch '" + name + "'\n" };
    }

    if (sub === 'diff') {
        const state = lxGitState(sh);
        const staged = args.indexOf('--staged') !== -1 || args.indexOf('--cached') !== -1;
        let out = '';
        if (staged) {
            Object.keys(repo.staged).forEach(p => {
                out += lxGitDiffText(repo.snapshot[p], repo.staged[p], p);
            });
        } else {
            state.modified.forEach(p => {
                const base = repo.staged[p] !== undefined ? repo.staged[p] : repo.snapshot[p];
                out += lxGitDiffText(base, state.files[p], p);
            });
        }
        return { out: out };
    }

    if (sub === 'remote') {
        if (args[1] === 'add') {
            repo.remote = { name: args[2] || 'origin', url: args[3] || '' };
            return { out: '' };
        }
        if (!repo.remote) return { out: '' };
        return {
            out: repo.remote.name + '\t' + repo.remote.url + ' (fetch)\n' +
                repo.remote.name + '\t' + repo.remote.url + ' (push)\n'
        };
    }

    if (sub === 'push') {
        if (!repo.remote) {
            return {
                err: 'fatal: No configured push destination.\n' +
                    'hint: git remote add origin <url>\n'
            };
        }
        // "git push -u origin main" pushes main, not whatever you happen to be standing on
        const named = args.slice(1).filter(a => a[0] !== '-');
        const target = named.length >= 2 ? named[1] : repo.branch;
        if (!repo.branches[target]) {
            return { err: 'error: src refspec ' + target + ' does not match any\n' };
        }
        const objects = Math.max(3, repo.branches[target].length * 3);
        if (!repo.branches[target].length) {
            return { err: 'error: src refspec ' + target + ' does not match any\n' };
        }
        return {
            out: 'Enumerating objects: ' + objects + ', done.\n' +
                'Counting objects: 100% (' + objects + '/' + objects + '), done.\n' +
                'Writing objects: 100% (' + objects + '/' + objects + '), 1.21 KiB, done.\n' +
                'To ' + repo.remote.url + '\n' +
                ' * [new branch]      ' + target + ' -> ' + target + '\n' +
                "branch '" + target + "' set up to track '" + repo.remote.name + '/' + target + "'.\n"
        };
    }

    return { err: "git: '" + sub + "' is not a git command. See 'git --help'.\n" };
}

function lxHeadTail(args, sh, stdin, which) {
    let n = which === 'head' ? 10 : 10;
    const files = [];
    for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-n') { n = parseInt(args[++i], 10) || n; continue; }
        if (/^-\d+$/.test(a)) { n = parseInt(a.slice(1), 10); continue; }
        if (a[0] === '-') continue;
        files.push(a);
    }

    let content = stdin || '';
    if (files.length) {
        const res = lxReadTarget(sh, files[0], which);
        if (res.err) return { err: res.err };
        content = res.content;
    }

    const lines = content.replace(/\n$/, '').split('\n');
    if (content === '') return { out: '' };
    const picked = which === 'head' ? lines.slice(0, n) : lines.slice(Math.max(0, lines.length - n));
    return { out: picked.join('\n') + '\n' };
}

function lxWalk(dirNode, prefix, visit) {
    Object.keys(dirNode.children).sort().forEach(name => {
        const child = dirNode.children[name];
        const path = prefix.replace(/\/$/, '') + '/' + name;
        visit(path, child);
        if (child.type === 'dir') lxWalk(child, path, visit);
    });
}

// --- Mini manual pages (also power the Command Rack tooltips) ---
const LX_MAN_PAGES = {
    pwd: 'PWD - print working directory\n\n  pwd\n\nPrints the full path of the folder you are standing in.\n',
    ls: 'LS - list directory contents\n\n  ls            list files here\n  ls -a         also show hidden files (names starting with .)\n  ls -l         long format: permissions, size, name\n  ls -la <dir>  combine flags on any folder\n',
    cd: 'CD - change directory\n\n  cd <folder>   go into a folder\n  cd ..         go up one level\n  cd ~          go home\n  cd /          go to the root of everything\n',
    mkdir: 'MKDIR - make directories\n\n  mkdir <name>        create one folder\n  mkdir -p a/b/c      create a whole chain of folders at once\n',
    touch: 'TOUCH - create an empty file\n\n  touch <file>   makes the file if it does not exist\n',
    rm: 'RM - remove files or folders\n\n  rm <file>       delete a file\n  rm -r <folder>  delete a folder and everything inside\n\nThere is no undo. Look before you delete.\n',
    cp: 'CP - copy\n\n  cp <src> <dest>       copy a file\n  cp -r <dir> <dest>    copy a whole folder\n',
    mv: 'MV - move or rename\n\n  mv <old> <new>        rename\n  mv <file> <folder>/   move into a folder\n',
    cat: 'CAT - print a file\n\n  cat <file>            show the whole file\n  cat a.txt b.txt       show several files back to back\n',
    echo: 'ECHO - print text\n\n  echo hello            print hello\n  echo hi > file.txt    write hi INTO a file (overwrites)\n  echo bye >> file.txt  append a line to the end\n',
    head: 'HEAD - first lines of a file\n\n  head <file>         first 10 lines\n  head -n 3 <file>    first 3 lines\n',
    tail: 'TAIL - last lines of a file\n\n  tail <file>         last 10 lines\n  tail -n 2 <file>    last 2 lines\n',
    grep: 'GREP - search inside files\n\n  grep ERROR log.txt      lines containing ERROR\n  grep -i error log.txt   ignore upper/lower case\n  grep -n ERROR log.txt   show line numbers\n  grep -c ERROR log.txt   count matching lines\n  grep -r turtle .        search every file below here\n',
    find: 'FIND - search for files by name\n\n  find . -name "*.txt"    every .txt file below here\n  find . -type d          only folders\n  find . -type f          only files\n',
    wc: 'WC - word count\n\n  wc -l <file>   count lines\n  wc -w <file>   count words\n  wc -c <file>   count characters\n',
    chmod: 'CHMOD - change permissions\n\n  chmod +x script.sh    make it runnable\n  chmod 755 script.sh    rwx for you, r-x for everyone else\n\nRead=4, Write=2, Execute=1. Add them up per person:\nowner, group, others. 7 = 4+2+1 = rwx.\n',
    man: 'MAN - the manual\n\n  man <command>   read the manual for a command\n\nEvery Linux user forgets flags. The manual is not cheating.\n',
    sort: 'SORT - sort lines alphabetically\n\n  sort <file>\n  sort -r <file>   reverse\n',
    uniq: 'UNIQ - collapse repeated neighbouring lines\n\n  sort file | uniq\n',
    tree: 'TREE - draw the folder structure\n\n  tree\n  tree <folder>\n',
    history: 'HISTORY - the commands you have run\n\n  history\n',
    whoami: 'WHOAMI - print the current user name\n\n  whoami\n',
    clear: 'CLEAR - wipe the screen\n\n  clear   (or press Ctrl+L)\n',

    // --- intermediate ---
    sudo: 'SUDO - run one command as the superuser\n\n' +
        '  sudo apt install htop     run just this command as root\n' +
        '  sudo whoami               prints: root\n\n' +
        'sudo is a prefix, not a command of its own. It exists so that dangerous\n' +
        'things require a deliberate extra word. Never type it out of habit.\n',
    apt: 'APT - the package manager (Debian/Ubuntu)\n\n' +
        '  sudo apt update           refresh the list of available packages\n' +
        '  apt search <word>         find a package\n' +
        '  sudo apt install <pkg>    install it\n' +
        '  sudo apt remove <pkg>     remove it\n' +
        '  apt list --installed      what is on this machine\n\n' +
        'update refreshes the CATALOG. upgrade installs newer versions. They differ.\n\n' +
        'On Red Hat / CentOS / Fedora, the same jobs are done by yum (or dnf):\n' +
        '  sudo yum update | yum search <word> | sudo yum install <pkg>\n' +
        '  sudo yum remove <pkg> | yum list installed\n',
    conda: 'CONDA - environments for Python projects\n\n' +
        '  conda env list                    show every environment\n' +
        '  conda create -n <name> python=3.11  build a new one\n' +
        '  conda activate <name>             step into it (the prompt changes)\n' +
        '  conda install <pkg>               install into the ACTIVE env\n' +
        '  conda list                        what is in the active env\n' +
        '  conda deactivate                  step back out\n\n' +
        'An environment keeps one project\'s packages from breaking another\'s.\n',
    git: 'GIT - version control\n\n' +
        '  git init                  start tracking this folder\n' +
        '  git status                the single most useful git command\n' +
        '  git add <file> | .        stage changes for the next commit\n' +
        '  git commit -m "msg"       save the staged snapshot\n' +
        '  git log --oneline         history, newest first\n' +
        '  git diff                  what changed since the last save\n' +
        '  git branch / git checkout -b <name>   parallel lines of work\n' +
        '  git remote add origin <url> ; git push -u origin main\n\n' +
        'Working tree -> staging area -> commit. Three places, always.\n',
    which: 'WHICH - where does a command live?\n\n  which python3   ->  /usr/bin/python3\n\n' +
        'It searches $PATH. No output means the shell cannot find it.\n',
    export: 'EXPORT - set an environment variable\n\n' +
        '  export EDITOR=nano      set it\n  echo $EDITOR            read it\n  env                     list everything\n\n' +
        'Variables set this way vanish when the shell closes.\n',
    env: 'ENV - print every environment variable\n\n  env\n  env | grep PATH\n',
    ps: 'PS - what is running\n\n  ps        your processes\n  ps aux    everything, with CPU use\n',
    kill: 'KILL - stop a process by its PID\n\n  kill 1337       ask it politely to stop\n  kill -9 1337    do not ask\n\nFind the PID with ps first.\n',
    df: 'DF - disk free\n\n  df -h    sizes a human can read (G, M, K)\n',
    du: 'DU - disk usage of files and folders\n\n  du -sh <folder>   one summary line, human readable\n  du -h             every subfolder\n',
    tar: 'TAR - bundle folders into one archive\n\n' +
        '  tar -czf backup.tar.gz <folder>   create, gzip, file\n' +
        '  tar -tzf backup.tar.gz            list what is inside\n' +
        '  tar -xzf backup.tar.gz            extract it\n\n' +
        'c=create x=extract t=list z=gzip f=filename. The f always comes last.\n',
    cowsay: 'COWSAY - a cow says your words\n\n  cowsay hello\n\nProof that you installed something and it worked.\n',
    htop: 'HTOP - a friendlier process viewer\n\n  htop\n\nInstall it with: sudo apt install htop\n',
    neofetch: 'NEOFETCH - system info with an ASCII logo\n\n  neofetch\n',
    printenv: 'PRINTENV - print one or all environment variables\n\n  printenv HOME\n',
    unset: 'UNSET - remove an environment variable\n\n  unset EDITOR\n',
    ping: 'PING - check whether a host answers\n\n' +
        '  ping example.com          send packets until stopped (Ctrl+C)\n' +
        '  ping -c 4 example.com     stop after 4 replies\n\n' +
        '"Name or service not known" = DNS could not find the address.\n' +
        '"0% packet loss" = the machine is alive and answering.\n',
    curl: 'CURL - fetch a URL and print the response\n\n' +
        '  curl <url>              print the response body to the screen\n' +
        '  curl -o file.txt <url>  save the response to a file instead\n\n' +
        'Not installed by default: sudo apt install curl\n',
    wget: 'WGET - download a URL straight to a file\n\n' +
        '  wget <url>   saves it in the current folder, named after the URL\n\n' +
        'curl prints to the screen by default; wget saves to disk by default.\n' +
        'Not installed by default: sudo apt install wget\n',
    ip: 'IP - show or manage network interfaces\n\n' +
        '  ip a     every interface and the address(es) bound to it\n\n' +
        'lo is the loopback (talks only to itself). eth0 talks to the outside.\n',
    ifconfig: 'IFCONFIG - the older way to show network interfaces\n\n  ifconfig\n\n' +
        'Still works, but ip is the modern replacement.\n',
    hostname: 'HOSTNAME - this machine\'s name and address\n\n' +
        '  hostname       just the name\n  hostname -I    its IP address(es)\n'
};

// --- Pipeline execution ---
function lxExecute(sh, line) {
    const entry = { raw: line, segments: [], out: '', err: '', cwdBefore: sh.cwd };
    const trimmed = line.trim();
    if (!trimmed) return entry;

    sh.history.push(trimmed);

    const parsed = lxParsePipeline(lxTokenize(trimmed));
    if (parsed.error) {
        entry.err = parsed.error + '\n';
        return entry;
    }

    let stdin = '';
    let out = '';
    let err = '';
    let preamble = '';

    for (let i = 0; i < parsed.segments.length; i++) {
        const seg = parsed.segments[i];

        // $VAR expansion happens first, exactly like a real shell
        seg.args = seg.args.map(a => lxExpand(a, sh));
        if (seg.redirect) seg.redirect.target = lxExpand(seg.redirect.target, sh);

        // sudo is a prefix, not a command: it runs whatever follows as root
        let asRoot = false;
        while (seg.name === 'sudo') {
            asRoot = true;
            lxNoteCommandUse('sudo');
            if (!sh.sudoLectured) {
                sh.sudoLectured = true;
                preamble += LX_SUDO_LECTURE;
            }
            seg.name = seg.args.shift();
        }
        if (asRoot && !seg.name) {
            err += 'usage: sudo <command>\n';
            break;
        }

        entry.segments.push({ name: seg.name, args: seg.args.slice(), redirect: seg.redirect, sudo: asRoot });

        const fn = LX_COMMANDS[seg.name];
        if (!fn) {
            err += 'bash: ' + seg.name + ': command not found\n';
            const guess = lxSuggest(seg.name);
            if (guess) err += 'Did you mean: ' + guess + ' ?\n';
            out = '';
            break;
        }

        sh.asRoot = asRoot;
        const result = fn(seg.args, sh, stdin) || {};
        sh.asRoot = false;
        if (result.err) err += result.err;
        out = result.out || '';

        if (!result.err) lxNoteCommandUse(seg.name);

        if (seg.redirect) {
            const abs = lxResolve(sh, seg.redirect.target);
            const parent = lxParentNode(sh, abs);
            if (!parent || parent.type !== 'dir') {
                err += 'bash: ' + seg.redirect.target + ': No such file or directory\n';
            } else {
                const existing = parent.children[lxBase(abs)];
                if (seg.redirect.mode === '>>' && existing && existing.type === 'file') {
                    existing.content += out;
                } else {
                    parent.children[lxBase(abs)] = lxFile(out, existing && existing.mode);
                }
            }
            out = '';
        }
        stdin = out;
    }

    entry.out = preamble + out;
    entry.err = err;
    entry.cwdAfter = sh.cwd;
    return entry;
}

/** The real thing prints this the first time you ever reach for it. */
const LX_SUDO_LECTURE =
    'We trust you have received the usual lecture from the local System Administrator.\n' +
    'It usually boils down to these three things:\n\n' +
    '    #1) Respect the privacy of others.\n' +
    '    #2) Think before you type.\n' +
    '    #3) With great power comes great responsibility.\n\n';

/** $NAME and ${NAME}, plus the two the shell keeps updated for you. */
function lxExpand(token, sh) {
    if (token.indexOf('$') === -1) return token;
    return token.replace(/\$\{(\w+)\}|\$(\w+)/g, function (match, braced, bare) {
        const name = braced || bare;
        if (name === 'PWD') return sh.cwd;
        if (name === 'CONDA_DEFAULT_ENV') return sh.conda ? sh.conda.active : '';
        return sh.env && sh.env[name] !== undefined ? sh.env[name] : '';
    });
}

function lxSuggest(name) {
    if (!name) return null;
    const known = Object.keys(LX_COMMANDS);
    let best = null;
    let bestScore = 99;
    known.forEach(k => {
        const d = lxDistance(name, k);
        if (d < bestScore) { bestScore = d; best = k; }
    });
    return bestScore <= 2 ? best : null;
}

function lxDistance(a, b) {
    const dp = [];
    for (let i = 0; i <= a.length; i++) dp[i] = [i];
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
    }
    return dp[a.length][b.length];
}

// =====================================================================
// 3. CURRICULUM
// =====================================================================

/**
 * Every validator receives a session helper `S` with:
 *   S.cwd                current directory
 *   S.ran(name, fn)      was a command run (optionally matching its args)?
 *   S.rawMatch(regex)    did any typed line match this pattern?
 *   S.node(path)         node at path (relative paths resolve from home)
 *   S.isFile / S.isDir / S.read(path)
 *   S.visited(path)      did the user ever stand in this folder?
 *   S.sawOutput(regex)   did any command print something matching?
 */

const LINUX_LEVELS = [
    // ---------- CHAPTER 1: NAVIGATION ----------
    {
        id: 'lx_pwd',
        chapter: 'nav',
        title: 'Mission 1: Where Am I?',
        difficulty: 'Beginner',
        reward: 15,
        conceptExplain:
            'A terminal always has you <strong>standing inside one folder</strong>. Linux calls it the ' +
            '<em>working directory</em>. The command <code>pwd</code> means <strong>p</strong>rint ' +
            '<strong>w</strong>orking <strong>d</strong>irectory - it answers "where am I?".<br><br>' +
            'Your home folder is <code>/home/champ</code>. The <code>/</code> at the very start is the ' +
            'root of the whole computer, and every <code>/</code> after it separates one folder from the next.<br><br>' +
            'Bonus: <code>whoami</code> tells you who the computer thinks you are.',
        showCode: 'pwd',
        showOutput: '/home/champ',
        goalText: 'Ask the terminal where you are with <code>pwd</code>, then ask who you are with <code>whoami</code>.',
        hint: 'Type <code>pwd</code> and press Enter. Then type <code>whoami</code> and press Enter.',
        validate: S => ({
            checks: [
                { label: 'Ran pwd', passed: S.ran('pwd') },
                { label: 'Ran whoami', passed: S.ran('whoami') }
            ]
        })
    },
    {
        id: 'lx_ls',
        chapter: 'nav',
        title: 'Mission 2: Look Around',
        difficulty: 'Beginner',
        reward: 15,
        conceptExplain:
            '<code>ls</code> means <strong>list</strong>. It shows what is inside the folder you are standing in.<br><br>' +
            'Commands can take <strong>flags</strong> - little switches that start with a dash:<br>' +
            '<code>ls -a</code> also shows <em>hidden</em> files (their names start with a dot).<br>' +
            '<code>ls -l</code> shows the <em>long</em> view: permissions, size and name.<br>' +
            'Flags stack up: <code>ls -la</code> does both at once.',
        showCode: 'ls\nls -a',
        showOutput: 'logs  notes.txt  pets  projects  scripts\n.  ..  .secret-plan.txt  logs  notes.txt  pets ...',
        goalText:
            'List your home folder with <code>ls</code>. Then run it again with the <code>-a</code> flag to reveal ' +
            'the hidden file, and once more with <code>-l</code> to see the long details.',
        hint: 'Three commands: <code>ls</code>, then <code>ls -a</code>, then <code>ls -l</code>.',
        validate: S => ({
            checks: [
                { label: 'Ran plain ls', passed: S.ran('ls', a => a.length === 0) },
                { label: 'Used the -a flag to reveal hidden files', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('a') > 0)) },
                { label: 'Used the -l flag for the long view', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0)) }
            ]
        })
    },
    {
        id: 'lx_cd',
        chapter: 'nav',
        title: 'Mission 3: Move Around',
        difficulty: 'Beginner',
        reward: 20,
        conceptExplain:
            '<code>cd</code> means <strong>change directory</strong> - it walks you into a folder.<br><br>' +
            '<code>cd projects</code> steps <em>into</em> projects.<br>' +
            '<code>cd ..</code> steps back <em>up</em> one level (two dots = "my parent").<br>' +
            '<code>cd ~</code> teleports you home from anywhere.<br><br>' +
            'You can chain steps in one go: <code>cd projects/turtle</code>.',
        showCode: 'cd projects\npwd\ncd ..',
        showOutput: '/home/champ/projects',
        goalText:
            'Walk into <code>projects</code>, look inside with <code>ls</code>, then walk back home with ' +
            '<code>cd ..</code> and prove you made it with <code>pwd</code>.',
        hint: 'In order: <code>cd projects</code>, <code>ls</code>, <code>cd ..</code>, <code>pwd</code>.',
        validate: S => ({
            checks: [
                { label: 'Stepped into /home/champ/projects', passed: S.visited('/home/champ/projects') },
                { label: 'Listed what was in there', passed: S.ran('ls') },
                { label: 'Came back home (you are in /home/champ now)', passed: S.cwd === LX_HOME && S.visited('/home/champ/projects') },
                { label: 'Confirmed with pwd', passed: S.ran('pwd') }
            ]
        })
    },
    {
        id: 'lx_mini_nav',
        chapter: 'nav',
        title: 'Recall Drill 1: Navigation',
        difficulty: 'Beginner',
        reward: 25,
        recall: true,
        conceptExplain:
            '<strong>Recall drill!</strong> No new command this time - this one is pure memory. ' +
            'The commands you have met so far: <code>pwd</code>, <code>ls</code> (with <code>-a</code> and ' +
            '<code>-l</code>), <code>cd</code>.<br><br>' +
            'Repetition is what turns "I read it" into "I know it". Try to do this one without the hint to ' +
            'keep your streak alive.',
        showCode: '(you already know everything you need)',
        showOutput: 'Think first, type second.',
        goalText:
            'Travel down to <code>projects/turtle</code> in one <code>cd</code>, list its contents with the long ' +
            'flag, and print your location to prove you arrived.',
        hint: 'Type <code>cd projects/turtle</code>, then <code>ls -l</code>, then <code>pwd</code>.',
        validate: S => ({
            checks: [
                { label: 'You are standing in /home/champ/projects/turtle', passed: S.cwd === '/home/champ/projects/turtle' },
                { label: 'Got there in a single cd command', passed: S.rawMatch(/^cd\s+(\.\/)?projects\/turtle\/?$/m) || S.rawMatch(/^cd\s+~?\/?home\/champ\/projects\/turtle\/?$/m) },
                { label: 'Listed it with ls -l', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0)) },
                { label: 'Printed your location with pwd', passed: S.ran('pwd') }
            ]
        })
    },

    // ---------- CHAPTER 2: FILES ----------
    {
        id: 'lx_mkdir',
        chapter: 'files',
        title: 'Mission 4: Build a Folder',
        difficulty: 'Beginner',
        reward: 20,
        conceptExplain:
            '<code>mkdir</code> means <strong>make directory</strong>.<br><br>' +
            '<code>mkdir lab</code> creates one folder called lab.<br>' +
            '<code>mkdir -p lab/day1/notes</code> creates the whole chain in one shot - the ' +
            '<code>-p</code> flag means "create the parents too, and do not complain if they already exist".',
        showCode: 'mkdir lab\nmkdir -p lab/day1/notes\nls lab',
        showOutput: 'day1',
        goalText:
            'Create a folder called <code>lab</code> in your home folder, then use <code>-p</code> to create ' +
            '<code>lab/day1/notes</code> in one command. Check your work with <code>ls</code>.',
        hint: 'Type <code>mkdir lab</code>, then <code>mkdir -p lab/day1/notes</code>, then <code>ls lab</code>.',
        validate: S => ({
            checks: [
                { label: 'Folder lab exists', passed: S.isDir('lab') },
                { label: 'Folder lab/day1/notes exists', passed: S.isDir('lab/day1/notes') },
                { label: 'Used mkdir -p for the chain', passed: S.ran('mkdir', a => a.some(x => x[0] === '-' && x.indexOf('p') > 0)) },
                { label: 'Checked your work with ls', passed: S.ran('ls') }
            ]
        })
    },
    {
        id: 'lx_touch',
        chapter: 'files',
        title: 'Mission 5: Create Files',
        difficulty: 'Beginner',
        reward: 20,
        conceptExplain:
            '<code>touch</code> creates an empty file (and on a real machine it also updates the ' +
            '"last changed" time on files that already exist).<br><br>' +
            '<code>touch todo.txt</code> makes one file.<br>' +
            '<code>touch a.txt b.txt c.txt</code> makes three at once - most commands happily take a whole list.',
        showCode: 'touch todo.txt\nls',
        showOutput: 'logs  notes.txt  pets  projects  scripts  todo.txt',
        seed: home => { home.children.lab = lxDir({ day1: lxDir({}) }); },
        goalText:
            'Inside <code>lab/day1</code>, create two files in a single command: <code>hello.txt</code> and ' +
            '<code>todo.txt</code>. Then list the folder to see them.',
        hint: 'One command does it: <code>touch lab/day1/hello.txt lab/day1/todo.txt</code> - then <code>ls lab/day1</code>.',
        validate: S => ({
            checks: [
                { label: 'File lab/day1/hello.txt exists', passed: S.isFile('lab/day1/hello.txt') },
                { label: 'File lab/day1/todo.txt exists', passed: S.isFile('lab/day1/todo.txt') },
                { label: 'Made both in one touch command', passed: S.ran('touch', a => a.filter(x => x[0] !== '-').length >= 2) },
                { label: 'Listed the folder afterwards', passed: S.ran('ls') }
            ]
        })
    },
    {
        id: 'lx_cpmv',
        chapter: 'files',
        title: 'Mission 6: Copy and Rename',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            '<code>cp</code> = <strong>copy</strong>, <code>mv</code> = <strong>move</strong>. Both take a ' +
            '<em>source</em> first and a <em>destination</em> second.<br><br>' +
            '<code>cp notes.txt backup.txt</code> - now there are two files.<br>' +
            '<code>cp -r pets pets-backup</code> - copy a whole folder (the <code>-r</code> means recursive).<br>' +
            '<code>mv todo.txt tasks.txt</code> - renaming <em>is</em> moving in Linux.<br>' +
            '<code>mv tasks.txt lab/</code> - move a file into a folder.',
        showCode: 'cp notes.txt backup.txt\nmv backup.txt lab/',
        showOutput: '(quiet success - Linux only speaks up when something goes wrong)',
        seed: home => {
            home.children.lab = lxDir({ day1: lxDir({ 'hello.txt': lxFile('hi\n'), 'todo.txt': lxFile('feed the turtle\n') }) });
        },
        goalText:
            'Copy <code>notes.txt</code> to <code>notes-backup.txt</code>. Then rename ' +
            '<code>lab/day1/todo.txt</code> to <code>lab/day1/tasks.txt</code>. Finally copy the whole ' +
            '<code>pets</code> folder to <code>pets-backup</code>.',
        hint: '<code>cp notes.txt notes-backup.txt</code>, then <code>mv lab/day1/todo.txt lab/day1/tasks.txt</code>, then <code>cp -r pets pets-backup</code>.',
        validate: S => ({
            checks: [
                { label: 'notes-backup.txt exists (original still there)', passed: S.isFile('notes-backup.txt') && S.isFile('notes.txt') },
                { label: 'lab/day1/tasks.txt exists', passed: S.isFile('lab/day1/tasks.txt') },
                { label: 'Old name lab/day1/todo.txt is gone (moved, not copied)', passed: !S.node('lab/day1/todo.txt') },
                { label: 'Folder pets-backup exists with the facts file inside', passed: S.isDir('pets-backup') && S.isFile('pets-backup/turtle-facts.txt') }
            ]
        })
    },
    {
        id: 'lx_rm',
        chapter: 'files',
        title: 'Mission 7: Clean Up (Carefully)',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            '<code>rm</code> = <strong>remove</strong>. There is <strong>no recycle bin</strong> in the ' +
            'terminal - deleted is deleted.<br><br>' +
            '<code>rm junk.txt</code> deletes a file.<br>' +
            '<code>rm -r junk/</code> deletes a folder and everything inside it.<br><br>' +
            'Pro habit: run <code>ls</code> first to see exactly what you are about to delete. Every ' +
            'experienced Linux user has a story about the time they did not.',
        showCode: 'ls trash\nrm trash/old.txt\nrm -r trash',
        showOutput: 'old.txt',
        seed: home => {
            home.children.trash = lxDir({ 'old.txt': lxFile('nothing useful\n'), cache: lxDir({ 'tmp.dat': lxFile('junk\n') }) });
            home.children['duplicate.txt'] = lxFile('delete me\n');
        },
        goalText:
            'Look inside <code>trash</code> with <code>ls</code> first. Then delete the file ' +
            '<code>duplicate.txt</code>, and delete the whole <code>trash</code> folder with the recursive flag. ' +
            'Leave everything else untouched.',
        hint: '<code>ls trash</code>, then <code>rm duplicate.txt</code>, then <code>rm -r trash</code>.',
        validate: S => ({
            checks: [
                { label: 'Looked before you leapt (ran ls)', passed: S.ran('ls') },
                { label: 'duplicate.txt is gone', passed: !S.node('duplicate.txt') },
                { label: 'The trash folder is gone', passed: !S.node('trash') },
                { label: 'Used rm -r for the folder', passed: S.ran('rm', a => a.some(x => x[0] === '-' && x.toLowerCase().indexOf('r') > 0)) },
                { label: 'notes.txt and projects survived', passed: S.isFile('notes.txt') && S.isDir('projects') }
            ]
        })
    },
    {
        id: 'lx_mini_files',
        chapter: 'files',
        title: 'Recall Drill 2: File Workshop',
        difficulty: 'Intermediate',
        reward: 30,
        recall: true,
        conceptExplain:
            '<strong>Recall drill!</strong> Everything you need is already in your head: ' +
            '<code>mkdir -p</code>, <code>touch</code>, <code>cp</code>, <code>mv</code>, <code>rm -r</code>, ' +
            '<code>ls</code>, <code>cd</code>.<br><br>' +
            'Real Linux work is exactly this: a handful of small commands chained by a plan. ' +
            'Say the plan out loud before you type.',
        showCode: '(recall only - no new commands)',
        showOutput: 'You have done every step of this before.',
        goalText:
            'Build a photo archive: create <code>photos/2026</code> in one command, create ' +
            '<code>photos/2026/turtle.jpg</code>, copy <code>pets/turtle-facts.txt</code> into ' +
            '<code>photos/2026/</code>, then rename that copy to <code>photos/2026/caption.txt</code>.',
        hint: '<code>mkdir -p photos/2026</code> &rarr; <code>touch photos/2026/turtle.jpg</code> &rarr; <code>cp pets/turtle-facts.txt photos/2026/</code> &rarr; <code>mv photos/2026/turtle-facts.txt photos/2026/caption.txt</code>',
        validate: S => ({
            checks: [
                { label: 'photos/2026 exists', passed: S.isDir('photos/2026') },
                { label: 'photos/2026/turtle.jpg exists', passed: S.isFile('photos/2026/turtle.jpg') },
                { label: 'photos/2026/caption.txt exists', passed: S.isFile('photos/2026/caption.txt') },
                { label: 'The caption really is the turtle facts', passed: (S.read('photos/2026/caption.txt') || '').indexOf('100 years') !== -1 },
                { label: 'The original pets/turtle-facts.txt is still safe', passed: S.isFile('pets/turtle-facts.txt') }
            ]
        })
    },

    // ---------- CHAPTER 3: TEXT ----------
    {
        id: 'lx_echo',
        chapter: 'text',
        title: 'Mission 8: Write Into a File',
        difficulty: 'Intermediate',
        reward: 20,
        conceptExplain:
            '<code>echo</code> simply prints whatever you give it. The magic is the ' +
            '<strong>redirect arrow</strong> <code>&gt;</code>, which grabs the output and pours it into a ' +
            'file instead of the screen.<br><br>' +
            '<code>echo Hello</code> - prints Hello.<br>' +
            '<code>echo Hello &gt; hi.txt</code> - writes Hello into hi.txt.<br><br>' +
            '<strong>Careful:</strong> <code>&gt;</code> replaces the whole file. Use quotes when your text ' +
            'has spaces or punctuation: <code>echo "Hi there!" &gt; hi.txt</code>.',
        showCode: 'echo "I am learning Linux" > about.txt',
        showOutput: '(nothing on screen - the text went into the file)',
        goalText:
            'Create <code>about-me.txt</code> containing exactly one line that includes the word ' +
            '<code>Linux</code>, using <code>echo</code> and <code>&gt;</code>.',
        hint: 'Try <code>echo "I am learning Linux" &gt; about-me.txt</code> (quotes keep the spaces together).',
        validate: S => ({
            checks: [
                { label: 'about-me.txt exists', passed: S.isFile('about-me.txt') },
                { label: 'It mentions Linux', passed: (S.read('about-me.txt') || '').toLowerCase().indexOf('linux') !== -1 },
                { label: 'You used echo with the > redirect', passed: S.ran('echo', (a, seg) => !!seg.redirect) }
            ]
        })
    },
    {
        id: 'lx_cat',
        chapter: 'text',
        title: 'Mission 9: Read a File',
        difficulty: 'Beginner',
        reward: 20,
        conceptExplain:
            '<code>cat</code> prints a file to the screen. (The name is short for ' +
            '<em>concatenate</em>, because it can print several files in a row: ' +
            '<code>cat a.txt b.txt</code>.)<br><br>' +
            'It is the fastest way to peek at a small file. For big files you will soon use ' +
            '<code>head</code> and <code>tail</code> instead - printing 10,000 lines is not fun.',
        showCode: 'cat notes.txt',
        showOutput: 'The terminal is just a conversation.\nYou talk, the computer answers.',
        goalText:
            'Read <code>notes.txt</code> with <code>cat</code>, then read two files at once: ' +
            '<code>notes.txt</code> and <code>pets/turtle-facts.txt</code>.',
        hint: '<code>cat notes.txt</code>, then <code>cat notes.txt pets/turtle-facts.txt</code>.',
        validate: S => ({
            checks: [
                { label: 'Ran cat on notes.txt', passed: S.ran('cat', a => a.indexOf('notes.txt') !== -1) },
                { label: 'Printed two files in one command', passed: S.ran('cat', a => a.filter(x => x[0] !== '-').length >= 2) },
                { label: 'The turtle facts appeared on screen', passed: S.sawOutput(/100 years/) }
            ]
        })
    },
    {
        id: 'lx_append',
        chapter: 'text',
        title: 'Mission 10: Append, Do Not Destroy',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            'One arrow overwrites. <strong>Two arrows add to the end.</strong><br><br>' +
            '<code>echo "line one" &gt; diary.txt</code> - file now has 1 line.<br>' +
            '<code>echo "line two" &gt;&gt; diary.txt</code> - file now has 2 lines.<br>' +
            '<code>echo "oops" &gt; diary.txt</code> - file has 1 line again. The other two are gone forever.<br><br>' +
            'This one-character difference has ruined many afternoons. Remember it.',
        showCode: 'echo "Day 1" > diary.txt\necho "Day 2" >> diary.txt\ncat diary.txt',
        showOutput: 'Day 1\nDay 2',
        goalText:
            'Create <code>diary.txt</code> with a first line using <code>&gt;</code>, then add two more lines ' +
            'using <code>&gt;&gt;</code>, then <code>cat</code> it to prove all three lines survived.',
        hint: '<code>echo "Day 1" &gt; diary.txt</code>, then <code>echo "Day 2" &gt;&gt; diary.txt</code>, then <code>echo "Day 3" &gt;&gt; diary.txt</code>, then <code>cat diary.txt</code>.',
        validate: S => {
            const content = S.read('diary.txt') || '';
            const lines = content.replace(/\n$/, '').split('\n').filter(l => l !== '');
            return {
                checks: [
                    { label: 'diary.txt exists', passed: S.isFile('diary.txt') },
                    { label: 'It has 3 or more lines', passed: lines.length >= 3 },
                    { label: 'Used the append arrow >> at least twice', passed: (S.rawLines().join('\n').match(/>>/g) || []).length >= 2 },
                    { label: 'Read it back with cat', passed: S.ran('cat', a => a.indexOf('diary.txt') !== -1) }
                ]
            };
        }
    },
    {
        id: 'lx_headtail',
        chapter: 'text',
        title: 'Mission 11: Peek at Big Files',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            'Log files can be enormous. <code>head</code> shows the beginning, <code>tail</code> shows the end.<br><br>' +
            '<code>head logs/app.log</code> - first 10 lines.<br>' +
            '<code>head -n 3 logs/app.log</code> - first 3 lines.<br>' +
            '<code>tail -n 2 logs/app.log</code> - last 2 lines.<br><br>' +
            'When something just broke, <code>tail</code> is usually the first command a real engineer types.',
        showCode: 'head -n 3 logs/app.log\ntail -n 2 logs/app.log',
        showOutput: '2026-08-01 10:02 INFO  boot sequence started\n...\n2026-08-01 10:12 INFO  shutdown clean',
        goalText:
            'Show the first <strong>3</strong> lines of <code>logs/app.log</code>, then the last ' +
            '<strong>2</strong> lines.',
        hint: '<code>head -n 3 logs/app.log</code> and then <code>tail -n 2 logs/app.log</code>.',
        validate: S => ({
            checks: [
                { label: 'Ran head with -n 3 on the log', passed: S.ran('head', a => a.indexOf('3') !== -1 && a.join(' ').indexOf('app.log') !== -1) },
                { label: 'Ran tail with -n 2 on the log', passed: S.ran('tail', a => a.indexOf('2') !== -1 && a.join(' ').indexOf('app.log') !== -1) },
                { label: 'You saw the boot line', passed: S.sawOutput(/boot sequence started/) },
                { label: 'You saw the shutdown line', passed: S.sawOutput(/shutdown clean/) }
            ]
        })
    },
    {
        id: 'lx_mini_text',
        chapter: 'text',
        title: 'Recall Drill 3: The Report',
        difficulty: 'Intermediate',
        reward: 30,
        recall: true,
        conceptExplain:
            '<strong>Recall drill!</strong> Mix folders and text: <code>mkdir</code>, <code>echo &gt;</code>, ' +
            '<code>echo &gt;&gt;</code>, <code>cat</code>, <code>tail</code>.<br><br>' +
            'Notice how you are starting to <em>plan in commands</em> instead of looking each one up. ' +
            'That is exactly what fluency feels like.',
        showCode: '(recall only - you know all of these)',
        showOutput: 'Plan the steps, then type them.',
        goalText:
            'Create a folder <code>reports</code>. Inside it build <code>reports/day1.md</code> with a first ' +
            'line <code># Day 1</code> and at least two more appended lines. Then print the last line of your ' +
            'report with <code>tail</code>.',
        hint: '<code>mkdir reports</code> &rarr; <code>echo "# Day 1" &gt; reports/day1.md</code> &rarr; <code>echo "I learned cd" &gt;&gt; reports/day1.md</code> &rarr; <code>echo "I learned grep next" &gt;&gt; reports/day1.md</code> &rarr; <code>tail -n 1 reports/day1.md</code>',
        validate: S => {
            const content = S.read('reports/day1.md') || '';
            const lines = content.replace(/\n$/, '').split('\n').filter(l => l !== '');
            return {
                checks: [
                    { label: 'Folder reports exists', passed: S.isDir('reports') },
                    { label: 'reports/day1.md exists', passed: S.isFile('reports/day1.md') },
                    { label: 'First line is # Day 1', passed: lines[0] === '# Day 1' },
                    { label: 'It has at least 3 lines total', passed: lines.length >= 3 },
                    { label: 'Used tail to read the end', passed: S.ran('tail', a => a.join(' ').indexOf('day1.md') !== -1) }
                ]
            };
        }
    },

    // ---------- CHAPTER 4: SEARCH ----------
    {
        id: 'lx_grep',
        chapter: 'search',
        title: 'Mission 12: Hunt Inside Files',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            '<code>grep</code> searches <em>inside</em> files and prints only the matching lines. It is the ' +
            'single most useful command in this whole bootcamp.<br><br>' +
            '<code>grep ERROR logs/app.log</code> - lines containing ERROR.<br>' +
            '<code>grep -i error logs/app.log</code> - ignore capital letters.<br>' +
            '<code>grep -n ERROR logs/app.log</code> - show line numbers.<br>' +
            '<code>grep -c ERROR logs/app.log</code> - just count them.<br>' +
            '<code>grep -r turtle .</code> - search every file below here.',
        showCode: 'grep ERROR logs/app.log',
        showOutput: '2026-08-01 10:04 ERROR could not open shell.png\n2026-08-01 10:06 ERROR could not open shell.png\n2026-08-01 10:10 ERROR pen ran out of ink',
        goalText:
            'Find every <code>ERROR</code> line in <code>logs/app.log</code>. Then run it again with ' +
            '<code>-n</code> so you can see which line numbers they are on.',
        hint: '<code>grep ERROR logs/app.log</code>, then <code>grep -n ERROR logs/app.log</code>.',
        validate: S => ({
            checks: [
                { label: 'Ran grep on logs/app.log', passed: S.ran('grep', a => a.join(' ').indexOf('app.log') !== -1) },
                { label: 'Searched for ERROR', passed: S.ran('grep', a => a.some(x => /error/i.test(x))) },
                { label: 'Used the -n flag for line numbers', passed: S.ran('grep', a => a.some(x => x[0] === '-' && x.indexOf('n') > 0)) },
                { label: 'The ink error showed up on screen', passed: S.sawOutput(/pen ran out of ink/) }
            ]
        })
    },
    {
        id: 'lx_find',
        chapter: 'search',
        title: 'Mission 13: Hunt For Files',
        difficulty: 'Advanced',
        reward: 30,
        conceptExplain:
            '<code>grep</code> looks <em>inside</em> files. <code>find</code> looks <em>for</em> files.<br><br>' +
            '<code>find . -name "*.txt"</code> - every .txt file below here. The <code>.</code> means ' +
            '"start from where I am", and <code>*</code> means "anything".<br>' +
            '<code>find . -type d</code> - only folders.<br>' +
            '<code>find . -type f -name "*.log"</code> - only files, only .log ones.<br><br>' +
            'Always quote the pattern so the shell hands the <code>*</code> to find untouched.',
        showCode: 'find . -name "*.txt"\nfind . -type d',
        showOutput: './notes.txt\n./pets/turtle-facts.txt\n./projects/turtle/ideas.txt',
        goalText:
            'Find every <code>.txt</code> file below your home folder, then list every folder using ' +
            '<code>-type d</code>.',
        hint: '<code>find . -name "*.txt"</code> and then <code>find . -type d</code>.',
        validate: S => ({
            checks: [
                { label: 'Ran find with -name and a *.txt pattern', passed: S.ran('find', a => a.indexOf('-name') !== -1 && a.some(x => /\*\.txt/.test(x))) },
                { label: 'Ran find with -type d for folders', passed: S.ran('find', a => a.indexOf('-type') !== -1 && a.indexOf('d') !== -1) },
                { label: 'The turtle facts file turned up', passed: S.sawOutput(/turtle-facts\.txt/) },
                { label: 'The projects folder turned up', passed: S.sawOutput(/projects/) }
            ]
        })
    },
    {
        id: 'lx_wc',
        chapter: 'search',
        title: 'Mission 14: Count Things',
        difficulty: 'Intermediate',
        reward: 25,
        conceptExplain:
            '<code>wc</code> means <strong>word count</strong>, but it counts three things:<br><br>' +
            '<code>wc -l file</code> - lines<br>' +
            '<code>wc -w file</code> - words<br>' +
            '<code>wc -c file</code> - characters<br><br>' +
            'Plain <code>wc file</code> prints all three at once. It looks boring on its own - but in the ' +
            'next mission it becomes a superpower.',
        showCode: 'wc -l logs/app.log',
        showOutput: '12 logs/app.log',
        goalText:
            'Count the lines in <code>logs/app.log</code>, then count the words in <code>notes.txt</code>.',
        hint: '<code>wc -l logs/app.log</code> and then <code>wc -w notes.txt</code>.',
        validate: S => ({
            checks: [
                { label: 'Counted lines with wc -l', passed: S.ran('wc', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0) && a.join(' ').indexOf('app.log') !== -1) },
                { label: 'Counted words with wc -w', passed: S.ran('wc', a => a.some(x => x[0] === '-' && x.indexOf('w') > 0)) },
                { label: 'The log turned out to be 12 lines', passed: S.sawOutput(/\b12\b/) }
            ]
        })
    },
    {
        id: 'lx_mini_search',
        chapter: 'search',
        title: 'Recall Drill 4: The Investigation',
        difficulty: 'Advanced',
        reward: 35,
        recall: true,
        conceptExplain:
            '<strong>Recall drill!</strong> Detective mode: <code>grep</code>, <code>find</code>, ' +
            '<code>wc</code>, plus your file skills.<br><br>' +
            'Forgot a flag? <code>man grep</code> is a free lookup and costs you nothing - the manual is ' +
            'part of the job, not a cheat.',
        showCode: '(recall only - and man is always allowed)',
        showOutput: 'A real engineer reads the manual without shame.',
        goalText:
            'Investigate the log: count the <code>WARN</code> lines using <code>grep -c</code>, save every ' +
            '<code>ERROR</code> line into a new file <code>errors.txt</code> using a redirect, then confirm ' +
            '<code>errors.txt</code> has 3 lines with <code>wc -l</code>.',
        hint: '<code>grep -c WARN logs/app.log</code> &rarr; <code>grep ERROR logs/app.log &gt; errors.txt</code> &rarr; <code>wc -l errors.txt</code>',
        validate: S => {
            const content = S.read('errors.txt') || '';
            const lines = content.replace(/\n$/, '').split('\n').filter(l => l !== '');
            return {
                checks: [
                    { label: 'Counted WARN lines with grep -c', passed: S.ran('grep', a => a.some(x => x[0] === '-' && x.indexOf('c') > 0) && a.some(x => /warn/i.test(x))) },
                    { label: 'errors.txt exists', passed: S.isFile('errors.txt') },
                    { label: 'It holds exactly the 3 ERROR lines', passed: lines.length === 3 && lines.every(l => l.indexOf('ERROR') !== -1) },
                    { label: 'Confirmed the count with wc -l', passed: S.ran('wc', a => a.join(' ').indexOf('errors.txt') !== -1) }
                ]
            };
        }
    },

    // ---------- CHAPTER 5: PIPES ----------
    {
        id: 'lx_pipe',
        chapter: 'pipes',
        title: 'Mission 15: The Pipe',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'The <strong>pipe</strong> <code>|</code> takes the output of one command and feeds it straight ' +
            'into the next as input. This is the big idea of Linux: many tiny tools, snapped together like ' +
            'LEGO.<br><br>' +
            '<code>cat logs/app.log | grep ERROR</code> - print the log, keep only ERROR lines.<br>' +
            '<code>cat logs/app.log | grep ERROR | wc -l</code> - ...and count them.<br><br>' +
            'Read a pipeline left to right, like a sentence: "take the log, filter for errors, count them".',
        showCode: 'cat logs/app.log | grep ERROR | wc -l',
        showOutput: '3',
        goalText:
            'Build a two-command pipeline that shows only the <code>WARN</code> lines of the log. Then build ' +
            'a three-command pipeline that <em>counts</em> the <code>ERROR</code> lines.',
        hint: '<code>cat logs/app.log | grep WARN</code>, then <code>cat logs/app.log | grep ERROR | wc -l</code>.',
        validate: S => ({
            checks: [
                { label: 'Used a pipe with grep WARN', passed: S.pipelineOf(2, seg => seg.some(x => x.name === 'grep' && x.args.some(a => /warn/i.test(a)))) },
                { label: 'Built a 3-command pipeline', passed: S.pipelineOf(3, () => true) },
                { label: 'That pipeline ended in wc', passed: S.pipelineOf(3, seg => seg[seg.length - 1].name === 'wc') },
                { label: 'The answer 3 appeared on screen', passed: S.sawOutput(/(^|\s)3\s*$/m) }
            ]
        })
    },
    {
        id: 'lx_man',
        chapter: 'pipes',
        title: 'Mission 16: Read the Manual',
        difficulty: 'Beginner',
        reward: 20,
        conceptExplain:
            'Nobody memorises every flag. <code>man</code> opens the <strong>manual</strong> for any ' +
            'command.<br><br>' +
            '<code>man grep</code>, <code>man chmod</code>, <code>man ls</code>...<br><br>' +
            'Knowing <em>which</em> command to reach for is the real skill. Looking up its exact flags is ' +
            'something professionals do every single day - and it is what will keep you unstuck long after ' +
            'this bootcamp ends.',
        showCode: 'man grep',
        showOutput: 'GREP - search inside files\n\n  grep ERROR log.txt   lines containing ERROR\n  ...',
        goalText:
            'Open the manual for two commands you want to remember better - one of them must be ' +
            '<code>chmod</code>, because you meet it next. Then run <code>history</code> to admire how far ' +
            'you have come.',
        hint: '<code>man chmod</code>, then <code>man</code> for any other command (try <code>man find</code>), then <code>history</code>.',
        validate: S => ({
            checks: [
                { label: 'Read the manual for chmod', passed: S.ran('man', a => a.indexOf('chmod') !== -1) },
                { label: 'Read the manual for a second command', passed: S.manCount() >= 2 },
                { label: 'Ran history', passed: S.ran('history') }
            ]
        })
    },

    // ---------- CHAPTER 6: PERMISSIONS + BOSS ----------
    {
        id: 'lx_chmod',
        chapter: 'perms',
        title: 'Mission 17: Permissions',
        difficulty: 'Advanced',
        reward: 30,
        conceptExplain:
            'Every file carries permissions for three groups: the <strong>owner</strong>, the ' +
            '<strong>group</strong>, and <strong>everyone else</strong>. <code>ls -l</code> shows them as ' +
            '<code>-rwxr-xr-x</code>: read, write, execute - three times over.<br><br>' +
            '<code>chmod +x backup.sh</code> - make it runnable.<br>' +
            '<code>chmod 755 backup.sh</code> - owner gets rwx (4+2+1=7), everyone else r-x (4+1=5).<br>' +
            '<code>chmod 644 notes.txt</code> - owner can read+write, others can only read.<br><br>' +
            'A script that will not run is almost always missing its <code>x</code>.',
        showCode: 'ls -l scripts\nchmod +x scripts/backup.sh\nls -l scripts',
        showOutput: '-rw-r--r-- 1 champ champ 58 Aug 12 09:14 backup.sh\n-rwxr-xr-x 1 champ champ 58 Aug 12 09:14 backup.sh',
        goalText:
            'Check the permissions of <code>scripts/backup.sh</code> with <code>ls -l</code>, make it ' +
            'executable, then check again to see the <code>x</code> appear.',
        hint: '<code>ls -l scripts</code> &rarr; <code>chmod +x scripts/backup.sh</code> &rarr; <code>ls -l scripts</code> (look for the x in -rwxr-xr-x).',
        validate: S => {
            const node = S.node('scripts/backup.sh');
            const owner = node ? parseInt(String(node.mode)[0], 10) : 0;
            return {
                checks: [
                    { label: 'Inspected permissions with ls -l', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0)) },
                    { label: 'Ran chmod on scripts/backup.sh', passed: S.ran('chmod', a => a.join(' ').indexOf('backup.sh') !== -1) },
                    { label: 'The owner can now execute it', passed: (owner & 1) === 1 },
                    { label: 'Checked again afterwards', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0)) && S.ranCount('ls') >= 2 }
                ]
            };
        }
    },
    {
        id: 'lx_boss',
        chapter: 'perms',
        title: 'FINAL GAUNTLET: The Sysadmin Run',
        difficulty: 'Advanced',
        reward: 60,
        recall: true,
        boss: true,
        conceptExplain:
            '<strong>This is it.</strong> No new commands - just everything you have learned, in one run.<br><br>' +
            'Folders, files, redirects, appends, grep, pipes, permissions. Take it one line at a time and ' +
            'read the checklist as your to-do list.<br><br>' +
            'Finish this and you are crowned a <strong>Proficient Linux User</strong>. 👑',
        showCode: '(everything you know, in one mission)',
        showOutput: 'Deep breath. You have done every one of these before.',
        goalText:
            '<strong>1.</strong> Create <code>mission/reports</code> in one command.<br>' +
            '<strong>2.</strong> Write <code>Mission Report</code> as the first line of ' +
            '<code>mission/reports/summary.txt</code>.<br>' +
            '<strong>3.</strong> Append a second line containing the word <code>errors</code>.<br>' +
            '<strong>4.</strong> Using a <em>pipe</em>, save the <code>ERROR</code> lines from ' +
            '<code>logs/app.log</code> into <code>mission/reports/errors.txt</code>.<br>' +
            '<strong>5.</strong> Make <code>scripts/backup.sh</code> executable.<br>' +
            '<strong>6.</strong> Prove it with <code>ls -l scripts</code>.',
        hint: '<code>mkdir -p mission/reports</code> &rarr; <code>echo "Mission Report" &gt; mission/reports/summary.txt</code> &rarr; <code>echo "3 errors found" &gt;&gt; mission/reports/summary.txt</code> &rarr; <code>cat logs/app.log | grep ERROR &gt; mission/reports/errors.txt</code> &rarr; <code>chmod +x scripts/backup.sh</code> &rarr; <code>ls -l scripts</code>',
        validate: S => {
            const summary = (S.read('mission/reports/summary.txt') || '').replace(/\n$/, '');
            const sumLines = summary === '' ? [] : summary.split('\n');
            const errs = (S.read('mission/reports/errors.txt') || '').replace(/\n$/, '');
            const errLines = errs === '' ? [] : errs.split('\n');
            const script = S.node('scripts/backup.sh');
            const owner = script ? parseInt(String(script.mode)[0], 10) : 0;
            return {
                checks: [
                    { label: '1. mission/reports exists', passed: S.isDir('mission/reports') },
                    { label: '2. summary.txt starts with "Mission Report"', passed: sumLines[0] === 'Mission Report' },
                    { label: '3. A second line mentions errors', passed: sumLines.length >= 2 && /errors/i.test(sumLines.slice(1).join(' ')) },
                    { label: '4. errors.txt holds the 3 ERROR lines', passed: errLines.length === 3 && errLines.every(l => l.indexOf('ERROR') !== -1) },
                    { label: '4b. You built it with a pipe', passed: S.pipelineOf(2, seg => seg.some(x => x.name === 'grep')) },
                    { label: '5. backup.sh is executable', passed: (owner & 1) === 1 },
                    { label: '6. Verified with ls -l', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('l') > 0) && a.some(x => /scripts/.test(x))) }
                ]
            };
        }
    },

    // =================================================================
    // INTERMEDIATE TRACK
    // =================================================================

    // ---------- CHAPTER 7: SUPERUSER & PACKAGES ----------
    {
        id: 'ix_sudo',
        chapter: 'power',
        title: 'Mission 23: The Magic Word',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'Some things belong to the whole machine, not to you. Installing software, editing system ' +
            'files, changing services - all of it needs <strong>root</strong>, the administrator account.<br><br>' +
            '<code>sudo</code> means "do this one command as root". It is a <em>prefix</em>, not a command:<br>' +
            '<code>sudo apt update</code><br>' +
            '<code>sudo whoami</code> prints <code>root</code>, not your name.<br><br>' +
            'It exists so dangerous things need one deliberate extra word. Never type it on autopilot.',
        showCode: 'apt update\nsudo apt update\nsudo whoami',
        showOutput: 'E: Permission denied. Are you root?\n...\nReading package lists... Done\nroot',
        goalText:
            'First run <code>apt update</code> <strong>without</strong> sudo and read the refusal - meet the wall ' +
            'before you learn to climb it. Then run it properly with <code>sudo</code>, and finish with ' +
            '<code>sudo whoami</code> to see who you become.',
        hint: 'Type <code>apt update</code>, then <code>sudo apt update</code>, then <code>sudo whoami</code>.',
        validate: S => ({
            checks: [
                { label: 'Hit the wall: ran apt update with no sudo', passed: S.ran('apt', (a, seg) => !seg.sudo && a[0] === 'update') },
                { label: 'Ran apt update as root', passed: S.ranAsRoot('apt', a => a[0] === 'update') },
                { label: 'Package lists are now refreshed', passed: S.aptUpdated() },
                { label: 'sudo whoami printed root', passed: S.sawOutput(/^root$/m) }
            ]
        })
    },
    {
        id: 'ix_apt_install',
        chapter: 'power',
        title: 'Mission 24: Install Something',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            '<code>apt</code> is the package manager on Debian and Ubuntu. It fetches software from a ' +
            'catalog so you never download random installers.<br><br>' +
            '<code>apt search cow</code> - find packages matching a word.<br>' +
            '<code>sudo apt install cowsay</code> - install one.<br>' +
            '<code>apt show cowsay</code> - read about it first.<br><br>' +
            'Habit of the trade: <code>sudo apt update</code> (refresh the catalog) <em>before</em> ' +
            '<code>install</code>. update refreshes the list; upgrade installs newer versions. They are not the same word.<br><br>' +
            '<strong>Different distro, same idea:</strong> apt is Debian/Ubuntu\'s manager. On Red Hat, ' +
            'CentOS, Rocky and Fedora, it is <code>yum</code> (or its faster successor <code>dnf</code>, ' +
            'same commands either way):<br>' +
            '<code>sudo yum update</code> - the apt update equivalent.<br>' +
            '<code>yum search cow</code> - same search.<br>' +
            '<code>sudo yum install cowsay</code> - same install.<br>' +
            '<code>sudo yum remove cowsay</code> - same removal.<br>' +
            '<code>yum list installed</code> - the apt list --installed equivalent.<br><br>' +
            'This sandbox only speaks apt, but the shape of the command never changes: sudo, then the ' +
            'manager, then a verb, then a package name.',
        showCode: 'apt search cow\nsudo apt install cowsay\ncowsay hello',
        showOutput: 'cowsay/jammy 3.03\n  configurable talking cow\n...\nSetting up cowsay (3.03) ...',
        goalText:
            'Search the catalog for <code>cow</code>, install <code>cowsay</code> with sudo, then run ' +
            '<code>cowsay</code> with any message you like. Software you install is software you can run.',
        hint: '<code>apt search cow</code> &rarr; <code>sudo apt install cowsay</code> &rarr; <code>cowsay I did it</code>',
        validate: S => ({
            checks: [
                { label: 'Searched the catalog', passed: S.ran('apt', a => a[0] === 'search') },
                { label: 'Installed cowsay with sudo', passed: S.ranAsRoot('apt', a => a[0] === 'install' && a.indexOf('cowsay') !== -1) },
                { label: 'cowsay is installed', passed: S.installed('cowsay') },
                { label: 'You made the cow talk', passed: S.ran('cowsay') && S.sawOutput(/\(oo\)/) }
            ]
        })
    },
    {
        id: 'ix_apt_manage',
        chapter: 'power',
        title: 'Mission 25: Take Stock',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'Installing is easy. Knowing <em>what</em> is on the machine is the real skill.<br><br>' +
            '<code>apt list --installed</code> - everything currently installed.<br>' +
            '<code>sudo apt remove &lt;pkg&gt;</code> - take it back off.<br><br>' +
            'A machine collects junk exactly the way a downloads folder does. The difference is that ' +
            'here you can list it and remove it in one line.',
        showCode: 'sudo apt install htop\nhtop\napt list --installed',
        showOutput: 'Setting up htop (3.0.5) ...\n  CPU[|||||||||   78.0%]',
        goalText:
            'Install <code>htop</code> and run it to see the machine breathing. Then list everything ' +
            'installed, and finally remove <code>htop</code> again so you leave the machine as you found it.',
        hint: '<code>sudo apt install htop</code> &rarr; <code>htop</code> &rarr; <code>apt list --installed</code> &rarr; <code>sudo apt remove htop</code>',
        validate: S => ({
            checks: [
                { label: 'Installed htop', passed: S.ranAsRoot('apt', a => a[0] === 'install' && a.indexOf('htop') !== -1) },
                { label: 'Ran htop and saw the CPU bar', passed: S.sawOutput(/CPU\[/) },
                { label: 'Listed the installed packages', passed: S.ran('apt', a => a[0] === 'list' && a.some(x => x.indexOf('installed') !== -1)) },
                { label: 'Removed htop again', passed: S.ranAsRoot('apt', a => a[0] === 'remove' && a.indexOf('htop') !== -1) && !S.installed('htop') }
            ]
        })
    },
    {
        id: 'ix_mini_pkg',
        chapter: 'power',
        title: 'Recall Drill 5: Package Run',
        difficulty: 'Advanced',
        reward: 35,
        recall: true,
        conceptExplain:
            '<strong>Recall drill.</strong> No new commands: <code>sudo</code>, <code>apt update</code>, ' +
            '<code>apt search</code>, <code>apt install</code>, <code>apt remove</code>, ' +
            '<code>apt list --installed</code>.<br><br>' +
            'Forgot a subcommand? <code>man apt</code> costs you nothing.',
        showCode: '(recall only)',
        showOutput: 'You have installed and removed software before. Do it again, alone.',
        goalText:
            'Refresh the catalog, install <code>neofetch</code>, run it to prove it works, then remove it ' +
            'and confirm with <code>apt list --installed</code> that it is gone.',
        hint: '<code>sudo apt update</code> &rarr; <code>sudo apt install neofetch</code> &rarr; <code>neofetch</code> &rarr; <code>sudo apt remove neofetch</code> &rarr; <code>apt list --installed</code>',
        validate: S => ({
            checks: [
                { label: 'Refreshed the catalog first', passed: S.aptUpdated() },
                { label: 'Installed neofetch', passed: S.ranAsRoot('apt', a => a[0] === 'install' && a.indexOf('neofetch') !== -1) },
                { label: 'Ran it and saw the logo', passed: S.sawOutput(/Conda env:/) },
                { label: 'Removed it afterwards', passed: !S.installed('neofetch') && S.ranAsRoot('apt', a => a[0] === 'remove') },
                { label: 'Confirmed with apt list --installed', passed: S.ran('apt', a => a[0] === 'list') }
            ]
        })
    },

    // ---------- CHAPTER 8: SHELL & ENVIRONMENTS ----------
    {
        id: 'ix_env_vars',
        chapter: 'env',
        title: 'Mission 26: Environment Variables',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'The shell carries a set of named values around with it. They are called ' +
            '<strong>environment variables</strong>, and programs read them to learn about you.<br><br>' +
            '<code>echo $HOME</code> - read one (the <code>$</code> means "value of").<br>' +
            '<code>export EDITOR=nano</code> - set one.<br>' +
            '<code>env</code> - list them all.<br><br>' +
            'No spaces around the <code>=</code>. Variables set this way disappear when the shell closes.',
        showCode: 'echo $HOME\nexport EDITOR=nano\necho $EDITOR',
        showOutput: '/home/champ\nnano',
        goalText:
            'Print your home folder with <code>echo $HOME</code>, then create your own variable ' +
            '<code>CHAMPION</code> holding your name with <code>export</code>, and read it back with ' +
            '<code>echo</code>. Finish by listing everything with <code>env</code>.',
        hint: '<code>echo $HOME</code> &rarr; <code>export CHAMPION=turtle</code> &rarr; <code>echo $CHAMPION</code> &rarr; <code>env</code>',
        validate: S => ({
            checks: [
                { label: 'Printed $HOME', passed: S.ran('echo') && S.sawOutput(/\/home\/champ/) },
                { label: 'Exported a variable called CHAMPION', passed: S.envVar('CHAMPION') !== undefined && S.envVar('CHAMPION') !== '' },
                { label: 'Read it back with echo $CHAMPION', passed: S.rawMatch(/echo\s+.*\$\{?CHAMPION\}?/) },
                { label: 'Listed the whole environment', passed: S.ran('env') || S.ran('printenv') }
            ]
        })
    },
    {
        id: 'ix_path',
        chapter: 'env',
        title: 'Mission 27: The PATH',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'When you type <code>ls</code>, how does the shell find it? It walks through the folders listed ' +
            'in <code>$PATH</code>, in order, and runs the first match.<br><br>' +
            '<code>echo $PATH</code> - the search list, separated by colons.<br>' +
            '<code>which git</code> - which one actually wins.<br><br>' +
            '"command not found" almost always means: the program is not installed, or it is not in a ' +
            'folder on your PATH.',
        showCode: 'echo $PATH\nwhich git\nwhich python3',
        showOutput: '/usr/local/bin:/usr/bin:/bin\n/usr/bin/git\n/usr/bin/python3',
        goalText:
            'Print your <code>$PATH</code>, then use <code>which</code> to find where <code>git</code> and ' +
            '<code>python3</code> live. Then ask <code>which</code> about a command that does not exist ' +
            '(try <code>which banana</code>) and notice it says nothing at all.',
        hint: '<code>echo $PATH</code> &rarr; <code>which git</code> &rarr; <code>which python3</code> &rarr; <code>which banana</code>',
        validate: S => ({
            checks: [
                { label: 'Printed $PATH', passed: S.rawMatch(/echo\s+.*\$\{?PATH\}?/) && S.sawOutput(/\/usr\/bin/) },
                { label: 'Found git with which', passed: S.ran('which', a => a.indexOf('git') !== -1) && S.sawOutput(/\/usr\/bin\/git/) },
                { label: 'Found python3 with which', passed: S.ran('which', a => a.indexOf('python3') !== -1) },
                { label: 'Asked about something that does not exist', passed: S.ran('which', a => a.length > 0 && a.every(x => !LX_COMMANDS[x])) }
            ]
        })
    },
    {
        id: 'ix_conda_create',
        chapter: 'env',
        title: 'Mission 28: Build an Environment',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'Two projects want two different versions of the same library. Install both globally and you ' +
            'break one of them. <strong>Environments</strong> solve this: each project gets its own box of ' +
            'packages.<br><br>' +
            '<code>conda env list</code> - what exists (the <code>*</code> marks the active one).<br>' +
            '<code>conda create -n turtle python=3.11</code> - build a new one named turtle.<br><br>' +
            'You always start in an environment called <code>base</code>. Leave base clean.',
        showCode: 'conda env list\nconda create -n turtle python=3.11',
        showOutput: '# conda environments:\nbase                  *  /opt/conda\n...\nExecuting transaction: done',
        goalText:
            'List the environments that exist, create one called <code>turtle</code> with ' +
            '<code>python=3.11</code>, then list them again to see it appear.',
        hint: '<code>conda env list</code> &rarr; <code>conda create -n turtle python=3.11</code> &rarr; <code>conda env list</code>',
        validate: S => ({
            checks: [
                { label: 'Listed environments before', passed: S.ran('conda', a => a[0] === 'env' || a[0] === 'info') },
                { label: 'Created an environment named turtle', passed: S.condaEnvs().indexOf('turtle') !== -1 },
                { label: 'Gave it a python version', passed: S.condaHas('turtle', 'python') },
                { label: 'Listed them again to confirm', passed: S.ranCount('conda') >= 3 }
            ]
        })
    },
    {
        id: 'ix_conda_use',
        chapter: 'env',
        title: 'Mission 29: Live In It',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'Creating an environment is not entering it.<br><br>' +
            '<code>conda activate turtle</code> - step in. <strong>Watch your prompt change</strong> to ' +
            '<code>(turtle)</code>. That prefix is how you know where you are.<br>' +
            '<code>conda install numpy</code> - installs into the <em>active</em> environment only.<br>' +
            '<code>conda list</code> - what is in here.<br>' +
            '<code>conda deactivate</code> - step back out.<br><br>' +
            'Installed something and the import still fails? You were in the wrong environment. Every time.',
        seed: (home, sh) => { sh.conda.envs.turtle = ['python=3.11']; },
        showCode: 'conda activate turtle\nconda install numpy\nconda list',
        showOutput: '(turtle) champ@turtle:~$\n...\nnumpy                     latest',
        goalText:
            'Activate the <code>turtle</code> environment (it already exists here), install ' +
            '<code>numpy</code> into it, list what is inside, then <code>conda deactivate</code> back to base.',
        hint: '<code>conda activate turtle</code> &rarr; <code>conda install numpy</code> &rarr; <code>conda list</code> &rarr; <code>conda deactivate</code>',
        validate: S => ({
            checks: [
                { label: 'Activated the turtle environment', passed: S.ran('conda', a => a[0] === 'activate' && a[1] === 'turtle') },
                { label: 'numpy went into turtle, not base', passed: S.condaHas('turtle', 'numpy') && !S.condaHas('base', 'numpy') },
                { label: 'Listed the packages inside it', passed: S.ran('conda', a => a[0] === 'list') },
                { label: 'Deactivated back to base', passed: S.ran('conda', a => a[0] === 'deactivate') && S.condaActive() === 'base' }
            ]
        })
    },
    {
        id: 'ix_mini_env',
        chapter: 'env',
        title: 'Recall Drill 6: Fresh Workspace',
        difficulty: 'Advanced',
        reward: 40,
        recall: true,
        conceptExplain:
            '<strong>Recall drill.</strong> Environment variables and conda environments, together, from ' +
            'memory: <code>export</code>, <code>echo $VAR</code>, <code>conda create</code>, ' +
            '<code>conda activate</code>, <code>conda install</code>, <code>conda list</code>.',
        showCode: '(recall only)',
        showOutput: 'Two kinds of environment. You know both.',
        goalText:
            'Set up a workspace for a new project: create a conda environment called <code>hare</code>, ' +
            'activate it, install <code>pandas</code> into it, and export a variable ' +
            '<code>PROJECT=hare</code> that you then print.',
        hint: '<code>conda create -n hare python=3.11</code> &rarr; <code>conda activate hare</code> &rarr; <code>conda install pandas</code> &rarr; <code>export PROJECT=hare</code> &rarr; <code>echo $PROJECT</code>',
        validate: S => ({
            checks: [
                { label: 'Environment hare exists', passed: S.condaEnvs().indexOf('hare') !== -1 },
                { label: 'You are standing inside it', passed: S.condaActive() === 'hare' },
                { label: 'pandas is installed in hare', passed: S.condaHas('hare', 'pandas') },
                { label: 'PROJECT is set to hare', passed: S.envVar('PROJECT') === 'hare' },
                { label: 'You printed it back', passed: S.rawMatch(/echo\s+.*\$\{?PROJECT\}?/) }
            ]
        })
    },

    // ---------- CHAPTER 9: VERSION CONTROL ----------
    {
        id: 'ix_git_init',
        chapter: 'git',
        title: 'Mission 30: Start a Repository',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            '<code>git</code> remembers every version of your work, so you can always go back.<br><br>' +
            '<code>git init</code> - start tracking this folder. It creates a hidden <code>.git</code> ' +
            'folder: that <em>is</em> the repository.<br>' +
            '<code>git status</code> - the single most useful git command. Run it constantly.<br><br>' +
            'Run <code>git status</code> outside a repository and git tells you plainly: not a git repository.',
        showCode: 'mkdir lab\ncd lab\ngit init\ngit status',
        showOutput: 'Initialized empty Git repository in /home/champ/lab/.git/\nOn branch main\n\nNo commits yet',
        goalText:
            'Make a folder called <code>lab</code>, step into it, turn it into a git repository, and run ' +
            '<code>git status</code>. Then prove the <code>.git</code> folder is really there with ' +
            '<code>ls -a</code>.',
        hint: '<code>mkdir lab</code> &rarr; <code>cd lab</code> &rarr; <code>git init</code> &rarr; <code>git status</code> &rarr; <code>ls -a</code>',
        validate: S => ({
            checks: [
                { label: 'Folder lab exists', passed: S.isDir('lab') },
                { label: 'You are inside it', passed: S.cwd === LX_HOME + '/lab' },
                { label: 'git init created the repository', passed: !!S.git() && S.isDir('lab/.git') },
                { label: 'Ran git status', passed: S.ran('git', a => a[0] === 'status') },
                { label: 'Saw the hidden .git folder with ls -a', passed: S.ran('ls', a => a.some(x => x[0] === '-' && x.indexOf('a') > 0)) }
            ]
        })
    },
    {
        id: 'ix_git_add',
        chapter: 'git',
        title: 'Mission 31: The Staging Area',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'Git has <strong>three places</strong>, and everything makes sense once you see them:<br><br>' +
            '1. the <em>working tree</em> - your actual files<br>' +
            '2. the <em>staging area</em> - what you have chosen for the next save<br>' +
            '3. the <em>repository</em> - the saved history<br><br>' +
            '<code>git add notes.txt</code> moves one file from 1 to 2. <code>git add .</code> stages ' +
            'everything. Nothing is saved until you commit - staging is just choosing.',
        seed: (home, sh) => { lxSeedRepo(home, sh, 'lab', { 'readme.md': '# My Lab\n', 'plan.txt': 'learn git\n' }, false); },
        showCode: 'git status\ngit add .\ngit status',
        showOutput: 'Untracked files:\n\treadme.md\n...\nChanges to be committed:\n\tnew file:   readme.md',
        goalText:
            'Step into <code>lab</code> (already a repository). Run <code>git status</code> to see both files ' +
            'listed as untracked, stage them all with <code>git add .</code>, then run <code>git status</code> ' +
            'again and watch them move into "Changes to be committed".',
        hint: '<code>cd lab</code> &rarr; <code>git status</code> &rarr; <code>git add .</code> &rarr; <code>git status</code>',
        validate: S => {
            const repo = S.git();
            const staged = repo ? Object.keys(repo.staged) : [];
            return {
                checks: [
                    { label: 'Checked status before staging', passed: S.ran('git', a => a[0] === 'status') },
                    { label: 'Saw the untracked files', passed: S.sawOutput(/Untracked files/) },
                    { label: 'Staged both files', passed: staged.indexOf('readme.md') !== -1 && staged.indexOf('plan.txt') !== -1 },
                    { label: 'Checked status again after staging', passed: S.ranCount('git') >= 3 && S.sawOutput(/Changes to be committed/) }
                ]
            };
        }
    },
    {
        id: 'ix_git_commit',
        chapter: 'git',
        title: 'Mission 32: Commit and History',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'A <strong>commit</strong> is a permanent snapshot of everything staged, with a message ' +
            'explaining why.<br><br>' +
            '<code>git commit -m "add the plan"</code> - save it.<br>' +
            '<code>git log --oneline</code> - the history, newest first.<br><br>' +
            'Write messages for the person who reads them in six months. That person is you. ' +
            '"stuff" and "fix" help nobody.',
        seed: (home, sh) => { lxSeedRepo(home, sh, 'lab', { 'readme.md': '# My Lab\n', 'plan.txt': 'learn git\n' }, false); },
        showCode: 'git add .\ngit commit -m "first commit"\ngit log --oneline',
        showOutput: '[main (root-commit) a1b2c3d] first commit\n 2 files changed, 2 insertions(+)\na1b2c3d first commit',
        goalText:
            'Inside <code>lab</code>: stage everything, commit it with a real message, then view the history ' +
            'with <code>git log --oneline</code>. Finish with <code>git status</code> - a clean tree is a ' +
            'good feeling.',
        hint: '<code>cd lab</code> &rarr; <code>git add .</code> &rarr; <code>git commit -m "first commit"</code> &rarr; <code>git log --oneline</code> &rarr; <code>git status</code>',
        validate: S => {
            const commits = S.gitCommits();
            return {
                checks: [
                    { label: 'Made a commit', passed: commits.length >= 1 },
                    { label: 'It has a real message', passed: commits.length >= 1 && commits[0].message.length >= 4 },
                    { label: 'It saved both files', passed: S.gitTracked('readme.md') && S.gitTracked('plan.txt') },
                    { label: 'Viewed the history with git log', passed: S.ran('git', a => a[0] === 'log') },
                    { label: 'Working tree is now clean', passed: S.sawOutput(/nothing to commit, working tree clean/) }
                ]
            };
        }
    },
    {
        id: 'ix_git_diff',
        chapter: 'git',
        title: 'Mission 33: What Changed?',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'After a commit, change a file and git notices immediately.<br><br>' +
            '<code>git status</code> - <em>which</em> files changed.<br>' +
            '<code>git diff</code> - <em>what</em> changed inside them. Lines that left start with ' +
            '<code>-</code>, lines that arrived start with <code>+</code>.<br><br>' +
            'Read the diff before every commit. It is the last chance to catch what you did not mean to do.',
        seed: (home, sh) => { lxSeedRepo(home, sh, 'lab', { 'readme.md': '# My Lab\n', 'plan.txt': 'learn git\n' }, true); },
        showCode: 'echo "learn diff" >> plan.txt\ngit diff\ngit add plan.txt\ngit commit -m "extend the plan"',
        showOutput: 'diff --git a/plan.txt b/plan.txt\n+learn diff',
        goalText:
            'Inside <code>lab</code> (which already has one commit): append a new line to ' +
            '<code>plan.txt</code>, inspect the change with <code>git diff</code>, then stage and commit it ' +
            'with a message.',
        hint: '<code>cd lab</code> &rarr; <code>echo "learn diff" &gt;&gt; plan.txt</code> &rarr; <code>git diff</code> &rarr; <code>git add plan.txt</code> &rarr; <code>git commit -m "extend the plan"</code>',
        validate: S => {
            const commits = S.gitCommits();
            const plan = S.read('lab/plan.txt') || '';
            return {
                checks: [
                    { label: 'Added a line to plan.txt', passed: plan.replace(/\n$/, '').split('\n').length >= 2 },
                    { label: 'Ran git diff', passed: S.ran('git', a => a[0] === 'diff') },
                    { label: 'The diff showed your new line with a +', passed: S.sawOutput(/^\+/m) },
                    { label: 'Committed the change (2 commits now)', passed: commits.length >= 2 }
                ]
            };
        }
    },
    {
        id: 'ix_git_branch',
        chapter: 'git',
        title: 'Mission 34: Branches',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            'A <strong>branch</strong> is a separate line of work. Try something risky on a branch and ' +
            '<code>main</code> stays untouched.<br><br>' +
            '<code>git branch</code> - list them (<code>*</code> marks where you are).<br>' +
            '<code>git checkout -b feature</code> - create one and switch to it in one move.<br>' +
            '<code>git checkout main</code> - switch back.<br><br>' +
            'Professional habit: <code>main</code> always works; new work happens on a branch.',
        seed: (home, sh) => { lxSeedRepo(home, sh, 'lab', { 'readme.md': '# My Lab\n' }, true); },
        showCode: 'git branch\ngit checkout -b feature\ngit branch',
        showOutput: '* main\nSwitched to a new branch \'feature\'\n  main\n* feature',
        goalText:
            'Inside <code>lab</code>: list the branches, create and switch to one called <code>feature</code>, ' +
            'make a commit on it (create any file, add, commit), then switch back to <code>main</code>.',
        hint: '<code>cd lab</code> &rarr; <code>git branch</code> &rarr; <code>git checkout -b feature</code> &rarr; <code>touch idea.txt</code> &rarr; <code>git add .</code> &rarr; <code>git commit -m "try an idea"</code> &rarr; <code>git checkout main</code>',
        validate: S => ({
            checks: [
                { label: 'Listed the branches', passed: S.ran('git', a => a[0] === 'branch') },
                { label: 'Created a branch called feature', passed: S.gitBranches().indexOf('feature') !== -1 },
                { label: 'Committed something while on it', passed: S.gitAllCommits().length >= 2 },
                { label: 'Switched back to main', passed: !!S.git() && S.git().branch === 'main' }
            ]
        })
    },
    {
        id: 'ix_git_remote',
        chapter: 'git',
        title: 'Mission 35: Push It Somewhere',
        difficulty: 'Advanced',
        reward: 40,
        conceptExplain:
            'So far everything lives on this machine. A <strong>remote</strong> is a copy somewhere else - ' +
            'GitHub, a server, a colleague.<br><br>' +
            '<code>git remote add origin https://github.com/you/lab.git</code> - name the destination ' +
            '(<code>origin</code> is just the traditional name).<br>' +
            '<code>git remote -v</code> - check it.<br>' +
            '<code>git push -u origin main</code> - send your commits. The <code>-u</code> remembers the ' +
            'pairing so next time <code>git push</code> is enough.',
        seed: (home, sh) => { lxSeedRepo(home, sh, 'lab', { 'readme.md': '# My Lab\n' }, true); },
        showCode: 'git remote add origin https://github.com/champ/lab.git\ngit remote -v\ngit push -u origin main',
        showOutput: 'origin\thttps://github.com/champ/lab.git (fetch)\n...\n * [new branch]      main -> main',
        goalText:
            'Inside <code>lab</code>: add a remote called <code>origin</code> pointing at ' +
            '<code>https://github.com/champ/lab.git</code>, verify it with <code>git remote -v</code>, then ' +
            'push <code>main</code> to it.',
        hint: '<code>cd lab</code> &rarr; <code>git remote add origin https://github.com/champ/lab.git</code> &rarr; <code>git remote -v</code> &rarr; <code>git push -u origin main</code>',
        validate: S => {
            const repo = S.git();
            return {
                checks: [
                    { label: 'Added a remote named origin', passed: !!repo && !!repo.remote && repo.remote.name === 'origin' },
                    { label: 'It points at the github URL', passed: !!repo && !!repo.remote && /github\.com\/champ\/lab/.test(repo.remote.url) },
                    { label: 'Checked it with git remote -v', passed: S.ran('git', a => a[0] === 'remote' && a.indexOf('-v') !== -1) },
                    { label: 'Pushed successfully', passed: S.ran('git', a => a[0] === 'push') && S.sawOutput(/\[new branch\]/) }
                ]
            };
        }
    },
    {
        id: 'ix_mini_git',
        chapter: 'git',
        title: 'Recall Drill 7: The Whole Cycle',
        difficulty: 'Advanced',
        reward: 45,
        recall: true,
        conceptExplain:
            '<strong>Recall drill.</strong> The loop every developer runs a dozen times a day: ' +
            '<code>init</code> &rarr; <code>status</code> &rarr; <code>add</code> &rarr; ' +
            '<code>commit</code> &rarr; <code>log</code>.<br><br>' +
            'No seeded repository this time. Build it from nothing.',
        showCode: '(recall only)',
        showOutput: 'From an empty folder to a commit. Alone.',
        goalText:
            'From your home folder: create <code>site</code>, go in, make it a repository, write ' +
            '<code>index.html</code> containing anything, stage it, commit it with a message, and show the ' +
            'history with <code>git log --oneline</code>.',
        hint: '<code>mkdir site</code> &rarr; <code>cd site</code> &rarr; <code>git init</code> &rarr; <code>echo "&lt;h1&gt;hi&lt;/h1&gt;" &gt; index.html</code> &rarr; <code>git add .</code> &rarr; <code>git commit -m "first page"</code> &rarr; <code>git log --oneline</code>',
        validate: S => {
            const commits = S.gitCommits();
            return {
                checks: [
                    { label: 'Folder site is a git repository', passed: S.isDir('site/.git') && !!S.git() && /site$/.test(S.git().root) },
                    { label: 'site/index.html exists and is not empty', passed: !!(S.read('site/index.html') || '').trim() },
                    { label: 'It is committed', passed: commits.length >= 1 && S.gitTracked('index.html') },
                    { label: 'The commit has a message', passed: commits.length >= 1 && commits[0].message.length >= 4 },
                    { label: 'Viewed the log', passed: S.ran('git', a => a[0] === 'log') }
                ]
            };
        }
    },

    // ---------- CHAPTER 10: NETWORKING ----------
    {
        id: 'ix_ping',
        chapter: 'net',
        title: 'Mission 36: Is It Alive?',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'A network is just other machines answering back. Before assuming a server is broken, ask the ' +
            'simplest question first: can you reach it at all?<br><br>' +
            '<code>ping example.com</code> - send small packets, wait for replies. In real life it runs ' +
            'until you press Ctrl+C.<br>' +
            '<code>ping -c 4 example.com</code> - stop after 4 replies (this sandbox always stops for you, ' +
            'as if -c 4 were implied).<br>' +
            '<code>ping made-up-host.dev</code> - fails a different way: the name itself does not resolve.<br><br>' +
            '"Could not resolve host" means DNS never found an address. "0% packet loss" means the address ' +
            'exists and answered. They are different problems with different fixes.',
        showCode: 'ping -c 4 example.com\nping turtle-cloud.local',
        showOutput: 'PING example.com (93.184.216.34) 56(84) bytes of data.\n64 bytes from 93.184.216.34: icmp_seq=1 ttl=56 time=11.2 ms\n...\nping: turtle-cloud.local: Name or service not known',
        goalText:
            'Ping <code>example.com</code> four times and read the summary line at the bottom. Then ping ' +
            '<code>turtle-cloud.local</code>, a host that does not exist, and notice it fails differently.',
        hint: '<code>ping -c 4 example.com</code> &rarr; <code>ping turtle-cloud.local</code>',
        validate: S => ({
            checks: [
                { label: 'Pinged example.com', passed: S.ran('ping', a => a.indexOf('example.com') !== -1) },
                { label: 'Saw all four replies', passed: S.sawOutput(/icmp_seq=4/) },
                { label: 'Saw the packet loss summary', passed: S.sawOutput(/0% packet loss/) },
                { label: 'Pinged a host that does not exist', passed: S.ran('ping', a => a.indexOf('turtle-cloud.local') !== -1) },
                { label: 'Saw the DNS failure, not a timeout', passed: S.sawOutput(/Name or service not known/) }
            ]
        })
    },
    {
        id: 'ix_curl_wget',
        chapter: 'net',
        title: 'Mission 37: Fetch From the Web',
        difficulty: 'Intermediate',
        reward: 35,
        conceptExplain:
            'Two tools pull data from a URL, but they serve different instincts.<br><br>' +
            '<code>curl &lt;url&gt;</code> - print the response straight to the screen. Built for checking ' +
            'APIs and reading responses on the spot.<br>' +
            '<code>wget &lt;url&gt;</code> - save the response to a file, named after the URL. Built for ' +
            'downloading things.<br><br>' +
            'Neither ships by default here - install them first, the same way you install anything: ' +
            '<code>sudo apt install curl</code>.',
        showCode: 'sudo apt install curl\ncurl https://api.turtle.dev/status\nsudo apt install wget\nwget https://raw.githubusercontent.com/turtle/notes/main/README.md',
        showOutput: '{"status":"ok","turtles":42}\n...\nSaving to: \'README.md\'\n\'README.md\' saved.',
        goalText:
            'Install <code>curl</code>, then fetch <code>https://api.turtle.dev/status</code> and read the ' +
            'JSON on screen. Then install <code>wget</code> and download ' +
            '<code>https://raw.githubusercontent.com/turtle/notes/main/README.md</code> - it lands as ' +
            '<code>README.md</code> in the folder you are standing in. Prove it arrived with ' +
            '<code>cat README.md</code>.',
        hint: '<code>sudo apt install curl</code> &rarr; <code>curl https://api.turtle.dev/status</code> &rarr; <code>sudo apt install wget</code> &rarr; <code>wget https://raw.githubusercontent.com/turtle/notes/main/README.md</code> &rarr; <code>cat README.md</code>',
        validate: S => ({
            checks: [
                { label: 'Installed curl', passed: S.installed('curl') },
                { label: 'Fetched the API status with curl', passed: S.ran('curl', a => a.some(x => /api\.turtle\.dev\/status/.test(x))) && S.sawOutput(/"status":"ok"/) },
                { label: 'Installed wget', passed: S.installed('wget') },
                { label: 'Downloaded the README with wget', passed: S.ran('wget', a => a.some(x => /README\.md|raw\.githubusercontent/.test(x))) },
                { label: 'README.md landed on disk', passed: S.isFile('README.md') },
                { label: 'Read the downloaded file', passed: S.ran('cat', a => a.indexOf('README.md') !== -1) }
            ]
        })
    },
    {
        id: 'ix_netinfo',
        chapter: 'net',
        title: 'Mission 38: Where Are You On the Network?',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'Every machine has addresses of its own - a name, and one or more IPs.<br><br>' +
            '<code>hostname</code> - this machine\'s name.<br>' +
            '<code>hostname -I</code> - its IP address(es).<br>' +
            '<code>ip a</code> - the full picture: every network interface and what is bound to it. ' +
            '<code>lo</code> is the loopback, talking only to itself; <code>eth0</code> talks to the ' +
            'outside.<br><br>' +
            'Older systems (and older habits) use <code>ifconfig</code> for the same job - it still works ' +
            'here, but <code>ip</code> is the modern tool.',
        showCode: 'hostname\nhostname -I\nip a',
        showOutput: 'turtle\n10.0.2.15\n1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 10.0.2.15/24 brd 10.0.2.255 scope global eth0',
        goalText:
            'Print this machine\'s name, then its IP address with <code>hostname -I</code>, then the full ' +
            'interface list with <code>ip a</code>. Find the line that shows eth0\'s address.',
        hint: '<code>hostname</code> &rarr; <code>hostname -I</code> &rarr; <code>ip a</code>',
        validate: S => ({
            checks: [
                { label: 'Printed the hostname', passed: S.ran('hostname', a => !a.length) && S.sawOutput(/^turtle$/m) },
                { label: 'Printed the IP with hostname -I', passed: S.ran('hostname', a => a.indexOf('-I') !== -1) && S.sawOutput(/10\.0\.2\.15/) },
                { label: 'Looked at every interface with ip a', passed: S.ran('ip', a => a.length === 0 || a[0] === 'a' || a[0] === 'addr') },
                { label: 'Saw eth0 listed', passed: S.sawOutput(/eth0/) }
            ]
        })
    },
    {
        id: 'ix_mini_net',
        chapter: 'net',
        title: 'Recall Drill 8: Networking Recap',
        difficulty: 'Advanced',
        reward: 35,
        recall: true,
        conceptExplain:
            '<strong>Recall drill.</strong> No new commands: <code>ping</code>, <code>curl</code>, ' +
            '<code>wget</code>, <code>ip a</code>, <code>hostname</code>.<br><br>' +
            'Forgot a flag? <code>man ping</code> or <code>man curl</code> cost you nothing.',
        showCode: '(recall only)',
        showOutput: 'You have reached the internet before. Do it again, alone.',
        goalText:
            'Ping <code>example.com</code> to prove the network works. Install <code>curl</code> and fetch ' +
            '<code>https://api.turtle.dev/status</code>. Finally, check your own address with <code>ip a</code>.',
        hint: '<code>ping -c 4 example.com</code> &rarr; <code>sudo apt install curl</code> &rarr; <code>curl https://api.turtle.dev/status</code> &rarr; <code>ip a</code>',
        validate: S => ({
            checks: [
                { label: 'Pinged example.com', passed: S.ran('ping', a => a.indexOf('example.com') !== -1) && S.sawOutput(/0% packet loss/) },
                { label: 'Installed curl', passed: S.installed('curl') },
                { label: 'Fetched the API status', passed: S.ran('curl', a => a.some(x => /api\.turtle\.dev\/status/.test(x))) && S.sawOutput(/"status":"ok"/) },
                { label: 'Checked your own interfaces', passed: S.ran('ip', a => a.length === 0 || a[0] === 'a' || a[0] === 'addr') && S.sawOutput(/eth0/) }
            ]
        })
    },

    // ---------- CHAPTER 11: PROCESSES, DISKS, ARCHIVES ----------
    {
        id: 'ix_ps',
        chapter: 'sys',
        title: 'Mission 39: Running Processes',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'Every running program is a <strong>process</strong> with a number: its <code>PID</code>.<br><br>' +
            '<code>ps</code> - your processes.<br>' +
            '<code>ps aux</code> - everything, with CPU use.<br>' +
            '<code>kill 1337</code> - stop the process with that PID.<br><br>' +
            'When a machine goes hot and slow, this is the loop: <code>ps aux</code> to find the greedy one, ' +
            '<code>kill</code> to end it.',
        showCode: 'ps\nps aux\nkill 1337',
        showOutput: '  PID TTY          TIME CMD\n  842 pts/0    00:00:01 bash\n 1337 pts/0    01:12:40 turtle-render',
        goalText:
            'List the processes, then look again with <code>ps aux</code> to find the one eating the CPU ' +
            '(it is at 98%). Kill it by its PID, then run <code>ps</code> once more to prove it is gone.',
        hint: '<code>ps</code> &rarr; <code>ps aux</code> &rarr; <code>kill 1337</code> &rarr; <code>ps</code>',
        validate: S => ({
            checks: [
                { label: 'Ran ps', passed: S.ran('ps') },
                { label: 'Used ps aux to see CPU use', passed: S.ran('ps', a => a.join('').indexOf('a') !== -1) },
                { label: 'Killed the runaway process 1337', passed: S.ran('kill', a => a.indexOf('1337') !== -1) && !S.processAlive(1337) },
                { label: 'Checked afterwards that it is gone', passed: S.ranCount('ps') >= 3 },
                { label: 'Left the shell itself alone (842 still alive)', passed: S.processAlive(842) }
            ]
        })
    },
    {
        id: 'ix_disk',
        chapter: 'sys',
        title: 'Mission 40: Where Did the Space Go?',
        difficulty: 'Intermediate',
        reward: 30,
        conceptExplain:
            'Two commands answer "the disk is full" - and they answer different questions.<br><br>' +
            '<code>df -h</code> - how full each <em>disk</em> is.<br>' +
            '<code>du -sh &lt;folder&gt;</code> - how big one <em>folder</em> is.<br><br>' +
            '<code>-h</code> means human readable (G, M, K instead of raw blocks). <code>-s</code> means ' +
            'summary: one line instead of every subfolder.',
        showCode: 'df -h\ndu -sh projects\ndu -h projects',
        showOutput: 'Filesystem      Size  Used Avail Use%\n/dev/sda1        40G   12G   26G  32%\n8.2K\tprojects',
        goalText:
            'Check the free space on the disk with <code>df -h</code>, then measure the ' +
            '<code>projects</code> folder with <code>du -sh</code>, and finally break it down per subfolder ' +
            'with <code>du -h projects</code>.',
        hint: '<code>df -h</code> &rarr; <code>du -sh projects</code> &rarr; <code>du -h projects</code>',
        validate: S => ({
            checks: [
                { label: 'Ran df with -h', passed: S.ran('df', a => a.some(x => x[0] === '-' && x.indexOf('h') > 0)) },
                { label: 'Saw the mounted filesystem', passed: S.sawOutput(/\/dev\/sda1/) },
                { label: 'Measured projects with du -sh', passed: S.ran('du', a => a.some(x => x.indexOf('s') > 0 && x[0] === '-') && a.some(x => /projects/.test(x))) },
                { label: 'Broke it down per subfolder', passed: S.ran('du', a => a.some(x => x[0] === '-' && x.indexOf('h') > 0 && x.indexOf('s') === -1)) }
            ]
        })
    },
    {
        id: 'ix_tar',
        chapter: 'sys',
        title: 'Mission 41: Archives',
        difficulty: 'Advanced',
        reward: 35,
        conceptExplain:
            '<code>tar</code> bundles a whole folder into one compressed file - for backups, for sending, ' +
            'for keeping.<br><br>' +
            '<code>tar -czf backup.tar.gz projects</code> - <strong>c</strong>reate, gzip, ' +
            '<strong>f</strong>ilename.<br>' +
            '<code>tar -tzf backup.tar.gz</code> - <strong>t</strong>ell me what is inside.<br>' +
            '<code>tar -xzf backup.tar.gz</code> - e<strong>x</strong>tract it.<br><br>' +
            'The <code>f</code> always comes last, because the filename follows it.',
        showCode: 'tar -czf backup.tar.gz projects\ntar -tzf backup.tar.gz\ntar -xzf backup.tar.gz',
        showOutput: 'projects',
        goalText:
            'Archive the <code>pets</code> folder into <code>pets-backup.tar.gz</code>, list what is inside ' +
            'the archive, then delete the original <code>pets</code> folder and restore it by extracting the ' +
            'archive. Prove it came back with <code>ls</code>.',
        hint: '<code>tar -czf pets-backup.tar.gz pets</code> &rarr; <code>tar -tzf pets-backup.tar.gz</code> &rarr; <code>rm -r pets</code> &rarr; <code>tar -xzf pets-backup.tar.gz</code> &rarr; <code>ls</code>',
        validate: S => ({
            checks: [
                { label: 'Created pets-backup.tar.gz', passed: S.isFile('pets-backup.tar.gz') },
                { label: 'The archive really holds pets', passed: (S.archiveOf('pets-backup.tar.gz') || []).indexOf('pets') !== -1 },
                { label: 'Listed the contents with -t', passed: S.ran('tar', a => a.some(x => x[0] === '-' && x.indexOf('t') > 0)) },
                { label: 'Deleted the original folder', passed: S.ran('rm', a => a.some(x => /pets$/.test(x))) },
                { label: 'Restored it - pets/turtle-facts.txt is back', passed: S.isFile('pets/turtle-facts.txt') }
            ]
        })
    },
    {
        id: 'ix_boss_2',
        chapter: 'sys',
        title: 'FINAL GAUNTLET II: Ship It',
        difficulty: 'Advanced',
        reward: 80,
        recall: true,
        boss: true,
        conceptExplain:
            '<strong>Everything, in one run.</strong> This is a real working day compressed into six steps: ' +
            'set up an environment, put the work under version control, install a tool, back it up, and ' +
            'push it.<br><br>' +
            'No new commands. Read the checklist as your to-do list and go.<br><br>' +
            'Finish this and you are a <strong>Linux Power User</strong>. ⚡',
        showCode: '(everything you know, in one mission)',
        showOutput: 'Environment. Repository. Package. Archive. Remote. Go.',
        goalText:
            '<strong>1.</strong> Create a conda environment called <code>ship</code> and activate it.<br>' +
            '<strong>2.</strong> Create folder <code>release</code>, enter it, and <code>git init</code>.<br>' +
            '<strong>3.</strong> Write <code>notes.md</code> with any content and commit it with a message.<br>' +
            '<strong>4.</strong> Install <code>cowsay</code> with sudo and make it say something.<br>' +
            '<strong>5.</strong> Archive the release folder as <code>~/release.tar.gz</code>.<br>' +
            '<strong>6.</strong> Add remote <code>origin</code> and push <code>main</code>.',
        hint: '<code>conda create -n ship python=3.11</code> &rarr; <code>conda activate ship</code> &rarr; <code>mkdir release</code> &rarr; <code>cd release</code> &rarr; <code>git init</code> &rarr; <code>echo "v1" &gt; notes.md</code> &rarr; <code>git add .</code> &rarr; <code>git commit -m "release v1"</code> &rarr; <code>sudo apt install cowsay</code> &rarr; <code>cowsay shipped</code> &rarr; <code>cd ..</code> &rarr; <code>tar -czf release.tar.gz release</code> &rarr; <code>cd release</code> &rarr; <code>git remote add origin https://github.com/champ/release.git</code> &rarr; <code>git push -u origin main</code>',
        validate: S => {
            const repo = S.git();
            const commits = S.gitCommits();
            return {
                checks: [
                    { label: '1. Environment ship exists and is active', passed: S.condaEnvs().indexOf('ship') !== -1 && S.condaActive() === 'ship' },
                    { label: '2. release/ is a git repository', passed: S.isDir('release/.git') && !!repo && /release$/.test(repo.root) },
                    { label: '3. notes.md is committed with a message', passed: S.gitTracked('notes.md') && commits.length >= 1 && commits[0].message.length >= 4 },
                    { label: '4. cowsay installed with sudo and used', passed: S.installed('cowsay') && S.sawOutput(/\(oo\)/) },
                    { label: '5. release.tar.gz holds the release folder', passed: (S.archiveOf('release.tar.gz') || []).indexOf('release') !== -1 },
                    { label: '6. Pushed main to origin', passed: !!repo && !!repo.remote && S.sawOutput(/\[new branch\]/) }
                ]
            };
        }
    }
];

/** Seed helper: a folder that is already a git repository, optionally with one commit. */
function lxSeedRepo(home, sh, folder, files, committed) {
    const children = {};
    Object.keys(files).forEach(name => { children[name] = lxFile(files[name]); });
    children['.git'] = lxDir({ HEAD: lxFile('ref: refs/heads/main\n') });
    home.children[folder] = lxDir(children);

    sh.git = {
        root: LX_HOME + '/' + folder,
        branch: 'main',
        branches: { main: [] },
        staged: {},
        snapshot: {},
        remote: null,
        config: {}
    };

    if (committed) {
        sh.git.branches.main.push({
            hash: 'a1b2c3d',
            message: 'first commit',
            files: Object.keys(files),
            when: new Date().toDateString()
        });
        Object.keys(files).forEach(name => { sh.git.snapshot[name] = files[name]; });
    }
}

// --- Chapters and their mile-marker badges ---
const LX_CHAPTERS = [
    // Foundation track
    { id: 'nav', track: 'foundation', name: 'Navigation', badge: { id: 'navigator', icon: '🧭', name: 'Navigator', desc: 'You can find your way anywhere with pwd, ls and cd.' } },
    { id: 'files', track: 'foundation', name: 'Files & Folders', badge: { id: 'file_smith', icon: '🛠️', name: 'File Smith', desc: 'You create, copy, move and delete without fear.' } },
    { id: 'text', track: 'foundation', name: 'Text & Redirects', badge: { id: 'text_whisperer', icon: '📜', name: 'Text Whisperer', desc: 'Reading and writing files is second nature now.' } },
    { id: 'search', track: 'foundation', name: 'Search', badge: { id: 'trail_tracker', icon: '🔎', name: 'Trail Tracker', desc: 'grep, find and wc answer your questions in seconds.' } },
    { id: 'pipes', track: 'foundation', name: 'Pipes & Manuals', badge: { id: 'pipe_plumber', icon: '🔧', name: 'Pipe Plumber', desc: 'You snap small tools together into big ones.' } },
    { id: 'perms', track: 'foundation', name: 'Permissions', badge: { id: 'permission_keeper', icon: '🔐', name: 'Permission Keeper', desc: 'Read, write, execute - you control who gets what.' } },

    // Intermediate track
    { id: 'power', track: 'intermediate', name: 'Superuser & Packages', badge: { id: 'package_handler', icon: '📦', name: 'Package Handler', desc: 'sudo and apt: you install, inspect and remove software.' } },
    { id: 'env', track: 'intermediate', name: 'Shell & Environments', badge: { id: 'env_tamer', icon: '🧪', name: 'Environment Tamer', desc: 'PATH, exported variables and conda environments obey you.' } },
    { id: 'git', track: 'intermediate', name: 'Version Control', badge: { id: 'branch_keeper', icon: '🌿', name: 'Branch Keeper', desc: 'add, commit, branch, push - your work is never lost again.' } },
    { id: 'net', track: 'intermediate', name: 'Networking', badge: { id: 'network_navigator', icon: '🌐', name: 'Network Navigator', desc: 'ping, curl, wget and ip - the network answers to you now.' } },
    { id: 'sys', track: 'intermediate', name: 'Processes & Disks', badge: { id: 'machine_wrangler', icon: '⚙️', name: 'Machine Wrangler', desc: 'Processes, disk space and archives hold no mystery.' } }
];

const LX_TRACKS = [
    { id: 'foundation', name: 'Foundation', blurb: 'The commands you cannot live without.' },
    { id: 'intermediate', name: 'Intermediate', blurb: 'What a working day actually looks like.' }
];

/** Which track a level belongs to, via its chapter. */
function lxTrackOf(level) {
    const chapter = LX_CHAPTERS.filter(c => c.id === level.chapter)[0];
    return chapter ? chapter.track : 'foundation';
}

// --- Achievement badges (earned by how you play, not just what you finish) ---
const LX_ACHIEVEMENTS = [
    { id: 'streak_keeper', icon: '🔥', name: 'Streak Keeper', desc: 'Solved 5 missions in a row without peeking at a hint.' },
    { id: 'memory_master', icon: '🧠', name: 'Memory Master', desc: 'Mastered 8 different commands through repetition.' },
    { id: 'clean_runner', icon: '✨', name: 'Clean Runner', desc: 'Finished 8 missions without a single command error.' }
];

const LX_CROWN_BADGE = { id: 'crown', icon: '👑', name: 'Proficient Linux User', desc: 'Completed every mission of the Foundation track.' };
const LX_POWER_BADGE = { id: 'power_crown', icon: '⚡', name: 'Linux Power User', desc: 'Completed every mission of both tracks - packages, environments, git and all.' };

const LX_ALL_BADGES = LX_CHAPTERS.map(c => c.badge)
    .concat(LX_ACHIEVEMENTS)
    .concat([LX_CROWN_BADGE, LX_POWER_BADGE]);

const LX_FOUNDATION_COUNT = LINUX_LEVELS.filter(l => lxTrackOf(l) === 'foundation').length;

// --- Ranks ---
const LX_RANKS = [
    { min: 0, name: 'Terminal Tourist' },
    { min: 3, name: 'Shell Apprentice' },
    { min: 7, name: 'File Ranger' },
    { min: 12, name: 'Text Wrangler' },
    { min: 17, name: 'Sysadmin-in-Training' },
    { min: LX_FOUNDATION_COUNT, name: 'Proficient Linux User 👑' },
    { min: LX_FOUNDATION_COUNT + 4, name: 'Package Handler' },
    { min: LX_FOUNDATION_COUNT + 9, name: 'Environment Tamer' },
    { min: LX_FOUNDATION_COUNT + 16, name: 'Version Controller' },
    { min: LX_FOUNDATION_COUNT + 20, name: 'Network Navigator' },
    { min: LINUX_LEVELS.length, name: 'Linux Power User ⚡' }
];

// =====================================================================
// 4. GAME STATE
// =====================================================================

const LX_KEYS = {
    completed: 'cc_linux_completed_v1',
    badges: 'cc_linux_badges_v1',
    mastery: 'cc_linux_mastery_v1',
    stats: 'cc_linux_stats_v1',
    wallet: 'cc_wallet_v1'
};

const lxState = {
    levelIndex: 0,
    completed: [],
    badges: [],
    mastery: {},
    stats: { streak: 0, bestStreak: 0, cleanRuns: 0, noHintRuns: 0, hintsUsed: 0 },
    // per-attempt
    hintUsed: false,
    errorCount: 0,
    alreadyDone: false,
    shell: null
};

function lxRead(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
        return fallback;
    }
}

function lxWrite(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
        console.error('Could not save Linux Bootcamp progress', e);
    }
}

function lxLoadProgress() {
    lxState.completed = lxRead(LX_KEYS.completed, []) || [];
    lxState.badges = lxRead(LX_KEYS.badges, []) || [];
    lxState.mastery = lxRead(LX_KEYS.mastery, {}) || {};
    const stats = lxRead(LX_KEYS.stats, null);
    if (stats) lxState.stats = Object.assign(lxState.stats, stats);
}

function lxSaveProgress() {
    lxWrite(LX_KEYS.completed, lxState.completed);
    lxWrite(LX_KEYS.badges, lxState.badges);
    lxWrite(LX_KEYS.mastery, lxState.mastery);
    lxWrite(LX_KEYS.stats, lxState.stats);
}

function lxAwardPoints(amount) {
    if (typeof window.addPoints === 'function') {
        window.addPoints(amount);
        return;
    }
    const wallet = lxRead(LX_KEYS.wallet, { points: 0, lifetimePoints: 0 });
    wallet.points += amount;
    wallet.lifetimePoints += amount;
    lxWrite(LX_KEYS.wallet, wallet);
    const el = document.getElementById('header-points');
    if (el) el.textContent = String(wallet.points);
}

// --- Command mastery: repetition is the reward loop ---
const LX_MASTERY_TIERS = [
    { at: 1, label: 'Learned', pips: 1 },
    { at: 3, label: 'Practiced', pips: 2 },
    { at: 6, label: 'Mastered', pips: 3 }
];

function lxTierFor(count) {
    if (count >= 6) return LX_MASTERY_TIERS[2];
    if (count >= 3) return LX_MASTERY_TIERS[1];
    if (count >= 1) return LX_MASTERY_TIERS[0];
    return null;
}

function lxNoteCommandUse(name) {
    if (!LX_MAN_PAGES[name]) return; // only track real teachable commands
    const before = lxState.mastery[name] || 0;
    const after = before + 1;
    lxState.mastery[name] = after;

    if (before < 6 && after >= 6) {
        lxAwardPoints(10);
        lxToast('🧠', 'Command Mastered: ' + name, 'Six clean uses. +10 bonus points.');
    }
    lxSaveProgress();
    lxRenderRack();
    lxCheckAchievements();
}

function lxMasteredCount() {
    return Object.keys(lxState.mastery).filter(k => lxState.mastery[k] >= 6).length;
}

// =====================================================================
// 5. SESSION HELPERS FOR VALIDATORS
// =====================================================================

function lxSession(sh) {
    const entries = sh.entries;

    const nodeAt = function (path) {
        const abs = path[0] === '/' ? path : LX_HOME + '/' + path;
        return lxGetNode(sh, lxResolve({ fs: sh.fs, cwd: LX_HOME }, abs));
    };

    return {
        cwd: sh.cwd,
        ran: function (name, fn) {
            return entries.some(e => e.segments.some(seg =>
                seg.name === name && (!fn || fn(seg.args, seg, e))));
        },
        ranCount: function (name) {
            let n = 0;
            entries.forEach(e => e.segments.forEach(seg => { if (seg.name === name) n++; }));
            return n;
        },
        manCount: function () {
            const seen = {};
            entries.forEach(e => e.segments.forEach(seg => {
                if (seg.name === 'man' && seg.args[0] && LX_MAN_PAGES[seg.args[0]]) seen[seg.args[0]] = true;
            }));
            return Object.keys(seen).length;
        },
        pipelineOf: function (minSegments, fn) {
            return entries.some(e => e.segments.length >= minSegments && fn(e.segments, e));
        },
        rawMatch: function (rx) {
            return entries.some(e => rx.test(e.raw.trim()));
        },
        rawLines: function () {
            return entries.map(e => e.raw);
        },
        sawOutput: function (rx) {
            return entries.some(e => rx.test(e.out || ''));
        },
        visited: function (path) {
            return sh.visited.indexOf(path) !== -1;
        },
        node: nodeAt,
        isDir: function (p) { const n = nodeAt(p); return !!n && n.type === 'dir'; },
        isFile: function (p) { const n = nodeAt(p); return !!n && n.type === 'file'; },
        read: function (p) { const n = nodeAt(p); return n && n.type === 'file' ? n.content : null; },

        // --- intermediate track ---
        ranAsRoot: function (name, fn) {
            return entries.some(e => e.segments.some(seg =>
                seg.name === name && seg.sudo && (!fn || fn(seg.args, seg, e))));
        },
        installed: function (pkg) { return sh.packages.indexOf(pkg) !== -1; },
        aptUpdated: function () { return !!sh.aptUpdated; },
        envVar: function (name) { return sh.env[name]; },
        condaEnvs: function () { return Object.keys(sh.conda.envs); },
        condaActive: function () { return sh.conda.active; },
        condaHas: function (env, pkg) {
            const list = sh.conda.envs[env] || [];
            return list.some(p => p === pkg || p.indexOf(pkg + '=') === 0);
        },
        git: function () { return sh.git; },
        gitCommits: function () {
            if (!sh.git) return [];
            return sh.git.branches[sh.git.branch] || [];
        },
        gitAllCommits: function () {
            if (!sh.git) return [];
            const all = [];
            Object.keys(sh.git.branches).forEach(b => {
                sh.git.branches[b].forEach(c => { if (all.indexOf(c) === -1) all.push(c); });
            });
            return all;
        },
        gitBranches: function () { return sh.git ? Object.keys(sh.git.branches) : []; },
        gitTracked: function (path) { return !!sh.git && sh.git.snapshot[path] !== undefined; },
        processAlive: function (pid) { return sh.processes.some(p => p.pid === pid); },
        archiveOf: function (path) {
            const n = nodeAt(path);
            return n && n.archive ? Object.keys(n.archive) : null;
        }
    };
}

// =====================================================================
// 6. UI CONTROLLER
// =====================================================================

function lxEscape(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function lxPromptText(sh) {
    let where = sh.cwd;
    if (where === LX_HOME) where = '~';
    else if (where.indexOf(LX_HOME + '/') === 0) where = '~' + where.slice(LX_HOME.length);

    // conda announces itself in the prompt — that is how you know which env you are in
    let envTag = '';
    if (sh.conda && (sh.condaTouched || sh.conda.active !== 'base')) {
        envTag = '(' + sh.conda.active + ') ';
    }
    return envTag + LX_USER + '@' + LX_HOST + ':' + where + '$';
}

function lxPrint(html, cls) {
    const out = document.getElementById('lx-output');
    if (!out) return;
    const line = document.createElement('div');
    line.className = 'lx-line' + (cls ? ' ' + cls : '');
    line.innerHTML = html;
    out.appendChild(line);
    const term = document.getElementById('lx-terminal');
    if (term) term.scrollTop = term.scrollHeight;
}

function lxPrintText(text, cls) {
    if (text === undefined || text === null || text === '') return;
    lxPrint(lxEscape(text.replace(/\n$/, '')), cls);
}

function lxNewShell(level) {
    const fs = lxBuildFs();
    const home = lxGetNode({ fs: fs }, LX_HOME);
    const sh = {
        fs: fs,
        cwd: LX_HOME,
        history: [],
        entries: [],
        visited: [LX_HOME],
        clearScreen: false,

        // --- intermediate track state ---
        env: {
            HOME: LX_HOME,
            USER: LX_USER,
            SHELL: '/bin/bash',
            PATH: '/usr/local/bin:/usr/bin:/bin',
            EDITOR: 'nano',
            LANG: 'en_US.UTF-8'
        },
        packages: ['bash', 'coreutils', 'grep', 'nano', 'git', 'python3', 'tree'],
        aptUpdated: false,
        sudoLectured: false,
        conda: {
            active: 'base',
            envs: { base: ['python=3.11', 'pip'] }
        },
        git: null,
        processes: [
            { pid: 842, cmd: 'bash', cpu: 0.0, time: '00:00:01' },
            { pid: 1337, cmd: 'turtle-render', cpu: 98.4, time: '01:12:40' },
            { pid: 1420, cmd: 'sshd', cpu: 0.0, time: '00:00:00' },
            { pid: 1509, cmd: 'nano notes.txt', cpu: 0.1, time: '00:00:02' }
        ]
    };
    if (level && typeof level.seed === 'function') level.seed(home, sh);
    return sh;
}

function lxLoadLevel(index) {
    const level = LINUX_LEVELS[index];
    if (!level) return;

    lxState.levelIndex = index;
    lxState.alreadyDone = lxState.completed.indexOf(level.id) !== -1;
    lxState.hintUsed = false;
    lxState.errorCount = 0;
    lxState.shell = lxNewShell(level);

    document.getElementById('lx-level-title').innerHTML =
        lxEscape(level.title) +
        ' <span class="difficulty-pill difficulty-' + level.difficulty.toLowerCase() + '">' +
        level.difficulty + '</span>' +
        (level.recall ? ' <span class="lx-recall-pill">Recall</span>' : '');
    document.getElementById('lx-reward-pts').textContent = '+' + level.reward + ' pts';
    document.getElementById('lx-explanation').innerHTML = level.conceptExplain;
    document.getElementById('lx-show-code').textContent = level.showCode;
    document.getElementById('lx-show-output').textContent = level.showOutput;
    document.getElementById('lx-goal').innerHTML = level.goalText;

    const hintText = document.getElementById('lx-hint-text');
    const hintBtn = document.getElementById('lx-hint-btn');
    hintText.innerHTML = level.hint;
    hintText.style.display = 'none';
    hintBtn.textContent = '🔒 Peek Hint (costs bonus)';
    hintBtn.disabled = false;
    hintBtn.classList.remove('used');

    document.getElementById('lx-success').style.display = 'none';
    document.getElementById('lx-output').innerHTML = '';

    lxPrint('<span class="lx-banner">Linux Bootcamp sandbox &mdash; nothing here can break your real computer.</span>', 'lx-sys');
    lxPrint('<span class="lx-sys-dim">Type <b>help</b> for the command list, or <b>man &lt;command&gt;</b> for a manual.</span>', 'lx-sys');
    if (level.boss) {
        lxPrint('<span class="lx-banner-boss">FINAL GAUNTLET &mdash; six steps to the crown. Good luck, champion.</span>', 'lx-sys');
    }

    lxUpdatePrompt();
    lxRunValidation();
    lxRenderLevels();
    lxRenderRank();

    const input = document.getElementById('lx-input');
    if (input) { input.value = ''; input.focus(); }
    document.getElementById('lx-panel-learn').scrollTop = 0;
    document.getElementById('lx-panel-apply').scrollTop = 0;
}

function lxUpdatePrompt() {
    const el = document.getElementById('lx-prompt');
    if (el) el.textContent = lxPromptText(lxState.shell);
}

function lxSubmitCommand(raw) {
    const sh = lxState.shell;
    lxPrint('<span class="lx-echo-prompt">' + lxEscape(lxPromptText(sh)) + '</span> ' +
        '<span class="lx-echo-cmd">' + lxEscape(raw) + '</span>');

    if (!raw.trim()) return;

    const entry = lxExecute(sh, raw);
    sh.entries.push(entry);

    if (sh.clearScreen) {
        sh.clearScreen = false;
        document.getElementById('lx-output').innerHTML = '';
    } else {
        lxPrintText(entry.out, 'lx-stdout');
        lxPrintText(entry.err, 'lx-stderr');
    }

    if (entry.err) lxState.errorCount++;

    lxUpdatePrompt();
    lxRunValidation();
}

function lxRunValidation() {
    const level = LINUX_LEVELS[lxState.levelIndex];
    if (!level) return;

    const S = lxSession(lxState.shell);
    const result = level.validate(S);
    const checks = result.checks || [];
    const passed = checks.length > 0 && checks.every(c => c.passed);

    const list = document.getElementById('lx-checks');
    list.innerHTML = '';
    checks.forEach(c => {
        const el = document.createElement('div');
        el.className = 'lx-check ' + (c.passed ? 'passed' : 'pending');
        el.innerHTML = '<span class="lx-check-bullet">' + (c.passed ? '✓' : '○') + '</span>' +
            '<span class="lx-check-label">' + c.label + '</span>';
        list.appendChild(el);
    });

    const banner = document.getElementById('lx-success');
    if (passed) {
        if (banner.style.display !== 'flex') {
            banner.style.display = 'flex';
            banner.classList.add('lx-fade-in');
            lxCompleteLevel(level);
        }
    } else {
        banner.style.display = 'none';
    }
}

function lxCompleteLevel(level) {
    const isNew = lxState.completed.indexOf(level.id) === -1;
    const cleanRun = lxState.errorCount === 0;
    const noHint = !lxState.hintUsed;

    let total = 0;
    const parts = [];

    if (isNew) {
        lxState.completed.push(level.id);
        total += level.reward;
        parts.push('+' + level.reward + ' mission');

        if (cleanRun) { total += 5; parts.push('+5 clean run'); lxState.stats.cleanRuns++; }
        if (noHint) { total += 5; parts.push('+5 no-hint memory bonus'); lxState.stats.noHintRuns++; }

        if (noHint) {
            lxState.stats.streak++;
            if (lxState.stats.streak > lxState.stats.bestStreak) lxState.stats.bestStreak = lxState.stats.streak;
        } else {
            lxState.stats.streak = 0;
        }

        if (lxState.stats.streak >= 3) {
            const bonus = Math.min(15, lxState.stats.streak * 2);
            total += bonus;
            parts.push('+' + bonus + ' streak x' + lxState.stats.streak);
        }

        lxAwardPoints(total);
        lxSaveProgress();
    } else {
        parts.push('Already completed - replays do not pay twice, but practice still counts.');
    }

    document.getElementById('lx-success-detail').textContent = parts.join('  •  ');

    const nextBtn = document.getElementById('lx-next-btn');
    nextBtn.textContent = lxState.levelIndex < LINUX_LEVELS.length - 1 ? 'Next Mission ➔' : 'Claim Your Crown 👑';

    lxRenderLevels();
    lxRenderRank();
    lxRenderStreak();
    lxConfetti();
    lxCheckBadges(isNew);
}

// --- Badges ---
function lxHasBadge(id) {
    return lxState.badges.indexOf(id) !== -1;
}

function lxGrantBadge(badge) {
    if (lxHasBadge(badge.id)) return false;
    lxState.badges.push(badge.id);
    lxSaveProgress();
    lxRenderBadges();
    lxToast(badge.icon, 'Badge Unlocked: ' + badge.name, badge.desc);
    lxAwardPoints(25);
    return true;
}

function lxCheckBadges(justCompletedNew) {
    LX_CHAPTERS.forEach(ch => {
        const levels = LINUX_LEVELS.filter(l => l.chapter === ch.id);
        const done = levels.every(l => lxState.completed.indexOf(l.id) !== -1);
        if (done) lxGrantBadge(ch.badge);
    });

    lxCheckAchievements();

    const foundationDone = LINUX_LEVELS
        .filter(l => lxTrackOf(l) === 'foundation')
        .every(l => lxState.completed.indexOf(l.id) !== -1);
    const allDone = LINUX_LEVELS.every(l => lxState.completed.indexOf(l.id) !== -1);

    // The crown is for finishing the foundation. The lightning is for finishing everything.
    if (foundationDone) {
        const newCrown = lxGrantBadge(LX_CROWN_BADGE);
        if (newCrown) lxShowCrown('crown');
    }
    if (allDone) {
        const newPower = lxGrantBadge(LX_POWER_BADGE);
        if (newPower || (justCompletedNew && foundationDone)) lxShowCrown('power');
    }
}

function lxCheckAchievements() {
    if (lxState.stats.bestStreak >= 5) lxGrantBadge(LX_ACHIEVEMENTS[0]);
    if (lxMasteredCount() >= 8) lxGrantBadge(LX_ACHIEVEMENTS[1]);
    if (lxState.stats.cleanRuns >= 8) lxGrantBadge(LX_ACHIEVEMENTS[2]);
}

let lxToastTimer = null;
function lxToast(icon, name, desc) {
    const toast = document.getElementById('lx-badge-toast');
    if (!toast) return;
    document.getElementById('lx-badge-toast-icon').textContent = icon;
    document.getElementById('lx-badge-toast-name').textContent = name;
    document.getElementById('lx-badge-toast-desc').textContent = desc || '';
    toast.classList.add('show');
    clearTimeout(lxToastTimer);
    lxToastTimer = setTimeout(() => { toast.classList.remove('show'); }, 4200);
}

function lxShowCrown(kind) {
    const overlay = document.getElementById('lx-crown-overlay');
    if (!overlay) return;

    const isPower = kind === 'power';
    const card = overlay.querySelector('.lx-crown-card');
    if (card) card.classList.toggle('is-power', isPower);
    document.getElementById('lx-crown-icon').textContent = isPower ? '⚡' : '👑';
    document.getElementById('lx-crown-title').textContent = isPower ? 'Linux Power User' : 'Proficient Linux User';
    document.getElementById('lx-crown-quote').textContent = isPower
        ? '"Packages, environments, version control. You can be handed a strange machine now, and make it yours."'
        : '"The terminal is not scary. It is just waiting for your next command."';

    let name = 'Coder Turtle';
    try {
        if (typeof window.getProfile === 'function') name = window.getProfile().displayName || name;
    } catch (e) { /* profile is optional */ }
    document.getElementById('lx-crown-name').textContent = name;

    const doneCount = lxState.completed.length;
    const target = isPower ? LINUX_LEVELS.length : LX_FOUNDATION_COUNT;
    const stats = [
        [isPower ? 'Missions completed' : 'Foundation missions', Math.min(doneCount, target) + '/' + target],
        ['Badges earned', lxState.badges.length + '/' + LX_ALL_BADGES.length],
        ['Commands mastered', lxMasteredCount()],
        ['Best no-hint streak', lxState.stats.bestStreak],
        ['Clean runs', lxState.stats.cleanRuns]
    ];
    document.getElementById('lx-crown-stats').innerHTML = stats
        .map(s => '<div class="lx-crown-stat"><span>' + s[0] + '</span><b>' + s[1] + '</b></div>')
        .join('');

    overlay.classList.add('show');
    lxConfetti();
    setTimeout(lxConfetti, 900);
}

// --- Sidebar rendering ---
function lxRenderLevels() {
    const list = document.getElementById('lx-levels');
    if (!list) return;
    list.innerHTML = '';

    LX_TRACKS.forEach(track => {
        const trackLevels = LINUX_LEVELS.filter(l => lxTrackOf(l) === track.id);
        const trackDone = trackLevels.filter(l => lxState.completed.indexOf(l.id) !== -1).length;

        const banner = document.createElement('div');
        banner.className = 'lx-track-head' + (trackDone === trackLevels.length ? ' complete' : '');
        banner.innerHTML = '<span class="lx-track-name">' + track.name + '</span>' +
            '<span class="lx-track-count">' + trackDone + '/' + trackLevels.length + '</span>' +
            '<span class="lx-track-blurb">' + track.blurb + '</span>';
        list.appendChild(banner);

        LX_CHAPTERS.filter(c => c.track === track.id).forEach(ch => renderChapter(ch));
    });

    function renderChapter(ch) {
        const levels = LINUX_LEVELS.filter(l => l.chapter === ch.id);
        const doneCount = levels.filter(l => lxState.completed.indexOf(l.id) !== -1).length;

        const head = document.createElement('div');
        head.className = 'lx-chapter-head';
        head.innerHTML = '<span class="lx-chapter-icon' + (doneCount === levels.length ? ' earned' : '') + '">' +
            ch.badge.icon + '</span>' +
            '<span class="lx-chapter-name">' + ch.name + '</span>' +
            '<span class="lx-chapter-count">' + doneCount + '/' + levels.length + '</span>';
        list.appendChild(head);

        levels.forEach(level => {
            const idx = LINUX_LEVELS.indexOf(level);
            const item = document.createElement('div');
            const isDone = lxState.completed.indexOf(level.id) !== -1;
            item.className = 'lx-level-item' + (idx === lxState.levelIndex ? ' active' : '') + (isDone ? ' done' : '');
            item.innerHTML = '<span class="lx-level-icon">' + (isDone ? '✅' : (level.boss ? '👑' : '▸')) + '</span>' +
                '<span class="lx-level-name">' +
                lxEscape(level.title.replace(/^(Mission \d+: |Recall Drill \d+: |FINAL GAUNTLET( II)?: )/, '')) +
                '</span>' +
                '<span class="lx-level-reward">' + level.reward + '</span>';
            item.onclick = () => {
                const url = window.location.pathname + '?mission=' + (idx + 1);
                window.history.pushState({ path: url }, '', url);
                lxLoadLevel(idx);
            };
            list.appendChild(item);
        });
    }

    const certHead = document.createElement('div');
    certHead.className = 'lx-track-head';
    certHead.innerHTML = '<span class="lx-track-name">Certification</span>' +
        '<span class="lx-track-blurb">Straight at the LPI exams. Pop quizzes reuse earlier objectives.</span>';
    list.appendChild(certHead);

    [
        ['lpic1', 'LPIC-1', 'Exams 101-500 and 102-500'],
        ['lpic2', 'LPIC-2', 'Exams 201-450 and 202-450'],
        ['lpic3-303', 'LPIC-3 Security', 'Exam 303-300. One specialty is enough once LPIC-2 is held.'],
        ['lpic3-305', 'LPIC-3 Virtualization', 'Exam 305-300. One specialty is enough once LPIC-2 is held.']
    ].forEach(row => {
        const item = document.createElement('div');
        item.className = 'lx-level-item';
        item.title = row[2];
        item.innerHTML = '<span class="lx-level-icon">▸</span><span class="lx-level-name">' + row[1] + '</span>';
        item.onclick = () => {
            if (window.lpicOpen) window.lpicOpen(row[0]);
        };
        list.appendChild(item);
    });
}

function lxRenderBadges() {
    const shelf = document.getElementById('lx-badges');
    if (!shelf) return;
    shelf.innerHTML = '';

    LX_ALL_BADGES.forEach(b => {
        const earned = lxHasBadge(b.id);
        const el = document.createElement('div');
        el.className = 'lx-badge' + (earned ? ' earned' : '') +
            (b.id === 'crown' ? ' crown' : '') + (b.id === 'power_crown' ? ' power' : '');
        el.title = b.name + (earned ? ' — ' + b.desc : ' — locked: ' + b.desc);
        el.innerHTML = '<span class="lx-badge-icon">' + (earned ? b.icon : '🔒') + '</span>' +
            '<span class="lx-badge-name">' + b.name + '</span>';
        shelf.appendChild(el);
    });

    const count = document.getElementById('lx-badge-count');
    if (count) count.textContent = lxState.badges.length + '/' + LX_ALL_BADGES.length;
}

function lxRenderRack() {
    const rack = document.getElementById('lx-rack');
    if (!rack) return;
    rack.innerHTML = '';

    const names = Object.keys(lxState.mastery).filter(n => lxState.mastery[n] > 0)
        .sort((a, b) => lxState.mastery[b] - lxState.mastery[a]);

    if (!names.length) {
        rack.innerHTML = '<p class="lx-rack-empty">Run your first command to start filling the rack.</p>';
    }

    names.forEach(name => {
        const count = lxState.mastery[name];
        const tier = lxTierFor(count);
        const el = document.createElement('div');
        el.className = 'lx-rack-item tier-' + tier.pips;
        el.title = name + ' — used ' + count + ' times (' + tier.label + ')';
        el.innerHTML = '<code>' + name + '</code>' +
            '<span class="lx-pips">' +
            [1, 2, 3].map(p => '<i class="' + (p <= tier.pips ? 'on' : '') + '"></i>').join('') +
            '</span>';
        rack.appendChild(el);
    });

    const rc = document.getElementById('lx-rack-count');
    if (rc) rc.textContent = lxMasteredCount() + ' mastered';
}

function lxRenderRank() {
    const done = lxState.completed.length;
    let rank = LX_RANKS[0];
    LX_RANKS.forEach(r => { if (done >= r.min) rank = r; });

    const label = document.getElementById('lx-rank');
    if (label) label.textContent = 'Rank: ' + rank.name + '  (' + done + '/' + LINUX_LEVELS.length + ')';

    const fill = document.getElementById('lx-rank-fill');
    if (fill) fill.style.width = Math.round((done / LINUX_LEVELS.length) * 100) + '%';
}

function lxRenderStreak() {
    const el = document.getElementById('lx-streak-count');
    if (el) el.textContent = String(lxState.stats.streak);
    const wrap = document.getElementById('lx-streak');
    if (wrap) wrap.classList.toggle('hot', lxState.stats.streak >= 3);
}

// --- Terminal input wiring ---
function lxSetupTerminal() {
    const input = document.getElementById('lx-input');
    const term = document.getElementById('lx-terminal');
    if (!input || !term) return;

    let histIndex = -1;

    term.addEventListener('click', () => { input.focus(); });

    input.addEventListener('keydown', e => {
        const sh = lxState.shell;

        if (e.key === 'Enter') {
            const raw = input.value;
            input.value = '';
            histIndex = -1;
            lxSubmitCommand(raw);
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!sh.history.length) return;
            if (histIndex === -1) histIndex = sh.history.length - 1;
            else if (histIndex > 0) histIndex--;
            input.value = sh.history[histIndex];
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (histIndex === -1) return;
            if (histIndex < sh.history.length - 1) {
                histIndex++;
                input.value = sh.history[histIndex];
            } else {
                histIndex = -1;
                input.value = '';
            }
            return;
        }

        if (e.key === 'Tab') {
            e.preventDefault();
            lxAutocomplete(input);
            return;
        }

        if (e.key === 'l' && e.ctrlKey) {
            e.preventDefault();
            document.getElementById('lx-output').innerHTML = '';
        }
    });
}

function lxAutocomplete(input) {
    const sh = lxState.shell;
    const value = input.value;
    const parts = value.split(' ');
    const fragment = parts[parts.length - 1];

    let candidates;
    if (parts.length === 1) {
        candidates = Object.keys(LX_COMMANDS).filter(c => c.indexOf(fragment) === 0);
    } else {
        // complete a path relative to the fragment's folder
        const slash = fragment.lastIndexOf('/');
        const dirPart = slash === -1 ? '' : fragment.slice(0, slash + 1);
        const namePart = slash === -1 ? fragment : fragment.slice(slash + 1);
        const node = lxGetNode(sh, lxResolve(sh, dirPart || '.'));
        if (!node || node.type !== 'dir') return;
        candidates = Object.keys(node.children)
            .filter(n => n.indexOf(namePart) === 0)
            .map(n => dirPart + n + (node.children[n].type === 'dir' ? '/' : ''));
    }

    if (!candidates.length) return;
    if (candidates.length === 1) {
        parts[parts.length - 1] = candidates[0];
        input.value = parts.join(' ');
        return;
    }
    lxPrint('<span class="lx-sys-dim">' + lxEscape(candidates.join('  ')) + '</span>');
}

// --- Confetti ---
function lxConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    canvas.width = canvas.parentElement.offsetWidth || window.innerWidth;
    canvas.height = canvas.parentElement.offsetHeight || window.innerHeight;
    const ctx = canvas.getContext('2d');

    const colors = ['#22c55e', '#38bdf8', '#a855f7', '#f59e0b', '#ef4444', '#e2e8f0'];
    const particles = [];
    for (let i = 0; i < 120; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 5 + 3,
            speedX: Math.random() * 4 - 2,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 6 - 3
        });
    }

    let frame;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = 0;
        particles.forEach(p => {
            if (p.y < canvas.height) {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;
                active++;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation * Math.PI / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            }
        });
        if (active > 0) frame = requestAnimationFrame(animate);
        else { cancelAnimationFrame(frame); ctx.clearRect(0, 0, canvas.width, canvas.height); }
    }
    animate();
}

// --- Boot ---
function lxInit() {
    // This file doubles as a curriculum source for The Hare, which loads it
    // purely for LINUX_LEVELS. Bail out when the terminal isn't on the page.
    if (!document.getElementById('lx-input')) return;

    lxLoadProgress();

    const params = new URLSearchParams(window.location.search);
    const missionParam = params.get('mission');
    let start = 0;
    if (missionParam) {
        const idx = parseInt(missionParam, 10) - 1;
        if (idx >= 0 && idx < LINUX_LEVELS.length) start = idx;
    } else {
        for (let i = 0; i < LINUX_LEVELS.length; i++) {
            if (lxState.completed.indexOf(LINUX_LEVELS[i].id) === -1) { start = i; break; }
        }
    }

    lxSetupTerminal();
    lxRenderBadges();
    lxRenderRack();
    lxRenderStreak();
    lxLoadLevel(start);

    document.getElementById('lx-next-btn').addEventListener('click', () => {
        if (lxState.levelIndex < LINUX_LEVELS.length - 1) {
            const next = lxState.levelIndex + 1;
            const url = window.location.pathname + '?mission=' + (next + 1);
            window.history.pushState({ path: url }, '', url);
            lxLoadLevel(next);
        } else {
            lxShowCrown('power');
        }
    });

    document.getElementById('lx-hint-btn').addEventListener('click', () => {
        const hint = document.getElementById('lx-hint-text');
        const btn = document.getElementById('lx-hint-btn');
        if (hint.style.display === 'block') {
            hint.style.display = 'none';
            btn.textContent = lxState.hintUsed ? '👀 Hide Hint' : '🔒 Peek Hint (costs bonus)';
            return;
        }
        if (!lxState.hintUsed) {
            lxState.hintUsed = true;
            lxState.stats.hintsUsed++;
            lxState.stats.streak = 0;
            lxSaveProgress();
            lxRenderStreak();
        }
        hint.style.display = 'block';
        btn.textContent = '👀 Hide Hint';
        btn.classList.add('used');
    });

    document.getElementById('lx-reset-btn').addEventListener('click', () => {
        lxLoadLevel(lxState.levelIndex);
        lxPrint('<span class="lx-sys-dim">Sandbox reset. Your badges and points are safe.</span>', 'lx-sys');
    });

    document.getElementById('lx-crown-close').addEventListener('click', () => {
        document.getElementById('lx-crown-overlay').classList.remove('show');
    });

    window.addEventListener('popstate', () => {
        const p = new URLSearchParams(window.location.search).get('mission');
        const idx = p ? parseInt(p, 10) - 1 : 0;
        if (idx >= 0 && idx < LINUX_LEVELS.length) lxLoadLevel(idx);
    });
}

window.addEventListener('DOMContentLoaded', lxInit);
