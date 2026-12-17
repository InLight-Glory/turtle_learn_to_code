(function () {
    "use strict";

    const modules = [
        { id: "html-beginner-m1", title: "Meaningful pages", subtitle: "Structure, text, links, images, and paths" },
        { id: "html-beginner-m2", title: "Accessible structure", subtitle: "Landmarks, forms, tables, labels, and readable media" },
        { id: "html-beginner-m3", title: "Visual foundations", subtitle: "Cascade, selectors, spacing, typography, color, and boxes" },
        { id: "html-beginner-m4", title: "Responsive layouts", subtitle: "Flexbox, grid, media queries, and mobile-first pages" }
    ];

    const Q = (prompt, options, answer, why) => ({ prompt, options, answer, why });
    const R = (label, pattern, flags) => ({ label, type: "regex", pattern, flags });
    const N = (label, pattern, flags) => ({ label, type: "noRegex", pattern, flags });
    const E = (label, selector) => ({ label, type: "domExists", selector });
    const D = (label, selector, minimum) => ({ label, type: "domCount", selector, minimum });
    const X = (label, selector, expected) => ({ label, type: "domCount", selector, expected });
    const A = (label, selector, name, pattern, flags) => ({ label, type: "attr", selector, name, pattern, flags, notEmpty: !pattern });
    const T = (label, selector, minimum) => ({ label, type: "textLength", selector, minimum });
    const ALL = (label, values) => ({ label, type: "all", values });
    const ANY = (label, selectors) => ({ label, type: "domExistsAny", selectors });
    const L = (id, m, title, type, minutes, retrieve, objective, explain, example, question, prompt, starter, checks, hint, debug) => ({ id, moduleId: "html-beginner-m" + m, title, type, minutes, retrieve, objective, explain, example, question, prompt, starter, checks, hint, debug });

    const base = "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>New Page</title></head>\n<body>\n\n</body>\n</html>\n";
    const lessons = [
        L("html-b1-l01", 1, "Build a real page skeleton", "learn", 14,
            "In turtle code, why did command order matter?", "Create a complete HTML document with page metadata and visible content.",
            "HTML gives content meaning. A clear page skeleton has a doctype, html language, head, title, body, heading, and paragraph.",
            "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Learning Page</title></head>\n<body><h1>Learning Page</h1><p>I am learning HTML.</p></body>\n</html>",
            Q("Which element names the browser tab?", ["title", "h1", "doctype"], 0, "The title element describes the page outside the visible body."),
            "Create a full learning-journal page with a title, one h1, and one paragraph.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <title></title>\n</head>\n<body>\n\n</body>\n</html>\n",
            [R("Starts with the HTML5 doctype", "<!doctype\\s+html", "i"), A("Sets the page language", "html", "lang"), T("Includes a meaningful title", "title", 4), X("Includes exactly one h1", "h1", 1), T("Includes a paragraph with content", "body p", 12)],
            "Visible content belongs inside body; page information belongs inside head.", "If the preview is blank, check whether visible content landed inside head."),

        L("html-b1-l02", 1, "Use headings to make an outline", "learn", 15,
            "What did h1 do in the first page?", "Use heading levels as a page outline, not just big text.",
            "The h1 names the page. h2 headings name major sections. This outline helps readers, search tools, and assistive technology.",
            "<h1>Coding Journal</h1>\n<h2>Today I Learned</h2>\n<p>Tags describe meaning.</p>\n<h2>Next Goal</h2>",
            Q("Why use one h1 first?", ["It names the whole page", "It creates a link", "It hides text"], 0, "The h1 is the top-level topic."),
            "Make a journal page with one h1, at least two h2 sections, and paragraphs under them.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Coding Journal</title></head>\n<body>\n  <h1>Coding Journal</h1>\n\n</body>\n</html>\n",
            [X("Keeps one h1", "h1", 1), D("Adds at least two h2 sections", "h2", 2), D("Writes at least two paragraphs", "p", 2), N("Avoids jumping to h4-h6", "<h[4-6]\\b", "i")],
            "Think table of contents: page title, then section titles.", "If every heading is h1, the page has no useful outline."),

        L("html-b1-l03", 1, "Group ideas with lists", "learn", 15,
            "How did repeated turtle patterns become easier when grouped?", "Choose ordered and unordered lists for related ideas.",
            "Use ol when order matters and ul when items belong together without a sequence. Each item belongs in li.",
            "<ol><li>Read</li><li>Question</li><li>Build</li></ol>\n<ul><li>Notebook</li><li>Browser</li></ul>",
            Q("Which list is best for steps?", ["ol", "ul", "p"], 0, "Ordered lists communicate sequence."),
            "Add one ordered list for steps and one unordered list for supplies or goals.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Practice Plan</title></head>\n<body><h1>Practice Plan</h1>\n\n</body>\n</html>\n",
            [E("Includes an ordered list", "ol"), E("Includes an unordered list", "ul"), D("Writes at least five list items", "li", 5), E("Introduces a list with a heading", "h2 + ol, h2 + ul")],
            "Use ol for first/next/final steps and ul for goals or supplies.", "Text can display without li tags, but the structure is weaker."),

        L("html-b1-l04", 1, "Connect pages with links and paths", "learn", 17,
            "Why did meaningful names help in earlier lessons?", "Create links with readable text and useful href paths.",
            "The a element creates a link. href names the destination. Link text should explain where the link goes.",
            "<a href=\"resources.html\">Open the resource list</a>\n<a href=\"https://developer.mozilla.org/\">Read MDN Web Docs</a>",
            Q("Which link text is strongest?", ["Open the resource list", "Click here", "This"], 0, "Descriptive link text helps readers choose before clicking."),
            "Add one relative page link and one full https link with meaningful text.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Learning Links</title></head>\n<body><h1>Learning Links</h1>\n\n</body>\n</html>\n",
            [D("Adds at least two links", "a[href]", 2), A("Includes a relative .html path", "a[href]", "href", "^[^:]+\\.html(#.+)?$", "i"), A("Includes a full https link", "a[href]", "href", "^https://", "i"), N("Avoids generic click-here text", ">\\s*(click here|here|link)\\s*<", "i")],
            "A relative path can look like resources.html; a full web link starts with https://.", "If a link goes nowhere, inspect href first."),

        L("html-b1-l05", 1, "Build: Personal learning page", "build", 28,
            "Name the tools so far: skeleton, headings, lists, links, and image alt text.", "Combine meaningful structure into a personal learning page.",
            "A useful page has a topic, sections, grouped details, media alternatives, and paths to more information.",
            "<!-- Plan: topic, sections, list, links, and one image with alt text. -->",
            Q("What should guide element choices?", ["The meaning of the content", "Whatever looks largest", "The shortest tag"], 0, "HTML is strongest when elements communicate meaning."),
            "Build a personal learning page with sections, a list, links, and an image with useful alt text.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>My Learning Page</title></head>\n<body>\n  <h1>My Learning Page</h1>\n\n</body>\n</html>\n",
            [X("Keeps one h1", "h1", 1), D("Uses at least two h2 sections", "h2", 2), D("Includes at least three list items", "li", 3), D("Includes at least two links", "a[href]", 2), A("Adds image alt text", "img", "alt")],
            "Placeholder image paths are fine here; the alt text should still be meaningful.", "If it looks right but fails, ask whether the information is marked with the correct element."),

        L("html-b1-l06", 2, "Give the page landmarks", "learn", 16,
            "How did headings help readers jump through a page?", "Use header, nav, main, and footer landmarks to create a predictable page.",
            "Landmarks are major page regions. They help keyboard and screen-reader users move quickly through a page.",
            "<header><h1>Robotics Club</h1></header>\n<nav><a href=\"schedule.html\">Schedule</a></nav>\n<main><h2>Welcome</h2></main>\n<footer>Updated this week.</footer>",
            Q("Where should the unique central content go?", ["main", "nav", "footer"], 0, "main holds the central content of the page."),
            "Refactor the page into header, nav, main, and footer regions.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Club Page</title></head>\n<body>\n  <h1>Club Page</h1>\n  <p>Welcome to our club.</p>\n</body>\n</html>\n",
            [E("Includes a header landmark", "header"), E("Includes navigation with a link", "nav a[href]"), X("Includes exactly one main landmark", "main", 1), E("Includes a footer landmark", "footer")],
            "Move the h1 into header, links into nav, main message into main, and closing info into footer.", "Multiple main elements make a page harder to navigate."),

        L("html-b1-l07", 2, "Make images readable", "learn", 16,
            "What did an image need in the build project so non-visual readers could understand it?", "Use img alt text, figure, and figcaption to make images meaningful.",
            "Images need alternatives. The alt attribute describes useful image meaning. A figure groups media with a caption.",
            "<figure>\n  <img src=\"robot.jpg\" alt=\"A student testing a small wheeled robot\">\n  <figcaption>Testing before the showcase.</figcaption>\n</figure>",
            Q("What should alt text describe?", ["The image's useful meaning", "Only the file name", "Nothing ever"], 0, "Useful alt text communicates the image purpose."),
            "Add a figure with an image, useful alt text, and a caption.", base,
            [E("Uses a figure element", "figure"), E("Includes an image inside the figure", "figure img[src]"), A("Writes useful alt text", "figure img", "alt", ".{12,}"), T("Adds a caption", "figcaption", 10)],
            "The alt text should replace the image; the caption can add context.", "Alt text that only says image or photo is not useful yet."),

        L("html-b1-l08", 2, "Pair form controls with labels", "learn", 18,
            "Why did links need text that explained their destination?", "Create form fields that have labels, names, and clear submit behavior.",
            "Labels explain controls and increase the clickable target. The label for value should match the input id; name labels the submitted value.",
            "<label for=\"student-name\">Name</label>\n<input id=\"student-name\" name=\"studentName\" type=\"text\">",
            Q("What connects a label to an input?", ["label for matches input id", "They share a color", "The input comes first"], 0, "The matching for and id values create the programmatic connection."),
            "Build a signup form with name and email fields, matching labels, and a submit button.", base,
            [E("Includes a form", "form"), D("Adds at least two labels", "label[for]", 2), D("Adds named inputs", "input[id][name]", 2), E("Uses an email input type", "input[type='email']"), E("Includes a submit button", "button[type='submit'], input[type='submit']")],
            "Give each input an id, then point a label at that id with for.", "If clicking a label does not focus the field, for and id probably do not match."),

        L("html-b1-l09", 2, "Use tables for data", "learn", 17,
            "When did an ordered list communicate sequence better than a paragraph?", "Build a small data table with a caption, headers, rows, and cells.",
            "Tables are for data with rows and columns. caption names the data, th labels headers, and td stores regular data.",
            "<table><caption>Practice Schedule</caption><thead><tr><th>Day</th><th>Topic</th></tr></thead><tbody><tr><td>Mon</td><td>HTML</td></tr></tbody></table>",
            Q("Which element names the whole table?", ["caption", "td", "footer"], 0, "The caption describes what the table data represents."),
            "Create a practice schedule table with a caption, header row, and at least two data rows.", base,
            [E("Includes a table", "table"), T("Adds a caption", "caption", 8), D("Uses at least two header cells", "th", 2), D("Uses at least three rows", "tr", 3), D("Uses regular data cells", "td", 4)],
            "Use th for column names like Day and Topic, then td for actual values.", "If everything is td, the table has no clear labels."),

        L("html-b1-l10", 2, "Build: Accessible club signup", "build", 30,
            "Which accessibility tools have you used: landmarks, alt text, labels, and table headers?", "Combine accessible page structure into a club signup page.",
            "Accessible pages are built from small choices: navigation regions, labels, media alternatives, and data headers.",
            "<!-- Build landmarks, a form, a schedule table, and one meaningful image. -->",
            Q("What proves this is accessible structure?", ["Controls and regions have programmatic meaning", "It uses more colors", "It has fewer words"], 0, "Accessibility depends on meaningful structure browsers can expose."),
            "Build an accessible club signup page with landmarks, navigation, a labeled form, a schedule table, and one captioned image.", base,
            [ALL("Uses header, nav, main, and footer", ["<header", "<nav", "<main", "<footer"]), D("Includes form labels", "form label[for]", 2), E("Includes a table caption", "table caption"), D("Includes table headers", "th", 2), A("Includes image alt text", "img", "alt", ".{12,}")],
            "Build one region at a time: header/nav, main form, table, image figure, footer.", "If it looks complete but fails checks, inspect alt, for, id, name, type, and href."),

        L("html-b1-l11", 3, "Style with selectors and declarations", "learn", 17,
            "Why did HTML need meaningful tags before appearance?", "Write a style block that targets elements with CSS declarations.",
            "CSS changes presentation. A rule has a selector and declarations. Keep HTML meaningful, then use CSS to improve design.",
            "body { font-family: Arial, sans-serif; background: #f7fbff; }\nh1 { color: #1f4f8f; }",
            Q("In h1 { color: blue; }, what is h1?", ["The selector", "The property", "The value"], 0, "The selector chooses which element the rule styles."),
            "Add CSS that changes the body font, page background, and h1 color.", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><title>Styled Page</title><style>\n\n</style></head>\n<body><h1>Styled Page</h1><p>CSS changes presentation.</p></body>\n</html>\n",
            [E("Includes a style block", "style"), R("Styles the body selector", "body\\s*\\{", "i"), R("Sets a font family", "font-family\\s*:", "i"), R("Sets a background", "background(-color)?\\s*:", "i"), R("Styles h1 color", "h1\\s*\\{[^}]*color\\s*:", "is")],
            "Write CSS inside style. Each declaration ends with a semicolon.", "If a style does not apply, check selector spelling and braces."),

        L("html-b1-l12", 3, "Reuse styles with classes", "learn", 18,
            "How did functions let a turtle pattern be reused with a name?", "Use class attributes and class selectors to apply reusable styles.",
            "A class is a reusable label. class=\"card\" marks HTML; .card selects it in CSS.",
            ".card { padding: 1rem; border: 1px solid #ccd; }\n.highlight { background: #fff4c2; }",
            Q("Which selector targets class=\"card\"?", [".card", "card", "#card"], 0, "A period starts a class selector in CSS."),
            "Create at least two card sections that share a class, then add one extra highlight class to one card.", base,
            [R("Defines a .card rule", "\\.card\\s*\\{", "i"), D("Uses card class at least twice", ".card", 2), R("Defines a .highlight rule", "\\.highlight\\s*\\{", "i"), E("Applies highlight", ".highlight"), N("Avoids inline styles", "style\\s*=", "i")],
            "An element can have more than one class: class=\"card highlight\".", "Use the dot in CSS, not inside the HTML class value."),

        L("html-b1-l13", 3, "Control space with the box model", "learn", 18,
            "How did cards group related content before styling?", "Use margin, padding, border, and width to control boxes.",
            "Every element is a box. Padding is inside the border; margin is outside it.",
            ".card { width: 280px; padding: 1rem; border: 2px solid #4169e1; margin: 1rem; border-radius: 12px; }",
            Q("Which property creates space inside the border?", ["padding", "margin", "title"], 0, "Padding is the space between content and border."),
            "Style a card with width, padding, margin, border, and border-radius.", "<!DOCTYPE html>\n<html lang=\"en\"><head><title>Box Model</title><style>.card {\n\n}</style></head><body><article class=\"card\"><h1>Box Model</h1><p>This card has space.</p></article></body></html>",
            [R("Styles .card", "\\.card\\s*\\{", "i"), R("Sets padding", "padding\\s*:", "i"), R("Sets margin", "margin\\s*:", "i"), R("Sets a border", "border\\s*:", "i"), R("Uses border radius", "border-radius\\s*:", "i")],
            "Use padding inside the card and margin to separate it from neighbors.", "If content touches the border, increase padding."),

        L("html-b1-l14", 3, "Choose readable type and color", "learn", 18,
            "Why should link text be understandable before styling?", "Use typography and color choices that improve readability.",
            "Design supports reading. Font size, line height, text color, background, and link color affect whether students can use a page comfortably.",
            "body { color: #1f2937; background: #fff; font-size: 1rem; line-height: 1.6; }\na { color: #0645ad; }",
            Q("Which property helps lines breathe vertically?", ["line-height", "href", "doctype"], 0, "Line height controls vertical spacing between lines."),
            "Style a readable article with body text color, background, font size, line height, and link color.", base,
            [R("Sets body text color", "body\\s*\\{[^}]*color\\s*:", "is"), R("Sets body background", "body\\s*\\{[^}]*background", "is"), R("Sets font size", "font-size\\s*:", "i"), R("Sets line height", "line-height\\s*:", "i"), R("Styles links", "a\\s*\\{[^}]*color\\s*:", "is")],
            "Start with body because most text inherits those readable defaults.", "If text feels cramped, line-height is often the first property to check."),

        L("html-b1-l15", 3, "Build: Styled article", "build", 30,
            "Which CSS tools have you used: selectors, classes, box model, type, and color?", "Build a styled article that keeps semantic HTML separate from presentation.",
            "Professional pages combine meaningful HTML and organized CSS. The HTML should still make sense without styling.",
            "<!-- Build sections, cards or callouts, readable type, and box-model spacing. -->",
            Q("What should still be true if CSS fails?", ["The HTML content still makes sense", "The page becomes empty", "All links disappear"], 0, "Semantic HTML keeps content understandable before CSS loads."),
            "Build and style an article with semantic sections, a reusable class, readable type, and spacing.", base,
            [E("Uses a main landmark", "main"), D("Uses article or section structure", "article, section", 2), R("Defines a reusable class", "\\.[a-z][a-z0-9-]*\\s*\\{", "i"), R("Styles spacing", "(padding|margin)\\s*:", "i"), R("Sets line height", "line-height\\s*:", "i"), E("Includes a link", "a[href]")],
            "Write structure first, then CSS rules for body, headings, links, and a reusable callout/card.", "Move repeated inline styles into class rules."),

        L("html-b1-l16", 4, "Lay out items with flexbox", "learn", 19,
            "How did cards become reusable once they shared a class?", "Use flexbox to arrange navigation or cards along one flexible axis.",
            "Flexbox lines up direct children and can wrap them. Use display: flex, gap, justify-content, align-items, and flex-wrap.",
            ".nav-list { display: flex; gap: 1rem; flex-wrap: wrap; list-style: none; }",
            Q("Which declaration turns on flexbox?", ["display: flex", "href: flex", "doctype: flex"], 0, "display: flex makes the element control its children with flexbox."),
            "Create a navigation list or card row styled with flexbox, gap, and wrapping.", "<!DOCTYPE html>\n<html lang=\"en\"><head><title>Flex Layout</title><style>\n\n</style></head><body><nav><ul class=\"nav-list\"><li><a href=\"index.html\">Home</a></li><li><a href=\"clubs.html\">Clubs</a></li><li><a href=\"contact.html\">Contact</a></li></ul></nav></body></html>",
            [R("Defines a flex container", "display\\s*:\\s*flex", "i"), R("Uses gap", "gap\\s*:", "i"), R("Allows wrapping", "flex-wrap\\s*:\\s*wrap", "i"), D("Includes at least three nav links", "nav a[href]", 3)],
            "Apply display: flex to the parent that holds repeated items.", "If nothing lines up, check whether the flex rule is on the container."),

        L("html-b1-l17", 4, "Create a grid of cards", "learn", 19,
            "When did flexbox work best: one axis or a two-dimensional layout?", "Use CSS grid to create a responsive card gallery.",
            "Grid is strong for rows and columns. repeat and minmax help cards fit available space.",
            ".gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }",
            Q("Which tool is best for rows and columns of cards?", ["CSS grid", "The title element", "alt text"], 0, "Grid is designed for two-dimensional layouts."),
            "Build a gallery with at least three cards and a grid layout using repeat, minmax, and gap.", "<!DOCTYPE html>\n<html lang=\"en\"><head><title>Gallery</title><style>\n\n</style></head><body><main><h1>Project Gallery</h1><section class=\"gallery\">\n\n</section></main></body></html>",
            [R("Defines a grid container", "display\\s*:\\s*grid", "i"), R("Sets grid columns", "grid-template-columns\\s*:", "i"), R("Uses repeat and minmax", "repeat\\s*\\([^)]*minmax", "is"), D("Creates at least three cards", ".card, article, .gallery > *", 3), R("Uses gap", "gap\\s*:", "i")],
            "Place the grid rule on .gallery, then put cards inside it.", "If cards stack with no columns, check grid-template-columns."),

        L("html-b1-l18", 4, "Adapt with media queries", "learn", 20,
            "How did repeat(auto-fit, minmax()) already help layouts adapt?", "Use a media query to change layout rules at a screen-width breakpoint.",
            "Responsive design starts with a small-screen layout, then adds changes for larger screens with @media.",
            ".layout { display: grid; gap: 1rem; }\n@media (min-width: 700px) { .layout { grid-template-columns: 2fr 1fr; } }",
            Q("In mobile-first CSS, what comes first?", ["Small-screen defaults", "Only desktop styles", "No CSS"], 0, "Mobile-first starts narrow, then enhances when space is available."),
            "Create a layout that starts as one column and becomes two columns inside a min-width media query.", "<!DOCTYPE html>\n<html lang=\"en\"><head><title>Responsive Layout</title><style>.layout {\n\n}</style></head><body><main class=\"layout\"><section><h1>Main Story</h1><p>Main content.</p></section><aside><h2>Related</h2><p>Extra links.</p></aside></main></body></html>",
            [E("Uses a layout class", ".layout"), R("Defines a min-width media query", "@media\\s*\\([^)]*min-width", "i"), R("Uses grid or flex", "display\\s*:\\s*(grid|flex)", "i"), R("Changes columns in media query", "@media[\\s\\S]*grid-template-columns", "i"), E("Includes an aside", "aside")],
            "Write the one-column layout first. Put wider columns inside @media (min-width: 700px).", "The default CSS should still read well before the media query."),

        L("html-b1-l19", 4, "Respect keyboard focus and motion", "debug", 20,
            "Why did earlier lessons avoid generic link text?", "Add visible focus styles and a reduced-motion media query for inclusive interaction.",
            "Keyboard users need visible focus. Some users request reduced motion. CSS can support both with :focus-visible and prefers-reduced-motion.",
            "a:focus-visible, button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 3px; }\n@media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto; } }",
            Q("What does :focus-visible show?", ["The currently keyboard-focused control", "The page title", "An image path"], 0, "Visible focus tells keyboard users where they are."),
            "Repair the page by adding visible focus styles and a reduced-motion media query.", "<!DOCTYPE html>\n<html lang=\"en\"><head><title>Focus Repair</title><style>a { color: #0645ad; } button { padding: .75rem 1rem; }\n\n</style></head><body><main><h1>Focus Repair</h1><p><a href=\"help.html\">Open help</a></p><button type=\"button\">Practice</button></main></body></html>",
            [R("Adds a focus-visible selector", ":focus-visible", "i"), R("Defines focus outline", "outline\\s*:", "i"), R("Adds outline offset", "outline-offset\\s*:", "i"), R("Adds reduced-motion query", "prefers-reduced-motion\\s*:\\s*reduce", "i"), D("Keeps link and button", "a[href], button", 2)],
            "Use a:focus-visible, button:focus-visible and give it a strong outline.", "Do not remove focus outlines without replacing them with an equally visible style."),

        L("html-b1-l20", 4, "Build: School landing page", "build", 35,
            "What can you combine: semantic HTML, accessibility, CSS, flexbox, grid, media queries, and focus styles?", "Build a responsive, accessible school landing page that proves the whole staircase.",
            "A capstone reuses earlier lessons in a new context. This page needs meaning, accessibility, style, responsive layout, and focus support.",
            "<!-- Plan: header/nav, hero, card grid, form or table, image alt, footer, responsive CSS. -->",
            Q("What makes this capstone strong?", ["It combines old and new skills in a new page", "It repeats one tag", "It ignores accessibility"], 0, "Retention shows when skills transfer into a changed project."),
            "Build a responsive school landing page with landmarks, navigation, hero content, responsive cards, a form or table, useful alt text, focus styles, and a media query.", base,
            [ALL("Uses core landmarks", ["<header", "<nav", "<main", "<footer"]), D("Includes navigation links", "nav a[href]", 3), R("Uses grid or flex", "display\\s*:\\s*(grid|flex)", "i"), R("Uses a media query", "@media\\s*\\([^)]*min-width", "i"), A("Includes useful image alt text", "img", "alt", ".{12,}"), ANY("Includes a labeled form or table", ["form label[for]", "table caption"]), R("Adds visible focus styling", ":focus-visible[\\s\\S]*outline\\s*:", "i"), D("Writes enough real content", "p, li, td", 8)],
            "Treat it like a school homepage: announcement hero, cards, a schedule or signup, and clear navigation.", "Connect any failed check back to the staircase: structure, accessibility, style, layout, or responsive behavior.")
    ];

    window.HTML_BEGINNER = { id: "html-beginner", title: "HTML Beginner", modules, lessons };
}());
