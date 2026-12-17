/**
 * Markdown Academy - Core JavaScript Logic
 * Coding Champions
 */

// --- Curriculum Database ---
const MARKDOWN_LEVELS = [
    {
        id: "md_level_1",
        title: "Level 1: Headings",
        difficulty: "Beginner",
        reward: 15,
        goalText: "Create a main title (Heading 1) that says <code>Coding is Fun</code>, followed by a section subtitle (Heading 2) that says <code>Learning Markdown</code>.",
        conceptExplain: "Headings help structure your document. In Markdown, you create headings by putting one or more hash symbols (<code>#</code>) before your text:<br><br>" +
                        "<code># Heading 1</code> (Largest)<br>" +
                        "<code>## Heading 2</code> (Medium)<br>" +
                        "<code>### Heading 3</code> (Small)<br><br>" +
                        "<strong>Note:</strong> Always add a space between the <code>#</code> symbols and the heading text!",
        showCode: "# About Me\n## My Hobbies",
        showPreview: "<h1>About Me</h1><h2>My Hobbies</h2>",
        startCode: "# Write your headings here!\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const h1 = div.querySelector('h1');
            const h2 = div.querySelector('h2');
            
            const h1Ok = h1 && h1.textContent.trim().toLowerCase() === "coding is fun";
            const h2Ok = h2 && h2.textContent.trim().toLowerCase() === "learning markdown";
            
            return {
                passed: h1Ok && h2Ok,
                checks: [
                    { label: "Has Heading 1 with 'Coding is Fun'", passed: !!h1Ok },
                    { label: "Has Heading 2 with 'Learning Markdown'", passed: !!h2Ok }
                ]
            };
        },
        hint: "Make sure you start with exactly one <code>#</code> for the main title, and two <code>##</code> for the subtitle, with a space after the hash symbols."
    },
    {
        id: "md_level_2",
        title: "Level 2: Text Styling",
        difficulty: "Beginner",
        reward: 15,
        goalText: "Write a sentence with a bold word <code>super</code> and an italic word <code>easy</code>: <br><code>Learning is **super** *easy*!</code>",
        conceptExplain: "You can make text <strong>bold</strong> or <em>italic</em> to make it stand out:<br><br>" +
                        "• Write <code>*italic*</code> or <code>_italic_</code> for italics.<br>" +
                        "• Write <code>**bold**</code> or <code>__bold__</code> for bold.<br>" +
                        "• Combine them as <code>***bold & italic***</code>.",
        showCode: "This is **very** *important* text.",
        showPreview: "This is <strong>very</strong> <em>important</em> text.",
        startCode: "Learning is super easy!",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const strong = div.querySelector('strong');
            const em = div.querySelector('em');
            const text = div.textContent.trim().toLowerCase();
            
            const strongOk = strong && strong.textContent.trim().toLowerCase() === "super";
            const emOk = em && em.textContent.trim().toLowerCase() === "easy";
            const sentenceOk = text.includes("learning is") && text.includes("easy");

            return {
                passed: strongOk && emOk && sentenceOk,
                checks: [
                    { label: "Make 'super' bold (**super**)", passed: !!strongOk },
                    { label: "Make 'easy' italic (*easy*)", passed: !!emOk },
                    { label: "Keep the rest of the sentence", passed: !!sentenceOk }
                ]
            };
        },
        hint: "Put <code>**</code> right before and after the word 'super' (no spaces), and <code>*</code> right before and after 'easy'."
    },
    {
        id: "md_mini_1",
        title: "Mini-Challenge 1: Headings & Styling",
        difficulty: "Beginner",
        reward: 20,
        goalText: "Write a Heading 2 that says <code>About Python</code>, and a bold sentence below it that says <code>Python is **fun**</code>.",
        conceptExplain: "Let's review what you've learned! Can you combine headings and text styling in one go? Repetition locks the memories in!",
        showCode: "## My Topic\nThis is **awesome**.",
        showPreview: "<h2>My Topic</h2>This is <strong>awesome</strong>.",
        startCode: "## About Python\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const h2 = div.querySelector('h2');
            const strong = div.querySelector('strong');
            
            const h2Ok = h2 && h2.textContent.trim().toLowerCase() === "about python";
            const strongOk = strong && strong.textContent.trim().toLowerCase() === "fun";
            
            return {
                passed: h2Ok && strongOk,
                checks: [
                    { label: "Has Heading 2 with 'About Python'", passed: !!h2Ok },
                    { label: "Has bold word 'fun'", passed: !!strongOk }
                ]
            };
        },
        hint: "Type <code>## About Python</code>, hit enter, then write <code>Python is **fun**</code>."
    },
    {
        id: "md_level_3",
        title: "Level 3: Bullet Lists",
        difficulty: "Beginner",
        reward: 20,
        goalText: "Create a shopping list containing at least two bullet items: <code>Apples</code> and <code>Bananas</code>.",
        conceptExplain: "Unordered lists are perfect for shopping lists or bullet points. You can create a list item by starting a line with a dash (<code>-</code>) followed by a space:<br><br>" +
                        "<code>- First Item</code><br>" +
                        "<code>- Second Item</code>",
        showCode: "- Play Games\n- Do Homework\n- Read Books",
        showPreview: "<ul><li>Play Games</li><li>Do Homework</li><li>Read Books</li></ul>",
        startCode: "- Apples\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const lis = Array.from(div.querySelectorAll('li')).map(li => li.textContent.trim().toLowerCase());
            
            const applesOk = lis.includes("apples");
            const bananasOk = lis.includes("bananas");
            const listOk = div.querySelector('ul') !== null;

            return {
                passed: applesOk && bananasOk && listOk,
                checks: [
                    { label: "Created a bulleted list", passed: listOk },
                    { label: "Includes bullet for 'Apples'", passed: applesOk },
                    { label: "Includes bullet for 'Bananas'", passed: bananasOk }
                ]
            };
        },
        hint: "Add a line starting with <code>- Bananas</code>. Make sure there is a space after the <code>-</code>."
    },
    {
        id: "md_level_4",
        title: "Level 4: Hyperlinks",
        difficulty: "Intermediate",
        reward: 20,
        goalText: "Create a clickable hyperlink that goes to <code>https://turtle-code.org</code> and has the link text <code>Turtle Home</code>.",
        conceptExplain: "To create a link, wrap the link text in square brackets <code>[ ]</code>, followed immediately by the URL in parentheses <code>( )</code>:<br><br>" +
                        "<code>[Link Text](https://example.com)</code>",
        showCode: "[Visit Google](https://google.com)",
        showPreview: '<a href="https://google.com" target="_blank">Visit Google</a>',
        startCode: "[Write your link here]()",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const a = div.querySelector('a');
            
            const linkExists = !!a;
            const hrefOk = a && a.getAttribute('href') === "https://turtle-code.org";
            const textOk = a && a.textContent.trim().toLowerCase() === "turtle home";

            return {
                passed: hrefOk && textOk,
                checks: [
                    { label: "Created a link element", passed: linkExists },
                    { label: "URL points to 'https://turtle-code.org'", passed: !!hrefOk },
                    { label: "Link text is exactly 'Turtle Home'", passed: !!textOk }
                ]
            };
        },
        hint: "Use the format <code>[Turtle Home](https://turtle-code.org)</code>."
    },
    {
        id: "md_mini_2",
        title: "Mini-Challenge 2: Lists & Links",
        difficulty: "Intermediate",
        reward: 25,
        goalText: "Create a bullet list containing two items: <code>Home</code> and a hyperlink to <code>https://google.com</code> with link text <code>Search</code>.",
        conceptExplain: "Review time! Combine bullet lists and hyperlinks to make a functional navigation list in Markdown.",
        showCode: "- [Search](https://google.com)",
        showPreview: '<ul><li><a href="https://google.com" target="_blank">Search</a></li></ul>',
        startCode: "- Home\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const ul = div.querySelector('ul');
            const lis = Array.from(div.querySelectorAll('li')).map(li => li.textContent.trim().toLowerCase());
            const a = div.querySelector('a');
            
            const ulOk = !!ul;
            const homeOk = lis.some(li => li.includes("home"));
            const linkOk = a && a.getAttribute('href') === "https://google.com" && a.textContent.trim().toLowerCase() === "search";
            
            return {
                passed: ulOk && homeOk && linkOk,
                checks: [
                    { label: "Has a bullet list (<ul>)", passed: ulOk },
                    { label: "List contains item 'Home'", passed: homeOk },
                    { label: "List contains link to Google with text 'Search'", passed: !!linkOk }
                ]
            };
        },
        hint: "Add <code>- [Search](https://google.com)</code> on a new line below the Home item."
    },
    {
        id: "md_level_5",
        title: "Level 5: Images",
        difficulty: "Intermediate",
        reward: 25,
        goalText: "Add an image of a turtle! Set the image source URL to <code>https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=150</code> and the alternative text (alt text) to <code>My Turtle Pet</code>.",
        conceptExplain: "Adding images is almost identical to links, but you add an exclamation mark (<code>!</code>) in front:<br><br>" +
                        "<code>![Alt Text](https://example.com/image.jpg)</code>",
        showCode: "![Coding Champions Logo](https://raw.githubusercontent.com/InLight-Glory/turtle_learn_to_code/main/packs/1/turtle.png)",
        showPreview: '<img src="https://raw.githubusercontent.com/InLight-Glory/turtle_learn_to_code/main/packs/1/turtle.png" alt="Coding Champions Logo" style="max-width:100px;">',
        startCode: "![Alt Text]()",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const img = div.querySelector('img');
            
            const imgExists = !!img;
            const srcOk = img && img.getAttribute('src') === "https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=150";
            const altOk = img && img.getAttribute('alt') === "My Turtle Pet";

            return {
                passed: srcOk && altOk,
                checks: [
                    { label: "Created an image element", passed: imgExists },
                    { label: "Image URL matches target URL", passed: !!srcOk },
                    { label: "Alt text is exactly 'My Turtle Pet'", passed: !!altOk }
                ]
            };
        },
        hint: "Combine the elements: <code>![My Turtle Pet](https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=150)</code>."
    },
    {
        id: "md_level_6",
        title: "Level 6: Code Blocks",
        difficulty: "Intermediate",
        reward: 25,
        goalText: "Write a sentence containing inline code <code>forward(100)</code>, and write a JavaScript code block containing the command <code>turn(90)</code>.",
        conceptExplain: "You can write computer code in Markdown! For short inline code, wrap it in single backticks (<code>`code`</code>). For a whole block of code, wrap it in triple backticks (<code>```</code>) on lines before and after:<br><br>" +
                        "Inline: Use <code>`x = 5`</code> in a sentence.<br>" +
                        "Block:<br>" +
                        "<code>```javascript</code><br>" +
                        "<code>turn(90)</code><br>" +
                        "<code>```</code>",
        showCode: "Use `print()` in python:\n```python\nprint(\"Hi\")\n```",
        showPreview: 'Use <code>print()</code> in python:<pre><code class="language-python">print("Hi")</code></pre>',
        startCode: "I will type `code` here.\n\n```\ncode block\n```",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const inlineCode = div.querySelector('code:not(pre code)');
            const blockCode = div.querySelector('pre code');
            
            const inlineOk = inlineCode && inlineCode.textContent.trim() === "forward(100)";
            const blockOk = blockCode && blockCode.textContent.trim() === "turn(90)";

            return {
                passed: inlineOk && blockOk,
                checks: [
                    { label: "Includes inline code `forward(100)`", passed: !!inlineOk },
                    { label: "Includes code block containing `turn(90)`", passed: !!blockOk }
                ]
            };
        },
        hint: "Make sure you write <code>`forward(100)`</code> with single backticks, and a separate block starting with <code>```javascript</code>, then <code>turn(90)</code>, then ending with <code>```</code>."
    },
    {
        id: "md_mini_3",
        title: "Mini-Challenge 3: Media & Code",
        difficulty: "Intermediate",
        reward: 30,
        goalText: "Add an image with source <code>star.png</code> and alt text <code>Star</code>, followed by a code block containing the text <code>print(\"Star\")</code>.",
        conceptExplain: "Let's review! Combine image tags and code blocks to practice formatting media and coding layouts.",
        showCode: "![Star](star.png)\n```\nprint(\"Star\")\n```",
        showPreview: '<img src="star.png" alt="Star"><pre><code>print("Star")</code></pre>',
        startCode: "![Star]()\n\n```\n```",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const img = div.querySelector('img');
            const code = div.querySelector('pre code');
            
            const imgOk = img && img.getAttribute('src') === "star.png" && img.getAttribute('alt') === "Star";
            const codeOk = code && code.textContent.trim() === 'print("Star")';
            
            return {
                passed: imgOk && codeOk,
                checks: [
                    { label: "Has image 'star.png' with alt 'Star'", passed: !!imgOk },
                    { label: "Has code block with 'print(\"Star\")'", passed: !!codeOk }
                ]
            };
        },
        hint: "Set the image to <code>![Star](star.png)</code>, and inside the code block type <code>print(\"Star\")</code>."
    },
    {
        id: "md_progress_1",
        title: "Progress Challenge 1: Levels 1-6 Review",
        difficulty: "Advanced",
        reward: 50,
        goalText: "Build a complete profile article using everything you've learned so far:<br>" +
                 "1. A Main Heading (H1) that says <code>My Coding Article</code><br>" +
                 "2. A sentence with bold text <code>JavaScript</code> and a hyperlink to <code>https://javascript.info</code><br>" +
                 "3. A bulleted list containing a list item with inline code <code>const x = 5;</code><br>" +
                 "4. An image with source <code>code.png</code>.",
        conceptExplain: "Cumulative challenge! Spaced repetition is the key to memory retention. Combine Headings, Styling, Links, Bullet Lists, Inline Code, and Images to unlock this badge!",
        showCode: "# Title\nMy **bold** link [Here](url)\n- Use `code` tags\n![img](src)",
        showPreview: "<h1>Title</h1>My <strong>bold</strong> link <a href='url'>Here</a><ul><li>Use <code>code</code> tags</li></ul><img src='src'>",
        startCode: "# Write your article here!\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const h1 = div.querySelector('h1');
            const strong = div.querySelector('strong');
            const a = div.querySelector('a');
            const ul = div.querySelector('ul');
            const inlineCode = div.querySelector('code:not(pre code)');
            const img = div.querySelector('img');
            
            const h1Ok = h1 && h1.textContent.trim().toLowerCase() === "my coding article";
            const strongOk = strong && strong.textContent.trim().toLowerCase() === "javascript";
            const aOk = a && a.getAttribute('href') === "https://javascript.info";
            const ulOk = !!ul;
            const inlineOk = inlineCode && inlineCode.textContent.trim() === "const x = 5;";
            const imgOk = img && img.getAttribute('src') === "code.png";
            
            return {
                passed: h1Ok && strongOk && aOk && ulOk && inlineOk && imgOk,
                checks: [
                    { label: "Has Heading 1 'My Coding Article'", passed: !!h1Ok },
                    { label: "Has bold word 'JavaScript' and correct hyperlink", passed: !!strongOk && !!aOk },
                    { label: "Has bullet list containing inline code `const x = 5;`", passed: !!ulOk && !!inlineOk },
                    { label: "Has image with src 'code.png'", passed: !!imgOk }
                ]
            };
        },
        hint: "Combine: <code># My Coding Article</code>, then <code>**JavaScript** [Learn](https://javascript.info)</code>, then <code>- `const x = 5;`</code>, and lastly <code>![Alt](code.png)</code>."
    },
    {
        id: "md_level_7",
        title: "Level 7: Quotes & Dividers",
        difficulty: "Advanced",
        reward: 30,
        goalText: "Create a blockquote that says <code>Stay curious</code>, and add a horizontal rule (divider line) immediately below it.",
        conceptExplain: "To create a quote block, start a line with a greater-than symbol (<code>></code>). To create a divider line (horizontal rule), place three dashes (<code>---</code>) on a new line:<br><br>" +
                        "<code>> This is a quote</code><br>" +
                        "<code>---</code>",
        showCode: "> Coding is a superpower.\n---",
        showPreview: '<blockquote><p>Coding is a superpower.</p></blockquote><hr>',
        startCode: "> Write quote here...\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const bq = div.querySelector('blockquote');
            const hr = div.querySelector('hr');
            
            const bqOk = bq && bq.textContent.trim().toLowerCase().includes("stay curious");
            const hrOk = !!hr;

            return {
                passed: bqOk && hrOk,
                checks: [
                    { label: "Includes blockquote with 'Stay curious'", passed: !!bqOk },
                    { label: "Includes a horizontal divider line (---)", passed: hrOk }
                ]
            };
        },
        hint: "Start a line with <code>> Stay curious</code>, hit enter twice, and type <code>---</code> on the new line."
    },
    {
        id: "md_level_8",
        title: "Level 8: Tables",
        difficulty: "Advanced",
        reward: 35,
        goalText: "Create a 2-column table with column headers <code>Subject</code> and <code>Grade</code>. In the rows, display <code>Math</code> with grade <code>A+</code>, and <code>Coding</code> with grade <code>A++</code>.",
        conceptExplain: "Tables are built using vertical pipes (<code>|</code>) for columns, and dashes (<code>-</code>) to separate the header row:<br><br>" +
                        "<code>| Column 1 | Column 2 |</code><br>" +
                        "<code>|---|---|</code><br>" +
                        "<code>| Row 1 A | Row 1 B |</code>",
        showCode: "| Animal | Sound |\n|---|---|\n| Cat | Meow |\n| Dog | Woof |",
        showPreview: '<table><tr><th>Animal</th><th>Sound</th></tr><tr><td>Cat</td><td>Meow</td></tr><tr><td>Dog</td><td>Woof</td></tr></table>',
        startCode: "| Subject | Grade |\n|---|---|\n| ",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const table = div.querySelector('table');
            if (!table) {
                return { passed: false, checks: [{ label: "Created a valid markdown table", passed: false }] };
            }
            
            const text = table.textContent.toLowerCase();
            const headersOk = text.includes("subject") && text.includes("grade");
            const row1Ok = text.includes("math") && text.includes("a+");
            const row2Ok = text.includes("coding") && text.includes("a++");

            return {
                passed: headersOk && row1Ok && row2Ok,
                checks: [
                    { label: "Table headers match 'Subject' and 'Grade'", passed: headersOk },
                    { label: "First data row contains 'Math' and 'A+'", passed: row1Ok },
                    { label: "Second data row contains 'Coding' and 'A++'", passed: row2Ok }
                ]
            };
        },
        hint: "Fill out the rows: <code>| Math | A+ |</code> and <code>| Coding | A++ |</code>."
    },
    {
        id: "md_mini_4",
        title: "Mini-Challenge 4: Layout & Data",
        difficulty: "Advanced",
        reward: 35,
        goalText: "Create a blockquote containing the text <code>Important Info</code>, followed by a divider line <code>---</code>, followed by a table with headers <code>A</code> and <code>B</code> and row values <code>1</code> and <code>2</code>.",
        conceptExplain: "Let's review quotes, dividers, and tables together to practice structuring organized content data.",
        showCode: "> Important Info\n---\n| A | B |\n|---|---|\n| 1 | 2 |",
        showPreview: '<blockquote><p>Important Info</p></blockquote><hr><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>',
        startCode: "> Important Info\n\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const bq = div.querySelector('blockquote');
            const hr = div.querySelector('hr');
            const table = div.querySelector('table');
            
            const bqOk = bq && bq.textContent.trim().toLowerCase().includes("important info");
            const hrOk = !!hr;
            const tableOk = table && table.textContent.toLowerCase().includes("a") && table.textContent.toLowerCase().includes("b") && table.textContent.toLowerCase().includes("1") && table.textContent.toLowerCase().includes("2");
            
            return {
                passed: bqOk && hrOk && tableOk,
                checks: [
                    { label: "Has blockquote with 'Important Info'", passed: !!bqOk },
                    { label: "Has horizontal divider line (---)", passed: hrOk },
                    { label: "Has a valid table containing column header A, B and row data 1, 2", passed: !!tableOk }
                ]
            };
        },
        hint: "Enter <code>---</code> below the blockquote, then write the markdown table layout."
    },
    {
        id: "md_level_9",
        title: "Level 9: Checklists",
        difficulty: "Advanced",
        reward: 40,
        goalText: "Create a task list containing a completed task <code>Learn Markdown</code> and an incomplete task <code>Build a Website</code>.",
        conceptExplain: "Task lists let you render checkable items! Start your list items with <code>- [ ]</code> for unchecked tasks, or <code>- [x]</code> (lowercase x) for checked tasks:<br><br>" +
                        "<code>- [ ] To-Do Item</code><br>" +
                        "<code>- [x] Done Item</code>",
        showCode: "- [x] Feed the cat\n- [ ] Clean my room",
        showPreview: '<ul><li><input type="checkbox" checked disabled> Feed the cat</li><li><input type="checkbox" disabled> Clean my room</li></ul>',
        startCode: "- [ ] Learn Markdown\n- [ ] Build a Website",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const checkboxes = div.querySelectorAll('input[type="checkbox"]');
            const lis = Array.from(div.querySelectorAll('li'));
            
            if (checkboxes.length !== 2) {
                return { passed: false, checks: [{ label: "Created exactly 2 checklist items", passed: false }] };
            }
            
            let checkedText = '';
            let uncheckedText = '';
            lis.forEach(li => {
                const cb = li.querySelector('input[type="checkbox"]');
                if (cb) {
                    if (cb.checked) checkedText = li.textContent.trim().toLowerCase();
                    else uncheckedText = li.textContent.trim().toLowerCase();
                }
            });

            const checkedOk = checkedText.includes("learn markdown");
            const uncheckedOk = uncheckedText.includes("build a website");

            return {
                passed: checkedOk && uncheckedOk,
                checks: [
                    { label: "Checklist item 'Learn Markdown' is checked", passed: checkedOk },
                    { label: "Checklist item 'Build a Website' is unchecked", passed: uncheckedOk }
                ]
            };
        },
        hint: "Change the first item to start with <code>- [x]</code> instead of <code>- [ ]</code>."
    },
    {
        id: "md_level_10",
        title: "Level 10: Numbered Lists",
        difficulty: "Beginner",
        reward: 20,
        goalText: "Create a numbered list containing two ordered steps: <code>Step 1</code> and <code>Step 2</code>.",
        conceptExplain: "Numbered lists (ordered lists) are great for steps, recipes, and instructions. In Markdown, just start each line with a number, a period, and a space:<br><br>" +
                        "<code>1. First Step</code><br>" +
                        "<code>2. Second Step</code>",
        showCode: "1. Turn Left\n2. Move Forward\n3. Turn Right",
        showPreview: "<ol><li>Turn Left</li><li>Move Forward</li><li>Turn Right</li></ol>",
        startCode: "1. Step 1\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const ol = div.querySelector('ol');
            const lis = Array.from(div.querySelectorAll('li')).map(li => li.textContent.trim().toLowerCase());
            
            const olOk = !!ol;
            const step1Ok = lis.includes("step 1");
            const step2Ok = lis.includes("step 2");
            
            return {
                passed: olOk && step1Ok && step2Ok,
                checks: [
                    { label: "Has a numbered list (<ol>)", passed: olOk },
                    { label: "Includes first numbered item 'Step 1'", passed: step1Ok },
                    { label: "Includes second numbered item 'Step 2'", passed: step2Ok }
                ]
            };
        },
        hint: "Add a line below starting with <code>2. Step 2</code>."
    },
    {
        id: "md_mini_5",
        title: "Mini-Challenge 5: Steps & Checklists",
        difficulty: "Advanced",
        reward: 40,
        goalText: "Create a completed checklist item <code>- [x] Finished</code> followed by a numbered list containing the step <code>1. Next Step</code>.",
        conceptExplain: "Let's review checklists and numbered lists to finish our spaced repetition series before the final exam!",
        showCode: "- [x] Finished\n1. Next Step",
        showPreview: '<ul><li><input type="checkbox" checked disabled> Finished</li></ul><ol><li>Next Step</li></ol>',
        startCode: "- [ ] Finished\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const cb = div.querySelector('input[type="checkbox"]');
            const ol = div.querySelector('ol');
            const lis = Array.from(div.querySelectorAll('li')).map(li => li.textContent.trim().toLowerCase());
            
            const cbOk = cb && cb.checked;
            const olOk = ol && lis.some(li => li.includes("next step"));
            
            return {
                passed: !!cbOk && !!olOk,
                checks: [
                    { label: "Has a checked task list item (- [x])", passed: !!cbOk },
                    { label: "Has a numbered list containing 'Next Step'", passed: !!olOk }
                ]
            };
        },
        hint: "Change the starter task checklist to <code>- [x] Finished</code>, then hit enter twice and write <code>1. Next Step</code>."
    },
    {
        id: "md_progress_2",
        title: "Progress Challenge 2: Levels 7-10 Review",
        difficulty: "Advanced",
        reward: 50,
        goalText: "Build a complete structured instruction manual using:<br>" +
                 "1. A blockquote containing the text <code>Instructions</code><br>" +
                 "2. A numbered list containing items <code>Setup</code> and <code>Run</code><br>" +
                 "3. A 2-column table with headers <code>Input</code> and <code>Output</code>, and values <code>x</code> and <code>y</code><br>" +
                 "4. An unchecked task checklist item <code>- [ ] Done</code>.",
        conceptExplain: "Final cumulative challenge! Combine Blockquotes, Numbered Lists, Tables, and Checklists to complete your Markdown Academy graduation certificate!",
        showCode: "> Quote\n1. Step\n| H | H |\n|---|---|\n| a | b |\n- [ ] Task",
        showPreview: "<blockquote><p>Quote</p></blockquote><ol><li>Step</li></ol><table><tr><th>H</th><th>H</th></tr><tr><td>a</td><td>b</td></tr></table><ul><li><input type='checkbox' disabled> Task</li></ul>",
        startCode: "> Instructions\n\n",
        validate: (html, raw) => {
            const div = document.createElement('div');
            div.innerHTML = html;
            const bq = div.querySelector('blockquote');
            const ol = div.querySelector('ol');
            const table = div.querySelector('table');
            const cb = div.querySelector('input[type="checkbox"]');
            
            const bqOk = bq && bq.textContent.trim().toLowerCase().includes("instructions");
            const olOk = ol && ol.textContent.trim().toLowerCase().includes("setup") && ol.textContent.trim().toLowerCase().includes("run");
            const tableOk = table && table.textContent.toLowerCase().includes("input") && table.textContent.toLowerCase().includes("output") && table.textContent.toLowerCase().includes("x") && table.textContent.toLowerCase().includes("y");
            const cbOk = cb && !cb.checked;
            
            return {
                passed: !!bqOk && !!olOk && !!tableOk && !!cbOk,
                checks: [
                    { label: "Has blockquote with text 'Instructions'", passed: !!bqOk },
                    { label: "Has numbered list containing 'Setup' and 'Run'", passed: !!olOk },
                    { label: "Has table with Input, Output headers and data x, y", passed: !!tableOk },
                    { label: "Has an unchecked checklist item (- [ ])", passed: !!cbOk }
                ]
            };
        },
        hint: "Write: <code>> Instructions</code>, then <code>1. Setup</code> and <code>2. Run</code>, then compile your table, and add <code>- [ ] Done</code> at the end."
    }
];

// --- Regex Markdown Parser ---
function parseMarkdown(md) {
    if (!md) return '';
    let html = '';
    const lines = md.split('\n');
    let inList = false;
    let listType = ''; // 'ul' or 'ol'
    let inCodeBlock = false;
    let codeBlockLang = '';
    let codeBlockContent = [];
    let inTable = false;
    let tableRows = [];

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        // Code block handling
        if (line.trim().startsWith('```')) {
            if (inCodeBlock) {
                // End code block
                html += `<pre><code class="language-${codeBlockLang}">${escapeHtml(codeBlockContent.join('\n'))}</code></pre>`;
                inCodeBlock = false;
                codeBlockContent = [];
            } else {
                inCodeBlock = true;
                codeBlockLang = line.trim().slice(3).toLowerCase() || 'text';
            }
            continue;
        }

        if (inCodeBlock) {
            codeBlockContent.push(line);
            continue;
        }

        // Table handling
        if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
            inTable = true;
            tableRows.push(line);
            continue;
        } else if (inTable) {
            // End table processing
            html += parseTable(tableRows);
            tableRows = [];
            inTable = false;
        }

        // List handling
        const ulMatch = line.match(/^(\s*)[-*+]\s+(.*)/);
        const olMatch = line.match(/^(\s*)\d+\.\s+(.*)/);

        if (ulMatch) {
            if (!inList || listType !== 'ul') {
                if (inList) html += `</${listType}>`;
                html += '<ul>';
                inList = true;
                listType = 'ul';
            }
            let content = parseInline(ulMatch[2]);
            // Check for task lists
            if (content.startsWith('[ ] ')) {
                content = `<input type="checkbox" disabled> ` + content.slice(4);
            } else if (content.startsWith('[x] ') || content.startsWith('[X] ')) {
                content = `<input type="checkbox" checked disabled> ` + content.slice(4);
            }
            html += `<li>${content}</li>`;
            continue;
        } else if (olMatch) {
            if (!inList || listType !== 'ol') {
                if (inList) html += `</${listType}>`;
                html += '<ol>';
                inList = true;
                listType = 'ol';
            }
            html += `<li>${parseInline(olMatch[2])}</li>`;
            continue;
        } else {
            if (inList) {
                html += `</${listType}>`;
                inList = false;
                listType = '';
            }
        }

        // Empty line
        if (line.trim() === '') {
            continue;
        }

        // Headings
        const headingMatch = line.match(/^(#{1,6})\s+(.*)/);
        if (headingMatch) {
            const level = headingMatch[1].length;
            html += `<h${level}>${parseInline(headingMatch[2])}</h${level}>`;
            continue;
        }

        // Horizontal Rule
        if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
            html += '<hr>';
            continue;
        }

        // Blockquote
        const bqMatch = line.match(/^>\s*(.*)/);
        if (bqMatch) {
            html += `<blockquote><p>${parseInline(bqMatch[1])}</p></blockquote>`;
            continue;
        }

        // Paragraph
        html += `<p>${parseInline(line)}</p>`;
    }

    if (inList) {
        html += `</${listType}>`;
    }
    if (inTable) {
        html += parseTable(tableRows);
    }

    return html;
}

function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function parseInline(text) {
    let safe = escapeHtml(text);

    // Images: ![alt](url)
    safe = safe.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">');

    // Links: [text](url)
    safe = safe.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

    // Bold Italic: ***text*** or ___text___
    safe = safe.replace(/(\*\*\*|___)(.*?)\1/g, '<strong><em>$2</em></strong>');

    // Bold: **text** or __text__
    safe = safe.replace(/(\*\*|__)(.*?)\1/g, '<strong>$2</strong>');

    // Italic: *text* or _text_
    safe = safe.replace(/(\*|_)(.*?)\1/g, '<em>$2</em>');

    // Inline Code: `code`
    safe = safe.replace(/`(.*?)`/g, '<code>$1</code>');

    return safe;
}

function parseTable(rows) {
    if (rows.length === 0) return '';
    let html = '<table>';
    let hasHeader = false;

    // Check if second row is divider
    let dividerRowIndex = -1;
    if (rows.length > 1) {
        const secondRow = rows[1].trim();
        const clean = secondRow.replace(/\s+/g, '').replace(/\|/g, '');
        if (/^[-:]+$/.test(clean)) {
            dividerRowIndex = 1;
            hasHeader = true;
        }
    }

    for (let r = 0; r < rows.length; r++) {
        if (r === dividerRowIndex) continue; // Skip divider
        const row = rows[r].trim();
        const parts = row.split('|').slice(1, -1).map(p => p.trim());
        html += '<tr>';
        for (let p of parts) {
            const tag = (r === 0 && hasHeader) ? 'th' : 'td';
            html += `<${tag}>${parseInline(p)}</${tag}>`;
        }
        html += '</tr>';
    }
    html += '</table>';
    return html;
}

// --- App State ---
const mdState = {
    currentLevelIndex: 0,
    completedLevels: [],
    levelCompletedAlready: false
};

// --- Storage Keys ---
const MD_STORAGE_KEYS = {
    completed: 'cc_completed_markdown_v1',
    wallet: 'cc_wallet_v1'
};

// --- Storage Helpers ---
function loadProgress() {
    try {
        const raw = localStorage.getItem(MD_STORAGE_KEYS.completed);
        mdState.completedLevels = raw ? JSON.parse(raw) : [];
    } catch (e) {
        mdState.completedLevels = [];
    }
}

function saveProgress() {
    localStorage.setItem(MD_STORAGE_KEYS.completed, JSON.stringify(mdState.completedLevels));
}

// --- Live UI Controller ---
function initWorkspace() {
    // This file doubles as a curriculum source for The Hare, which loads it
    // purely for MARKDOWN_LEVELS. Bail out when the workspace isn't on the page.
    if (!document.getElementById('md-editor')) return;

    loadProgress();

    // Check URL parameters for starting level index
    const urlParams = new URLSearchParams(window.location.search);
    const lvlParam = urlParams.get('level');
    if (lvlParam) {
        const index = parseInt(lvlParam, 10) - 1;
        if (index >= 0 && index < MARKDOWN_LEVELS.length) {
            mdState.currentLevelIndex = index;
        }
    } else {
        // Default to first uncompleted level
        for (let i = 0; i < MARKDOWN_LEVELS.length; i++) {
            if (!mdState.completedLevels.includes(MARKDOWN_LEVELS[i].id)) {
                mdState.currentLevelIndex = i;
                break;
            }
        }
    }

    renderSidebar();
    loadLevel(mdState.currentLevelIndex);

    // Setup input listeners on editor
    const editor = document.getElementById('md-editor');
    if (editor) {
        editor.addEventListener('input', () => {
            const rawVal = editor.value;
            const parsedHtml = parseMarkdown(rawVal);
            
            // Update preview
            const previewContainer = document.getElementById('preview-render');
            if (previewContainer) {
                previewContainer.innerHTML = parsedHtml;
            }

            // Run validation
            runValidation(parsedHtml, rawVal);
        });
    }

    // Next button click
    const nextBtn = document.getElementById('md-next-btn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (mdState.currentLevelIndex < MARKDOWN_LEVELS.length - 1) {
                mdState.currentLevelIndex++;
                const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?level=${mdState.currentLevelIndex + 1}`;
                window.history.pushState({ path: newUrl }, '', newUrl);
                
                loadLevel(mdState.currentLevelIndex);
                renderSidebar();
            } else {
                alert("Fantastic! You have completed all levels in Markdown Academy!");
                window.location.href = 'index.html';
            }
        });
    }

    // Hint button click
    const hintBtn = document.getElementById('md-hint-btn');
    const hintText = document.getElementById('md-hint-text');
    if (hintBtn && hintText) {
        hintBtn.onclick = () => {
            if (hintText.style.display === 'none' || !hintText.style.display) {
                hintText.style.display = 'block';
                hintBtn.textContent = 'Hide Hint';
            } else {
                hintText.style.display = 'none';
                hintBtn.textContent = 'Show Hint';
            }
        };
    }
}

function loadLevel(index) {
    const level = MARKDOWN_LEVELS[index];
    if (!level) return;

    mdState.levelCompletedAlready = mdState.completedLevels.includes(level.id);

    document.getElementById('level-title').innerHTML = `${level.title} <span class="difficulty-pill difficulty-${level.difficulty.toLowerCase()}">${level.difficulty}</span>`;
    document.getElementById('reward-pts').textContent = `+${level.reward} pts`;
    document.getElementById('explanation-text').innerHTML = level.conceptExplain;
    
    document.getElementById('show-code-box').textContent = level.showCode;
    document.getElementById('show-preview-box').innerHTML = level.showPreview;

    document.getElementById('goal-text').innerHTML = level.goalText;

    const hintText = document.getElementById('md-hint-text');
    const hintBtn = document.getElementById('md-hint-btn');
    if (hintText && hintBtn) {
        hintText.innerHTML = level.hint;
        hintText.style.display = 'none';
        hintBtn.textContent = 'Show Hint';
    }

    const editor = document.getElementById('md-editor');
    if (editor) {
        editor.value = level.startCode;
        
        const event = new Event('input', { bubbles: true });
        editor.dispatchEvent(event);
    }

    const successBanner = document.getElementById('success-banner');
    if (successBanner) {
        successBanner.style.display = 'none';
    }

    document.getElementById('panel-learn').scrollTop = 0;
    document.getElementById('panel-preview').scrollTop = 0;
}

function renderSidebar() {
    const sidebarList = document.getElementById('sidebar-levels');
    if (!sidebarList) return;

    sidebarList.innerHTML = '';
    MARKDOWN_LEVELS.forEach((level, idx) => {
        const item = document.createElement('div');
        item.className = `level-item ${idx === mdState.currentLevelIndex ? 'active' : ''}`;
        
        const isCompleted = mdState.completedLevels.includes(level.id);
        const icon = isCompleted ? '✅' : '🔒';
        
        item.innerHTML = `
            <span class="level-icon">${icon}</span>
            <div class="level-info">
                <span class="level-name">${level.title.split(': ')[1]}</span>
                <span class="level-reward">${level.reward} pts</span>
            </div>
        `;

        item.onclick = () => {
            mdState.currentLevelIndex = idx;
            const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?level=${idx + 1}`;
            window.history.pushState({ path: newUrl }, '', newUrl);
            loadLevel(idx);
            renderSidebar();
        };

        sidebarList.appendChild(item);
    });
}

function runValidation(html, raw) {
    const level = MARKDOWN_LEVELS[mdState.currentLevelIndex];
    if (!level) return;

    const validationResult = level.validate(html, raw);
    
    const checkList = document.getElementById('validation-checks');
    if (checkList) {
        checkList.innerHTML = '';
        validationResult.checks.forEach(check => {
            const checkEl = document.createElement('div');
            checkEl.className = `check-item ${check.passed ? 'passed' : 'failed'}`;
            checkEl.innerHTML = `
                <span class="check-bullet">${check.passed ? '✓' : '○'}</span>
                <span class="check-label">${check.label}</span>
            `;
            checkList.appendChild(checkEl);
        });
    }

    const nextBtn = document.getElementById('md-next-btn');
    const successBanner = document.getElementById('success-banner');

    if (validationResult.passed) {
        if (nextBtn) {
            nextBtn.removeAttribute('disabled');
            nextBtn.classList.add('glow');
        }

        if (successBanner && successBanner.style.display !== 'block') {
            successBanner.style.display = 'block';
            successBanner.classList.add('fade-in');
            
            if (!mdState.levelCompletedAlready) {
                awardLevelPoints(level);
            }
        }
    } else {
        if (nextBtn) {
            nextBtn.setAttribute('disabled', 'true');
            nextBtn.classList.remove('glow');
        }
        if (successBanner) {
            successBanner.style.display = 'none';
        }
    }
}

function awardLevelPoints(level) {
    mdState.completedLevels.push(level.id);
    saveProgress();
    mdState.levelCompletedAlready = true;

    if (typeof window.addPoints === 'function') {
        window.addPoints(level.reward);
    } else {
        try {
            const walletRaw = localStorage.getItem(MD_STORAGE_KEYS.wallet);
            const wallet = walletRaw ? JSON.parse(walletRaw) : { points: 0, lifetimePoints: 0 };
            wallet.points += level.reward;
            wallet.lifetimePoints += level.reward;
            localStorage.setItem(MD_STORAGE_KEYS.wallet, JSON.stringify(wallet));
            
            const pointsEl = document.getElementById('header-points');
            if (pointsEl) pointsEl.textContent = String(wallet.points);
        } catch(e) {
            console.error("Failed to update wallet manually", e);
        }
    }

    triggerConfetti();
    renderSidebar();
}

// --- Confetti Particle System ---
function triggerConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    canvas.width = canvas.parentElement.offsetWidth || window.innerWidth;
    canvas.height = canvas.parentElement.offsetHeight || window.innerHeight;
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const colors = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
    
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

    let animationFrame;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let activeParticles = 0;

        particles.forEach(p => {
            if (p.y < canvas.height) {
                p.y += p.speedY;
                p.x += p.speedX;
                p.rotation += p.rotationSpeed;
                activeParticles++;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation * Math.PI / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                ctx.restore();
            }
        });

        if (activeParticles > 0) {
            animationFrame = requestAnimationFrame(animate);
        } else {
            cancelAnimationFrame(animationFrame);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    animate();
}

window.addEventListener('DOMContentLoaded', () => {
    initWorkspace();
});
