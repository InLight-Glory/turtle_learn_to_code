/**
 * THE HARE — bridge to the turtle side
 *
 * The Hare does NOT own any curriculum. Every concept it throws at you is pulled
 * live from the slow side of the site:
 *
 *   ../data.js      -> DATA_CHALLENGES   (Turtle Code challenges)
 *   ../markdown.js  -> MARKDOWN_LEVELS   (Markdown Academy)
 *   ../linux.js     -> LINUX_LEVELS      (Linux Bootcamp)
 *   ../svg.js       -> SVG_LEVELS        (SVG Workshop)
 *
 * Edit a lesson over there and the nightmare updates itself. What lives HERE is
 * only the interrogation: questions keyed by the turtle side's own concept ids.
 * A concept with no questions yet is simply skipped, so the two sides can never
 * drift out of sync — they can only differ in coverage.
 */

// =====================================================================
// Where the concepts come from
// =====================================================================

/**
 * The turtle side declares its curricula with `const`, which does NOT put them on
 * window. Those scripts load before this one, so the bare bindings are reachable —
 * `typeof` keeps it safe if a source file is ever missing.
 */
const HARE_SOURCES = {
    turtle: {
        home: '../challenge.html',
        levels: function () {
            const all = (window.ALL_DATA && window.ALL_DATA.challenges) || {};
            return Object.keys(all).map(id => ({
                id: id,
                title: all[id].title,
                explain: all[id].learningObjective || all[id].goal || ''
            }));
        }
    },
    markdown: {
        home: '../markdown.html',
        levels: function () {
            const src = typeof MARKDOWN_LEVELS !== 'undefined' ? MARKDOWN_LEVELS : [];
            return src.map(l => ({
                id: l.id, title: l.title, explain: l.conceptExplain, code: l.showCode
            }));
        }
    },
    linux: {
        home: '../linux.html',
        levels: function () {
            const src = typeof LINUX_LEVELS !== 'undefined' ? LINUX_LEVELS : [];
            return src.map(l => ({
                id: l.id, title: l.title, explain: l.conceptExplain, code: l.showCode
            }));
        }
    },
    svg: {
        home: '../svg.html',
        levels: function () {
            const src = typeof SVG_LEVELS !== 'undefined' ? SVG_LEVELS : [];
            return src.map(l => ({
                id: l.id, title: l.title, explain: l.conceptExplain, code: l.showCode
            }));
        }
    }
};

const HARE_DOORS = [
    { id: 'turtle', source: 'turtle', name: 'Turtle Code', tease: 'The one you think you know.', accent: 'brown' },
    { id: 'markdown', source: 'markdown', name: 'Markdown', tease: 'The plainest door. That should worry you.', accent: 'white' },
    { id: 'linux', source: 'linux', name: 'Linux', tease: 'A green cursor blinks in the dark.', accent: 'green' },
    { id: 'svg', source: 'svg', name: 'SVG', tease: 'Shapes move when you blink.', accent: 'pink' }
];

// =====================================================================
// The interrogation — keyed by the turtle side's concept ids
//
//   mc   : options[] with a = index of the correct option
//   fill : a = accepted answers (compared loosely: lowercase, quotes unified,
//          whitespace collapsed, trailing semicolon dropped)
//   code : optional snippet override when the source lesson has none
// =====================================================================

const HARE_QUESTIONS = {

    // ---------------- Turtle Code (../data.js) ----------------
    // The site's own dialect: forward(n) turn(d) penUp() penDown() setColor(c)
    // repeat n { }   if (cond) { } else { }   function name(p) { }   var x = 5
    K_S1C1: {
        code: 'forward(100)',
        qs: [
            { type: 'mc', q: 'Which line moves the turtle 100 steps?', options: ['forward(100)', 'move(100)', 'forward 100', 'go forward 100'], a: 0 },
            { type: 'fill', q: 'Move the turtle <code>50</code> steps forward.', a: ['forward(50)'] },
            { type: 'mc', q: 'What goes inside the brackets of <code>forward()</code>?', options: ['how far to move', 'the direction', 'the color', 'the angle'], a: 0 }
        ]
    },
    K_S1C2: {
        code: 'turn(90)\nforward(100)',
        qs: [
            { type: 'mc', q: 'Which turns the turtle 90 degrees?', options: ['turn(90)', 'rotate(90)', 'turn 90', 'angle(90)'], a: 0 },
            { type: 'mc', q: 'What does <code>turn(-90)</code> do?', options: ['turns the other way', 'moves backwards', 'nothing', 'turns twice'], a: 0 },
            { type: 'fill', q: 'Turn the turtle <code>45</code> degrees.', a: ['turn(45)'] }
        ]
    },
    K_S1C7: {
        code: 'forward(50)\nturn(90)\nforward(50)\nturn(-90)',
        qs: [
            { type: 'mc', q: 'In a staircase pattern, why does <code>turn(-90)</code> follow <code>turn(90)</code>?', options: ['to face forward again', 'to draw twice', 'to lift the pen', 'to go faster'], a: 0 },
            { type: 'mc', q: 'How many turns are in one stair step above?', options: ['2', '1', '4', '0'], a: 0 }
        ]
    },
    G1_C5: {
        code: 'penUp()\nforward(50)\npenDown()',
        qs: [
            { type: 'mc', q: 'Which lets the turtle move WITHOUT drawing?', options: ['penUp()', 'penDown()', 'stop()', 'hide()'], a: 0 },
            { type: 'mc', q: 'What must you call to start drawing again?', options: ['penDown()', 'penUp()', 'draw()', 'setColor()'], a: 0 },
            { type: 'fill', q: 'Lift the pen so the turtle stops drawing.', a: ['penup()'] }
        ]
    },
    G1_C6: {
        code: 'setColor(red)\nforward(100)',
        qs: [
            { type: 'mc', q: 'Which command changes the trail colour?', options: ['setColor(red)', 'color(red)', 'setPen(red)', 'fill(red)'], a: 0 },
            { type: 'mc', q: 'When does the new colour take effect?', options: ['on every line drawn after it', 'on lines already drawn', 'only at the end', 'never'], a: 0 }
        ]
    },
    G2_C1: {
        code: 'repeat 4 {\n  forward(100)\n  turn(90)\n}',
        qs: [
            { type: 'mc', q: 'Which repeats a block four times?', options: ['repeat 4 { }', 'for i in 4 { }', 'loop(4)', 'while 4 { }'], a: 0 },
            { type: 'mc', q: 'What shape does <code>repeat 4 { forward(100) turn(90) }</code> draw?', options: ['a square', 'a triangle', 'a line', 'a circle'], a: 0 },
            { type: 'mc', q: 'What must wrap the lines you want repeated?', options: ['curly braces { }', 'round brackets ( )', 'square brackets [ ]', 'quotes'], a: 0 }
        ]
    },
    G2_C3: {
        code: 'repeat 5 {\n  forward(80)\n  turn(72)\n}',
        qs: [
            { type: 'mc', q: 'What angle turns a 5-sided shape? (360 / 5)', options: ['72', '90', '60', '45'], a: 0 },
            { type: 'mc', q: 'What angle does a triangle need? (360 / 3)', options: ['120', '60', '90', '180'], a: 0 },
            { type: 'mc', q: 'The turns of any closed shape add up to...', options: ['360', '180', '90', '100'], a: 0 }
        ]
    },
    G3_C1: {
        code: 'function box() {\n  repeat 4 { forward(50) turn(90) }\n}\nbox()',
        qs: [
            { type: 'mc', q: 'Which DEFINES a function called <code>box</code>?', options: ['function box() { }', 'def box() { }', 'box = function { }', 'new box() { }'], a: 0 },
            { type: 'mc', q: 'How do you RUN a function you defined called <code>box</code>?', options: ['box()', 'run box', 'call box', 'function box'], a: 0 },
            { type: 'mc', q: 'Why bother with functions?', options: ['reuse code without repeating it', 'they run faster', 'they use less colour', 'they are required'], a: 0 }
        ]
    },
    G3_C2: {
        code: 'function box(size) {\n  repeat 4 { forward(size) turn(90) }\n}\nbox(50)',
        qs: [
            { type: 'mc', q: 'With <code>function box(size)</code>, what does <code>box(50)</code> draw?', options: ['a square with 50-step sides', 'fifty squares', 'a 50 degree turn', 'nothing'], a: 0 },
            { type: 'mc', q: 'What is <code>size</code> called in <code>function box(size)</code>?', options: ['a parameter', 'a loop', 'a comment', 'a colour'], a: 0 }
        ]
    },
    G4_C1: {
        code: 'var len = 100\nforward(len)',
        qs: [
            { type: 'mc', q: 'Which creates a variable holding 100?', options: ['var len = 100', 'len := 100', 'set len 100', 'variable len = 100'], a: 0 },
            { type: 'mc', q: 'After <code>var len = 100</code>, what does <code>forward(len)</code> do?', options: ['moves 100 steps', 'moves 1 step', 'errors', 'moves len steps as text'], a: 0 }
        ]
    },
    G4_C3: {
        code: 'var len = 50\nvar len = len + 10',
        qs: [
            { type: 'mc', q: 'After <code>var len = 50</code> then <code>var len = len + 10</code>, what is <code>len</code>?', options: ['60', '50', '10', 'error'], a: 0 },
            { type: 'mc', q: 'Which line makes a spiral grow each loop?', options: ['var len = len + 10', 'var len = 10', 'forward(10)', 'turn(len)'], a: 0 }
        ]
    },
    G5_C3: {
        code: 'if (x > 100) {\n  setColor(red)\n} else {\n  setColor(green)\n}',
        qs: [
            { type: 'mc', q: 'When does the <code>else</code> block run?', options: ['when the condition is false', 'always', 'never', 'when the condition is true'], a: 0 },
            { type: 'mc', q: 'With <code>x = 40</code> and the rule above, what colour is set?', options: ['green', 'red', 'both', 'none'], a: 0 },
            { type: 'mc', q: 'What wraps the condition of an <code>if</code>?', options: ['round brackets ( )', 'curly braces { }', 'quotes', 'nothing'], a: 0 }
        ]
    },
    G6_C1: {
        code: 'repeat 3 {\n  repeat 4 { forward(10) }\n}',
        qs: [
            { type: 'mc', q: 'How many <code>forward(10)</code> moves does the code above run?', options: ['12', '7', '4', '3'], a: 0 },
            { type: 'mc', q: 'A loop inside a loop is called...', options: ['a nested loop', 'a double loop', 'a recursion', 'a branch'], a: 0 }
        ]
    },
    G10_C1: {
        code: 'colors = [red, blue, green]',
        qs: [
            { type: 'mc', q: 'What does a list let you store?', options: ['many values in order', 'one value', 'only numbers', 'only colours'], a: 0 },
            { type: 'mc', q: 'Which position number is the FIRST item in a list?', options: ['0', '1', '-1', 'first'], a: 0 }
        ]
    },
    G11_C1: {
        code: 'function branch(size) {\n  forward(size)\n  branch(size - 10)\n}',
        qs: [
            { type: 'mc', q: 'What makes a function recursive?', options: ['it calls itself', 'it uses a loop', 'it has parameters', 'it returns nothing'], a: 0 },
            { type: 'mc', q: 'What must every recursion have or it never stops?', options: ['a stopping condition', 'a colour', 'a loop', 'two parameters'], a: 0 }
        ]
    },

    // ---------------- Markdown (../markdown.js) ----------------
    md_level_1: {
        qs: [
            { type: 'mc', q: 'Which makes a level-2 heading?', options: ['## Section', '# Section', '**Section**', '2# Section'], a: 0 },
            { type: 'mc', q: 'What must follow the # symbols?', options: ['a space', 'a colon', 'a dash', 'nothing'], a: 0 },
            { type: 'fill', q: 'Write a level-1 heading that says <code>Hare</code>.', a: ['# hare'] }
        ]
    },
    md_level_2: {
        qs: [
            { type: 'mc', q: 'Which makes text BOLD?', options: ['**text**', '*text*', '#text#', '__|text|__'], a: 0 },
            { type: 'mc', q: 'What does <code>*fast*</code> produce?', options: ['italic fast', 'bold fast', 'a bullet', 'code'], a: 0 },
            { type: 'fill', q: 'Make the word <code>run</code> bold.', a: ['**run**'] }
        ]
    },
    md_level_3: {
        qs: [
            { type: 'mc', q: 'Which starts a bullet item?', options: ['- item', '1 item', '> item', '. item'], a: 0 },
            { type: 'mc', q: 'What is required after the dash?', options: ['a space', 'a dot', 'a bracket', 'a tab only'], a: 0 }
        ]
    },
    md_level_4: {
        qs: [
            { type: 'mc', q: 'Which is a correct link?', options: ['[Home](site.com)', '(Home)[site.com]', '<Home>site.com', 'link:Home=site.com'], a: 0 },
            { type: 'mc', q: 'What goes in the SQUARE brackets?', options: ['the text you see', 'the address', 'the title', 'the image'], a: 0 },
            { type: 'fill', q: 'Link the text <code>Go</code> to <code>site.com</code>.', a: ['[go](site.com)'] }
        ]
    },
    md_level_5: {
        qs: [
            { type: 'mc', q: 'What turns a link into an image?', options: ['a ! in front', 'a # in front', 'img: in front', 'double brackets'], a: 0 },
            { type: 'mc', q: 'What is the text inside <code>[ ]</code> of an image called?', options: ['alt text', 'caption', 'title', 'source'], a: 0 }
        ]
    },
    md_level_6: {
        qs: [
            { type: 'mc', q: 'How do you mark code INSIDE a sentence?', options: ['wrap it in backticks', 'wrap it in stars', 'indent one space', 'use < >'], a: 0 },
            { type: 'mc', q: 'How many backticks open a code BLOCK?', options: ['3', '1', '2', '4'], a: 0 },
            { type: 'mc', q: 'What goes right after the opening fence?', options: ['the language name', 'the file name', 'a heading', 'nothing ever'], a: 0 }
        ]
    },
    md_level_7: {
        qs: [
            { type: 'mc', q: 'Which character starts a blockquote?', options: ['>', '<', '|', '"'], a: 0 },
            { type: 'mc', q: 'Which draws a horizontal divider line?', options: ['---', '-', '===', '___x___'], a: 0 },
            { type: 'mc', q: 'Where must the quote marker go?', options: ['at the start of the line', 'at the end', 'both ends', 'anywhere'], a: 0 }
        ]
    },
    md_level_8: {
        qs: [
            { type: 'mc', q: 'What separates table columns?', options: ['|', ',', 'tab', ';'], a: 0 },
            { type: 'mc', q: 'Which row splits the header from the body?', options: ['|---|---|', '|===|===|', '|+++|+++|', 'no row is needed'], a: 0 }
        ]
    },
    md_level_9: {
        qs: [
            { type: 'mc', q: 'Which shows a TICKED checkbox?', options: ['- [x] done', '- [ ] done', '- (x) done', '* {x} done'], a: 0 },
            { type: 'mc', q: 'What must come before the brackets?', options: ['a dash and a space', 'a number', 'a hash', 'nothing'], a: 0 }
        ]
    },
    md_level_10: {
        qs: [
            { type: 'mc', q: 'Which makes a numbered list?', options: ['1. first', '1) first', '(1) first', '#1 first'], a: 0 },
            { type: 'mc', q: 'What separates the number from the text?', options: ['a dot and a space', 'a colon', 'a dash', 'a bracket'], a: 0 }
        ]
    },

    // ---------------- Linux (../linux.js) ----------------
    lx_pwd: {
        qs: [
            { type: 'mc', q: 'Which command prints the folder you are standing in?', options: ['pwd', 'ls', 'cd', 'dir'], a: 0 },
            { type: 'mc', q: 'What does <code>whoami</code> print?', options: ['your user name', 'your folder', 'the time', 'the file list'], a: 0 }
        ]
    },
    lx_ls: {
        qs: [
            { type: 'mc', q: 'Which flag makes <code>ls</code> show HIDDEN files?', options: ['-a', '-h', '-l', '-r'], a: 0 },
            { type: 'mc', q: 'Which flag shows permissions and sizes?', options: ['-l', '-a', '-p', '-s'], a: 0 },
            { type: 'fill', q: 'List files in the long format.', a: ['ls -l'] }
        ]
    },
    lx_cd: {
        qs: [
            { type: 'mc', q: 'What does <code>cd ..</code> do?', options: ['goes up one folder', 'goes home', 'lists files', 'deletes a folder'], a: 0 },
            { type: 'mc', q: 'Which takes you home from anywhere?', options: ['cd ~', 'cd .', 'cd --', 'home'], a: 0 }
        ]
    },
    lx_mkdir: {
        qs: [
            { type: 'mc', q: 'Which builds <code>a/b/c</code> in ONE command?', options: ['mkdir -p a/b/c', 'mkdir a/b/c', 'mkdir -r a/b/c', 'touch -p a/b/c'], a: 0 },
            { type: 'fill', q: 'Make a folder called <code>lab</code>.', a: ['mkdir lab'] }
        ]
    },
    lx_touch: {
        qs: [
            { type: 'mc', q: 'Which creates an empty file?', options: ['touch a.txt', 'mkdir a.txt', 'new a.txt', 'cat a.txt'], a: 0 },
            { type: 'mc', q: 'What does <code>touch a.txt b.txt</code> do?', options: ['creates both files', 'creates one file', 'copies a to b', 'errors'], a: 0 }
        ]
    },
    lx_cpmv: {
        qs: [
            { type: 'mc', q: 'Which RENAMES a file?', options: ['mv old.txt new.txt', 'cp old.txt new.txt', 'rename old.txt', 'ren old new'], a: 0 },
            { type: 'mc', q: 'Which flag copies a whole folder?', options: ['-r', '-a', '-f', '-d'], a: 0 },
            { type: 'mc', q: 'After <code>cp a.txt b.txt</code>, how many files exist?', options: ['2', '1', '0', '3'], a: 0 }
        ]
    },
    lx_rm: {
        qs: [
            { type: 'mc', q: 'Which deletes a FOLDER and everything inside?', options: ['rm -r junk', 'rm junk', 'del junk', 'rmdir -f junk'], a: 0 },
            { type: 'mc', q: 'Where do deleted files go?', options: ['nowhere - they are gone', 'the trash', 'the home folder', '/tmp'], a: 0 }
        ]
    },
    lx_echo: {
        qs: [
            { type: 'mc', q: 'What does <code>echo "hi" &gt; hi.txt</code> do?', options: ['writes hi into hi.txt', 'prints hi on screen', 'reads hi.txt', 'renames hi.txt'], a: 0 },
            { type: 'mc', q: 'What happens to whatever was already in that file?', options: ['it is erased', 'it is kept', 'it is copied', 'nothing happens'], a: 0 }
        ]
    },
    lx_cat: {
        qs: [
            { type: 'mc', q: 'Which prints a whole file to the screen?', options: ['cat notes.txt', 'ls notes.txt', 'echo notes.txt', 'open notes.txt'], a: 0 },
            { type: 'mc', q: 'What does <code>cat a.txt b.txt</code> do?', options: ['prints both, one after the other', 'compares them', 'merges them into a file', 'errors'], a: 0 }
        ]
    },
    lx_append: {
        qs: [
            { type: 'mc', q: 'Which ADDS a line without erasing the file?', options: ['>>', '>', '<', '|'], a: 0 },
            { type: 'mc', q: 'After <code>echo a &gt; f</code> then <code>echo b &gt;&gt; f</code>, what is in <code>f</code>?', options: ['a then b', 'just b', 'just a', 'b then a'], a: 0 }
        ]
    },
    lx_headtail: {
        qs: [
            { type: 'mc', q: 'Which shows the LAST lines of a file?', options: ['tail', 'head', 'end', 'last'], a: 0 },
            { type: 'mc', q: 'Which shows the first 3 lines?', options: ['head -n 3 f', 'head -3n f', 'top 3 f', 'first f 3'], a: 0 }
        ]
    },
    lx_grep: {
        qs: [
            { type: 'mc', q: 'Which finds lines containing ERROR?', options: ['grep ERROR app.log', 'find ERROR app.log', 'ls ERROR', 'cat ERROR'], a: 0 },
            { type: 'mc', q: 'Which flag ignores capital letters?', options: ['-i', '-n', '-c', '-r'], a: 0 },
            { type: 'mc', q: 'Which flag COUNTS matches instead of printing them?', options: ['-c', '-n', '-l', '-v'], a: 0 }
        ]
    },
    lx_find: {
        qs: [
            { type: 'mc', q: 'Which finds every .txt file below here?', options: ['find . -name "*.txt"', 'grep .txt .', 'ls *.txt -r', 'find .txt'], a: 0 },
            { type: 'mc', q: 'What does <code>-type d</code> limit the search to?', options: ['folders', 'files', 'devices', 'dates'], a: 0 }
        ]
    },
    lx_wc: {
        qs: [
            { type: 'mc', q: 'Which counts the LINES in a file?', options: ['wc -l', 'wc -w', 'wc -c', 'count -l'], a: 0 },
            { type: 'mc', q: 'What does <code>wc -w</code> count?', options: ['words', 'lines', 'characters', 'files'], a: 0 }
        ]
    },
    lx_pipe: {
        qs: [
            { type: 'mc', q: 'What does <code>|</code> do?', options: ['feeds output into the next command', 'writes to a file', 'runs two at once', 'comments the line'], a: 0 },
            { type: 'mc', q: 'What does <code>cat log | grep ERROR | wc -l</code> print?', options: ['how many ERROR lines', 'the whole log', 'the word ERROR', 'the file size'], a: 0 }
        ]
    },
    lx_man: {
        qs: [
            { type: 'mc', q: 'Which opens the manual for grep?', options: ['man grep', 'help grep', 'grep --man', 'info -m grep'], a: 0 },
            { type: 'mc', q: 'Is reading the manual cheating?', options: ['no - professionals do it daily', 'yes, always', 'only for beginners', 'only on Fridays'], a: 0 }
        ]
    },
    lx_chmod: {
        qs: [
            { type: 'mc', q: 'Which makes a script runnable?', options: ['chmod +x file', 'chmod +r file', 'run file', 'chmod 000 file'], a: 0 },
            { type: 'mc', q: 'In <code>chmod 755</code>, what does the 7 give the owner?', options: ['read, write, execute', 'read only', 'write only', 'nothing'], a: 0 },
            { type: 'mc', q: 'In permissions, what number is execute?', options: ['1', '2', '4', '7'], a: 0 }
        ]
    },

    // ---------------- Linux, intermediate track (../linux.js) ----------------
    ix_sudo: {
        qs: [
            { type: 'mc', q: 'What does <code>sudo</code> do?', options: ['runs one command as root', 'installs software', 'switches user forever', 'shows permissions'], a: 0 },
            { type: 'mc', q: 'What does <code>sudo whoami</code> print?', options: ['root', 'champ', 'sudo', 'an error'], a: 0 }
        ]
    },
    ix_apt_install: {
        qs: [
            { type: 'mc', q: 'Which installs the package <code>htop</code>?', options: ['sudo apt install htop', 'apt get htop', 'install htop', 'sudo htop install'], a: 0 },
            { type: 'mc', q: 'What does <code>apt update</code> actually do?', options: ['refreshes the package catalog', 'upgrades your software', 'installs updates', 'checks the disk'], a: 0 },
            { type: 'mc', q: 'Which finds packages matching a word?', options: ['apt search <word>', 'apt find <word>', 'apt grep <word>', 'apt locate <word>'], a: 0 }
        ]
    },
    ix_apt_manage: {
        qs: [
            { type: 'mc', q: 'Which lists what is installed on the machine?', options: ['apt list --installed', 'apt show all', 'apt --list', 'ls apt'], a: 0 },
            { type: 'mc', q: 'Which removes a package?', options: ['sudo apt remove htop', 'sudo apt delete htop', 'rm htop', 'apt drop htop'], a: 0 }
        ]
    },
    ix_env_vars: {
        qs: [
            { type: 'mc', q: 'How do you read the variable <code>HOME</code>?', options: ['echo $HOME', 'echo HOME', 'print HOME', 'echo &HOME'], a: 0 },
            { type: 'mc', q: 'Which sets a variable correctly?', options: ['export NAME=turtle', 'export NAME = turtle', 'set NAME turtle', 'NAME := turtle'], a: 0 },
            { type: 'mc', q: 'Which lists every environment variable?', options: ['env', 'vars', 'export --all', 'ls -e'], a: 0 }
        ]
    },
    ix_path: {
        qs: [
            { type: 'mc', q: 'What is <code>$PATH</code>?', options: ['the folders searched for commands', 'your current folder', 'your home folder', 'the file you opened'], a: 0 },
            { type: 'mc', q: 'Which shows where <code>git</code> actually lives?', options: ['which git', 'where git', 'find git', 'git --path'], a: 0 },
            { type: 'mc', q: '"command not found" usually means...', options: ['it is not installed or not on your PATH', 'you lack permission', 'the disk is full', 'the file is locked'], a: 0 }
        ]
    },
    ix_conda_create: {
        qs: [
            { type: 'mc', q: 'Why use environments at all?', options: ['each project gets its own packages', 'they make code run faster', 'they save disk space', 'they are required by python'], a: 0 },
            { type: 'mc', q: 'Which creates an environment named <code>turtle</code>?', options: ['conda create -n turtle python=3.11', 'conda new turtle', 'conda env turtle', 'conda -c turtle'], a: 0 },
            { type: 'mc', q: 'Which environment are you in before you activate anything?', options: ['base', 'root', 'main', 'none'], a: 0 }
        ]
    },
    ix_conda_use: {
        qs: [
            { type: 'mc', q: 'Which steps INTO an environment?', options: ['conda activate turtle', 'conda create turtle', 'conda use turtle', 'conda enter turtle'], a: 0 },
            { type: 'mc', q: 'After activating, what shows you where you are?', options: ['the (name) in your prompt', 'the folder name', 'nothing at all', 'the file list'], a: 0 },
            { type: 'mc', q: '<code>conda install numpy</code> installs into which environment?', options: ['the active one', 'base, always', 'all of them', 'a new one'], a: 0 }
        ]
    },
    ix_git_init: {
        qs: [
            { type: 'mc', q: 'Which starts tracking a folder with git?', options: ['git init', 'git start', 'git new', 'git track'], a: 0 },
            { type: 'mc', q: 'What does <code>git init</code> create?', options: ['a hidden .git folder', 'a commit', 'a branch file', 'nothing visible ever'], a: 0 }
        ]
    },
    ix_git_add: {
        qs: [
            { type: 'mc', q: 'What does <code>git add</code> do?', options: ['stages changes for the next commit', 'saves them permanently', 'uploads them', 'creates a branch'], a: 0 },
            { type: 'mc', q: 'How many places does git keep your work?', options: ['3: working tree, staging, repository', '2: local and remote', '1: the repository', '4'], a: 0 },
            { type: 'mc', q: 'Which stages everything at once?', options: ['git add .', 'git add *all', 'git stage', 'git add --now'], a: 0 }
        ]
    },
    ix_git_commit: {
        qs: [
            { type: 'mc', q: 'Which saves the staged files with a message?', options: ['git commit -m "msg"', 'git save "msg"', 'git commit "msg"', 'git push -m "msg"'], a: 0 },
            { type: 'mc', q: 'Which shows the history, one line each?', options: ['git log --oneline', 'git history', 'git list', 'git show --short'], a: 0 }
        ]
    },
    ix_git_diff: {
        qs: [
            { type: 'mc', q: 'In a diff, what does a line starting with <code>+</code> mean?', options: ['it was added', 'it was removed', 'it is a comment', 'it is unchanged'], a: 0 },
            { type: 'mc', q: 'Which shows WHAT changed inside your files?', options: ['git diff', 'git status', 'git log', 'git show --files'], a: 0 }
        ]
    },
    ix_git_branch: {
        qs: [
            { type: 'mc', q: 'Which creates a branch AND switches to it?', options: ['git checkout -b feature', 'git branch feature', 'git switch feature', 'git new feature'], a: 0 },
            { type: 'mc', q: 'In <code>git branch</code> output, what does the <code>*</code> mark?', options: ['the branch you are on', 'the newest branch', 'the remote branch', 'a broken branch'], a: 0 }
        ]
    },
    ix_git_remote: {
        qs: [
            { type: 'mc', q: 'What is <code>origin</code>?', options: ['the usual name for your remote', 'your first commit', 'the main branch', 'a git command'], a: 0 },
            { type: 'mc', q: 'Which sends your commits to the remote?', options: ['git push', 'git send', 'git upload', 'git remote push'], a: 0 }
        ]
    },
    ix_ps: {
        qs: [
            { type: 'mc', q: 'What is a PID?', options: ['a process id number', 'a package id', 'a permission code', 'a folder path'], a: 0 },
            { type: 'mc', q: 'Which stops the process with id 1337?', options: ['kill 1337', 'stop 1337', 'end 1337', 'rm 1337'], a: 0 },
            { type: 'mc', q: 'Which shows every process with CPU use?', options: ['ps aux', 'ps -f', 'ps all', 'top -l'], a: 0 }
        ]
    },
    ix_disk: {
        qs: [
            { type: 'mc', q: 'Which shows how full the DISK is?', options: ['df -h', 'du -h', 'ls -l', 'free -h'], a: 0 },
            { type: 'mc', q: 'Which measures how big one FOLDER is?', options: ['du -sh folder', 'df -sh folder', 'wc -c folder', 'ls -s folder'], a: 0 },
            { type: 'mc', q: 'What does the <code>-h</code> flag give you?', options: ['sizes humans can read', 'hidden files', 'help text', 'a header row'], a: 0 }
        ]
    },
    ix_tar: {
        qs: [
            { type: 'mc', q: 'Which CREATES a compressed archive?', options: ['tar -czf backup.tar.gz folder', 'tar -xzf backup.tar.gz', 'tar -tzf folder', 'zip -c folder'], a: 0 },
            { type: 'mc', q: 'Which EXTRACTS one?', options: ['tar -xzf backup.tar.gz', 'tar -czf backup.tar.gz', 'tar -open backup.tar.gz', 'untar backup.tar.gz'], a: 0 },
            { type: 'mc', q: 'In <code>-czf</code>, what does the <code>f</code> mean?', options: ['the filename comes next', 'force', 'folder', 'fast'], a: 0 }
        ]
    },

    // ---------------- SVG (../svg.js) ----------------
    svg_level_1: {
        qs: [
            { type: 'mc', q: 'Which draws a green rectangle 150 wide and 80 tall?', options: ['<rect width="150" height="80" fill="green" />', '<rect w="150" h="80" color="green" />', '<rectangle 150 80 green />', '<box width="150" height="80" />'], a: 0 },
            { type: 'mc', q: 'What does <code>fill</code> set?', options: ['the inside colour', 'the border', 'the size', 'the position'], a: 0 },
            { type: 'mc', q: 'Where is coordinate <code>(0,0)</code> on an SVG canvas?', options: ['top left', 'bottom left', 'the centre', 'top right'], a: 0 }
        ]
    },
    svg_level_2: {
        qs: [
            { type: 'mc', q: 'Which attribute is a circle’s radius?', options: ['r', 'rad', 'size', 'width'], a: 0 },
            { type: 'mc', q: 'What do <code>cx</code> and <code>cy</code> set?', options: ['the centre point', 'the top-left corner', 'the colour', 'the border width'], a: 0 },
            { type: 'mc', q: 'A circle with <code>r="60"</code> is how many wide?', options: ['120', '60', '30', '600'], a: 0 }
        ]
    },
    svg_level_3: {
        qs: [
            { type: 'mc', q: 'Two circles of radius 30 touch when their centres are how far apart?', options: ['60', '30', '90', '15'], a: 0 },
            { type: 'mc', q: 'Increasing <code>cx</code> moves a shape which way?', options: ['right', 'left', 'up', 'down'], a: 0 },
            { type: 'mc', q: 'Increasing <code>y</code> moves a shape which way?', options: ['down', 'up', 'right', 'left'], a: 0 }
        ]
    },
    svg_level_4: {
        qs: [
            { type: 'mc', q: 'Which tag draws a custom triangle?', options: ['<polygon points="..." />', '<triangle />', '<path tri="..." />', '<rect sides="3" />'], a: 0 },
            { type: 'mc', q: 'In <code>points="50,80 100,30 150,80"</code>, what is each pair?', options: ['an x,y corner', 'a width,height', 'a colour code', 'an angle'], a: 0 },
            { type: 'mc', q: 'If two shapes overlap, which one appears on top?', options: ['the one written last', 'the one written first', 'the bigger one', 'the darker one'], a: 0 }
        ]
    }
};

// =====================================================================
// Condensing a turtle-side lesson into something readable in 5 seconds
// =====================================================================

function hareStripHtml(html) {
    return String(html || '')
        // section headings are labels, not prose — the card already has a title
        .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/(p|div|li|h[1-6])>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/&rarr;/g, '->')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * The opening of the turtle side's explanation, trimmed to something readable in
 * five seconds. Cuts the ORIGINAL string by index rather than splitting and
 * rejoining — otherwise "notes.txt" comes back as "notes. txt".
 *
 * A sentence end only counts when the period is followed by a space and a capital,
 * which is exactly what keeps filenames, "cd ..", and "360/5." intact.
 */
function hareRuleFrom(explain, max) {
    max = max || 120;
    const clean = hareStripHtml(explain);
    if (!clean) return '';
    if (clean.length <= max) return clean;

    let cut = -1;
    const limit = Math.min(clean.length, max);
    for (let i = 0; i < limit; i++) {
        const ch = clean[i];
        if (ch !== '.' && ch !== '!' && ch !== '?') continue;
        if (clean[i + 1] !== ' ') continue;
        const next = clean[i + 2] || '';
        if (next && next === next.toUpperCase() && /[A-Za-z"'(]/.test(next)) cut = i + 1;
    }
    if (cut >= 45) return clean.slice(0, cut).trim();

    const space = clean.lastIndexOf(' ', max);
    return clean.slice(0, space > 45 ? space : max).trim() + '…';
}

/** "Level 3: Bullet Lists" / "Mission 12: Hunt Inside Files" -> the bit that matters */
function hareTitleFrom(title) {
    return String(title || '')
        .replace(/^(Level|Mission|Challenge)\s+\d+\s*[:\-–]\s*/i, '')
        .replace(/^(Recall Drill|Mini-Challenge)\s+\d+\s*[:\-–]\s*/i, '')
        .replace(/^FINAL GAUNTLET:\s*/i, '')
        .trim();
}

/** Snippet: the lesson's own example, else the backticked code in its text, else our override. */
function hareCodeFrom(level, bank) {
    if (level.code) return String(level.code).split('\n').slice(0, 4).join('\n');
    const ticks = String(level.explain || '').match(/`([^`]+)`/g);
    if (ticks && ticks.length) {
        return ticks.slice(0, 4).map(t => t.replace(/`/g, '')).join('\n');
    }
    return (bank && bank.code) || '';
}

/**
 * Build a door's deck straight from the turtle side.
 * Only concepts that have questions here make it in — everything else is skipped,
 * and reported so it is obvious what is waiting to be written.
 */
function hareBuildDeck(door) {
    const source = HARE_SOURCES[door.source];
    if (!source) return [];

    const deck = [];
    const missing = [];

    source.levels().forEach(level => {
        const bank = HARE_QUESTIONS[level.id];
        if (!bank || !bank.qs || !bank.qs.length) {
            missing.push(level.id);
            return;
        }
        const rule = hareRuleFrom(level.explain) || bank.rule || '';
        deck.push({
            id: level.id,
            title: hareTitleFrom(level.title) || level.id,
            rule: rule,
            code: hareCodeFrom(level, bank),
            qs: bank.qs
        });
    });

    if (missing.length) {
        console.info('[hare] ' + door.name + ': ' + deck.length + ' concepts pulled, ' +
            missing.length + ' turtle-side lessons still have no questions:', missing.join(', '));
    }
    return deck;
}

/** True when the turtle-side source actually loaded. */
function hareDoorReady(door) {
    const source = HARE_SOURCES[door.source];
    try {
        return !!source && source.levels().length > 0;
    } catch (e) {
        return false;
    }
}
