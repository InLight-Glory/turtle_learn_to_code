(function () {
    "use strict";

    function pad(number) { return String(number).padStart(2, "0"); }
    function slug(value) { return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
    function pascal(value) { return String(value).replace(/[^a-z0-9]+/gi, " ").split(" ").filter(Boolean).map(function (part) { return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(); }).join(""); }
    function clean(value) { return String(value || "").replace(/\s+/g, " ").trim(); }
    function escapeRegex(value) { return String(value).replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"); }

    var tierDepth = {
        beginner: "foundation skills, readable structure, and small projects",
        intermediate: "design choices, reuse, testing, data, and multi-part features",
        professional: "architecture, reliability, security, performance, deployment, and handoff"
    };

    var roles = [
        { key: "explain", title: "Explain the core idea", type: "learn", minutes: 14 },
        { key: "name", title: "Name and organize the parts", type: "learn", minutes: 16 },
        { key: "connect", title: "Connect data and behavior", type: "learn", minutes: 18 },
        { key: "quality", title: "Debug and improve quality", type: "debug", minutes: 20 },
        { key: "build", title: "Build the module project", type: "build", minutes: 32 }
    ];

    function namesFor(path, module) {
        var base = slug(path.id + " " + module.order + " " + module.title);
        var code = base.replace(/-/g, "_");
        return {
            base: base,
            code: code,
            sectionId: base + "-section",
            ctaId: base + "-cta",
            shellClass: base + "-shell",
            gridClass: base + "-grid",
            cardClass: base + "-card",
            actionClass: base + "-action",
            functionName: code + "_feature",
            className: pascal(path.language + " " + path.tier + " " + module.title),
            componentName: pascal(path.language + " " + module.title) + "Panel",
            serviceName: pascal(path.language + " " + module.title) + "Service"
        };
    }

    function baseQuestion(path, module, role) {
        var topic = clean(module.title);
        if (role.key === "explain") return { prompt: "What is the main reason to learn " + topic + " before building the project?", options: ["It becomes a reusable tool for the later build", "It is only vocabulary to memorize", "It replaces all earlier lessons"], answer: 0, why: "Each module idea becomes a tool the later practice and build steps reuse." };
        if (role.key === "name") return { prompt: "Why does the robot client require exact names?", options: ["Names let code, tests, and teammates find the right parts", "Names only change colors", "Names make the page slower"], answer: 0, why: "Precise names make requirements testable and projects easier to maintain." };
        if (role.key === "connect") return { prompt: "What proves transfer better than copying an example?", options: ["Using the idea in a changed context", "Changing only the title", "Skipping the test"], answer: 0, why: "Retention shows when the idea works outside the original wording." };
        if (role.key === "quality") return { prompt: "What should happen after a robot review fails?", options: ["Read the failed requirement and revise the smallest matching part", "Delete the whole project immediately", "Ignore the mismatch"], answer: 0, why: "Debugging is matching observed evidence to the intended requirement." };
        return { prompt: "What makes a module build count as complete evidence?", options: ["It combines old and new skills and passes every check", "It only opens in the editor", "It uses one random keyword"], answer: 0, why: "A build proves learning by combining skills into a working artifact." };
    }


    function evidenceFor(path, module, role, names) {
        var target = role.key === "build" ? "module project" : "practice artifact";
        return [
            "Student can explain why " + module.title + " matters for " + path.language + " " + path.tier + " work.",
            "Student uses the exact required names so the robot, teacher, and future teammates can inspect the work.",
            "Student applies the idea in a changed " + target + " instead of copying the example word-for-word.",
            "Student revises from check feedback and can name the mismatch they fixed."
        ];
    }

    function rubricFor(path, module, role, names) {
        return [
            { level: "4 - Independent", description: "Meets every robot check, keeps the required order/names, and explains one design tradeoff without prompting." },
            { level: "3 - Proficient", description: "Meets every robot check and can identify the main concept used in the solution." },
            { level: "2 - Developing", description: "Meets some checks but still needs teacher or hint support to connect the idea to the changed prompt." },
            { level: "1 - Beginning", description: "Can restate the goal but the artifact is missing required structure, order, or named parts." }
        ];
    }

    function misconceptionsFor(path, module, role, names) {
        var shared = [
            "Renaming required ids, classes, functions, or components after reading the prompt.",
            "Passing visual appearance while missing the ordered structure the robot is checking.",
            "Copying the example without adapting it to the module project context."
        ];
        var byLanguage = {
            html: ["Using divs for everything instead of semantic regions.", "Styling a class in CSS but forgetting to apply it in HTML."],
            php: ["Echoing raw input without escaping or validation.", "Writing one long script instead of named data plus a reusable function."],
            dart: ["Leaving values untyped or mutable when final/const would show intent.", "Building UI-shaped code without separating data from behavior."],
            react: ["Hard-coding repeated cards instead of mapping data with keys.", "Using class instead of className or omitting accessible labels/headings."],
            python: ["Writing top-level one-off code instead of a named reusable function.", "Printing values before the data has been cleaned or transformed."]
        };
        return shared.concat(byLanguage[path.languageId] || byLanguage.python);
    }

    function standardsFor(path, module, role) {
        return [
            "Read a technical prompt and identify required constraints.",
            "Create an artifact that uses sequence, naming, decomposition, and debugging.",
            "Use evidence from automated checks to revise work.",
            "Explain how the current lesson connects to the module project: " + module.project + "."
        ];
    }

    function teacherNotesFor(path, module, role, names) {
        return "Ask the learner to point to the exact evidence for the first failed check before changing code. If they are stuck, have them highlight the required name/order in the client brief, then find the matching location in their artifact.";
    }

    function commonLesson(path, module, role, number, profile) {
        var names = namesFor(path, module);
        var title = role.key === "build" ? "Build: " + clean(module.project) : role.title + ": " + clean(module.title);
        var retrieve = number === 1 ? "Bring forward the foundation habit: read the goal, predict the result, then test." : "Which earlier lesson skill helps this task: naming, order, reuse, testing, or debugging?";
        return {
            id: path.id + "-l" + pad(number),
            moduleId: module.id,
            title: title,
            type: role.type,
            minutes: role.minutes,
            retrieve: retrieve,
            objective: profile.objective(path, module, role, names),
            explain: profile.explain(path, module, role, names) + " This " + path.tier + " lesson focuses on " + tierDepth[path.tier] + ".",
            example: profile.example(path, module, role, names),
            question: baseQuestion(path, module, role),
            prompt: profile.prompt(path, module, role, names),
            starter: profile.starter(path, module, role, names),
            checks: profile.checks(path, module, role, names),
            evidence: evidenceFor(path, module, role, names),
            rubric: rubricFor(path, module, role, names),
            misconceptions: misconceptionsFor(path, module, role, names),
            standards: standardsFor(path, module, role),
            teacherNotes: teacherNotesFor(path, module, role, names),
            hint: profile.hint(path, module, role, names),
            debug: profile.debug(path, module, role, names)
        };
    }

    var profiles = {
        html: {
            label: "HTML & CSS", mode: "html",
            objective: function (path, module) { return "Build a semantic, styled web artifact for " + module.title + " using exact ids/classes and responsive layout expectations."; },
            explain: function (path, module, role, n) { return "HTML communicates structure; CSS communicates presentation. Keep page order meaningful, then use classes such as ." + n.gridClass + " and ." + n.cardClass + " to make the design testable."; },
            example: function (path, module, role, n) { return "<main id=\"" + n.sectionId + "\" class=\"" + n.shellClass + "\">\n  <section class=\"" + n.gridClass + "\">\n    <article class=\"" + n.cardClass + "\">" + module.title + "</article>\n  </section>\n</main>"; },
            prompt: function (path, module, role, n) { return "Create a page section for " + module.project + ". Required order: header, #" + n.sectionId + ", ." + n.gridClass + ", #" + n.ctaId + ", footer."; },
            starter: function () { return "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <title></title>\n  <style>\n\n  </style>\n</head>\n<body>\n\n</body>\n</html>\n"; },
            checks: function (path, module, role, n) { return [
                { label: "Uses HTML5 doctype and language", type: "all", values: ["<!DOCTYPE html", "<html lang="] },
                { label: "Includes exact section id", type: "regex", pattern: "id=[\"']" + n.sectionId + "[\"']" },
                { label: "Includes exact CTA id", type: "regex", pattern: "id=[\"']" + n.ctaId + "[\"']" },
                { label: "Includes shell, grid, card, and action classes", type: "all", values: [n.shellClass, n.gridClass, n.cardClass, n.actionClass] },
                { label: "Keeps required page order", type: "order", values: ["<header", n.sectionId, n.gridClass, n.ctaId, "<footer"] },
                { label: "Uses semantic main or section content", type: "regex", pattern: "<(main|section|article)\\b", flags: "i" },
                { label: "Uses grid or flex layout", type: "regex", pattern: "display\\s*:\\s*(grid|flex)", flags: "i" },
                { label: "Sets grid-template or flex-wrap", type: "regex", pattern: "grid-template-columns|flex-wrap", flags: "i" },
                { label: "Uses readable spacing and radius", type: "all", values: ["gap", "border-radius"] },
                { label: "Includes module project wording", type: "regex", pattern: escapeRegex(module.project), flags: "i" }
            ]; },
            hint: function (path, module, role, n) { return "Start with the required order, then add CSS for ." + n.gridClass + " and ." + n.cardClass + "."; },
            debug: function () { return "If the robot fails an order check, move the required id/class rather than renaming it."; }
        },
        php: {
            label: "PHP", mode: "php",
            objective: function (path, module) { return "Write PHP that models " + module.title + " with safe output, named data, reusable logic, and a small project response."; },
            explain: function (path, module, role, n) { return "PHP receives data, transforms it, and renders responses. Exact names such as $" + n.code + "_items and " + n.functionName + " make server behavior reviewable."; },
            example: function (path, module, role, n) { return "<?php\n$" + n.code + "_items = ['Plan', 'Build', 'Review'];\nfunction " + n.functionName + "($items) {\n    return array_map('htmlspecialchars', $items);\n}\nforeach (" + n.functionName + "($" + n.code + "_items) as $item) { echo $item; }"; },
            prompt: function (path, module, role, n) { return "Create a PHP response for " + module.project + " using $" + n.code + "_items and function " + n.functionName + "()."; },
            starter: function () { return "<?php\n\n"; },
            checks: function (path, module, role, n) { var checks = [
                { label: "Starts as PHP code", type: "regex", pattern: "<\\?php" },
                { label: "Uses the exact data variable", type: "regex", pattern: "\\$" + n.code + "_items\\s*=" },
                { label: "Defines the exact function", type: "regex", pattern: "function\\s+" + n.functionName + "\\s*\\(" },
                { label: "Uses an array of project data", type: "regex", pattern: "\\[[\\s\\S]*\\]|array\\s*\\(", flags: "i" },
                { label: "Iterates over data", type: "regex", pattern: "foreach\\s*\\(", flags: "i" },
                { label: "Outputs a response", type: "regex", pattern: "echo|print", flags: "i" },
                { label: "Escapes or validates output", type: "regex", pattern: "htmlspecialchars|filter_input|trim|password_hash|prepare\\s*\\(", flags: "i" },
                { label: "Keeps function before foreach use", type: "order", values: ["function " + n.functionName, "foreach"] }
            ]; if (path.tier !== "beginner") checks.push({ label: "Uses class, PDO, exception, or typed design", type: "regex", pattern: "class\\s+|PDO|try\\s*\\{|Throwable|declare\\s*\\(strict_types", flags: "i" }); if (path.tier === "professional") checks.push({ label: "Mentions production concern", type: "regex", pattern: "log|audit|config|secret|transaction|backup|monitor", flags: "i" }); return checks; },
            hint: function (path, module, role, n) { return "Name the data variable first, then write " + n.functionName + "(), then render the result safely."; },
            debug: function () { return "If a server response mixes raw input into HTML, escape it before output."; }
        },
        dart: {
            label: "Dart", mode: "dart",
            objective: function (path, module) { return "Create Dart code for " + module.title + " with typed data, reusable functions/classes, and widget-ready structure."; },
            explain: function (path, module, role, n) { return "Dart rewards explicit types, null-safety, and small reusable classes. A required class like " + n.className + " makes the artifact testable."; },
            example: function (path, module, role, n) { return "class " + n.className + " {\n  final String title;\n  const " + n.className + "(this.title);\n}\n\nList<String> " + n.functionName + "(List<String> items) => items.where((item) => item.isNotEmpty).toList();"; },
            prompt: function (path, module, role, n) { return "Create Dart code for " + module.project + " using class " + n.className + " and function " + n.functionName + "()."; },
            starter: function () { return "// Dart / Flutter practice\n\n"; },
            checks: function (path, module, role, n) { var checks = [
                { label: "Declares the exact class", type: "regex", pattern: "class\\s+" + n.className + "\\b" },
                { label: "Defines the exact function", type: "regex", pattern: n.functionName + "\\s*\\(" },
                { label: "Uses final or const for stable data", type: "regex", pattern: "\\b(final|const)\\b" },
                { label: "Uses List or Map collection", type: "regex", pattern: "\\b(List|Map)<|\\[[\\s\\S]*\\]" },
                { label: "Uses typed String/int/bool data", type: "regex", pattern: "\\b(String|int|bool|double)\\b" },
                { label: "Connects collection to behavior", type: "regex", pattern: "\\.map\\(|for\\s*\\(|where\\s*\\(", flags: "i" },
                { label: "Keeps class before function use", type: "order", values: ["class " + n.className, n.functionName] }
            ]; if (path.tier !== "beginner") checks.push({ label: "Uses async, Future, interface, mixin, or testable boundary", type: "regex", pattern: "Future<|async|await|abstract\\s+class|mixin|implements|test\\(", flags: "i" }); if (path.tier === "professional") checks.push({ label: "Mentions release/performance/architecture concern", type: "regex", pattern: "isolate|profile|repository|monitor|signing|release|architecture", flags: "i" }); return checks; },
            hint: function (path, module, role, n) { return "Define " + n.className + " first, then write " + n.functionName + "() to transform typed data."; },
            debug: function () { return "If Dart complains about null-safety or types, make the value type explicit and avoid using nullable values blindly."; }
        },
        react: {
            label: "React", mode: "jsx",
            objective: function (path, module) { return "Build a React component for " + module.title + " using props, repeated UI, accessible markup, and exact class names."; },
            explain: function (path, module, role, n) { return "React breaks interfaces into components. Props pass data in, map renders repeated items, and className hooks such as ." + n.gridClass + " make styling and review predictable."; },
            example: function (path, module, role, n) { return "function " + n.componentName + "({ title, items }) {\n  return (\n    <section id=\"" + n.sectionId + "\" className=\"" + n.shellClass + "\">\n      {items.map((item) => <article className=\"" + n.cardClass + "\" key={item}>{item}</article>)}\n    </section>\n  );\n}"; },
            prompt: function (path, module, role, n) { return "Create React component " + n.componentName + " for " + module.project + " with props, mapped cards, and exact classes."; },
            starter: function () { return "// React component practice\n\n"; },
            checks: function (path, module, role, n) { var checks = [
                { label: "Declares exact component name", type: "regex", pattern: "(function|const)\\s+" + n.componentName + "\\b" },
                { label: "Returns JSX", type: "regex", pattern: "return\\s*\\(", flags: "i" },
                { label: "Uses props or destructured parameters", type: "regex", pattern: "\\(\\s*\\{[^}]+\\}|props\\.", flags: "i" },
                { label: "Uses map with a key for repeated cards", type: "all", values: [".map", "key="] },
                { label: "Includes exact section id", type: "regex", pattern: "id=[\"']" + n.sectionId + "[\"']" },
                { label: "Includes exact className hooks", type: "all", values: [n.shellClass, n.gridClass, n.cardClass, n.actionClass] },
                { label: "Uses semantic JSX", type: "regex", pattern: "<(section|main|article|header|footer)\\b", flags: "i" },
                { label: "Adds accessible label or heading", type: "regex", pattern: "aria-label|aria-labelledby|<h[1-3]", flags: "i" },
                { label: "Includes grid or flex CSS", type: "regex", pattern: "display\\s*:\\s*(grid|flex)", flags: "i" }
            ]; if (path.tier !== "beginner") checks.push({ label: "Uses state/effect/reducer/custom hook or testable pattern", type: "regex", pattern: "useState|useEffect|useReducer|useMemo|function\\s+use|describe\\(|test\\(", flags: "i" }); if (path.tier === "professional") checks.push({ label: "Mentions production concern", type: "regex", pattern: "error boundary|feature flag|observability|contract|security|performance|cache", flags: "i" }); return checks; },
            hint: function (path, module, role, n) { return "Create " + n.componentName + " first, destructure props, map repeated items, then add CSS for ." + n.gridClass + "."; },
            debug: function () { return "If the UI renders but the robot fails, compare className/id spelling exactly."; }
        },
        python: {
            label: "Python", mode: "python",
            objective: function (path, module) { return "Write Python for " + module.title + " using named data, reusable functions/classes, tests, and readable output."; },
            explain: function (path, module, role, n) { return "Python programs grow by naming values, extracting functions, and testing behavior. Exact names such as " + n.functionName + " make the solution reviewable."; },
            example: function (path, module, role, n) { return "def " + n.functionName + "(items):\n    return [item.strip().title() for item in items if item.strip()]\n\nprint(" + n.functionName + "([' plan ', 'build']))"; },
            prompt: function (path, module, role, n) { return "Create Python code for " + module.project + " using function " + n.functionName + " and a data collection."; },
            starter: function () { return "# Python practice\n\n"; },
            checks: function (path, module, role, n) { var checks = [
                { label: "Defines the exact function", type: "regex", pattern: "def\\s+" + n.functionName + "\\s*\\(" },
                { label: "Uses a list or dictionary", type: "regex", pattern: "\\[[\\s\\S]*\\]|\\{[\\s\\S]*:\\s*[\\s\\S]*\\}" },
                { label: "Transforms or loops over data", type: "regex", pattern: "for\\s+|\\.append\\(|return\\s+\\[", flags: "i" },
                { label: "Prints or returns a useful result", type: "regex", pattern: "print\\s*\\(|return\\s+" },
                { label: "Keeps function before call", type: "order", values: ["def " + n.functionName, n.functionName + "("] }
            ]; if (path.tier !== "beginner") checks.push({ label: "Uses class, exception, typing, JSON, HTTP, or tests", type: "regex", pattern: "class\\s+|try:\\s|except\\s|->|import\\s+json|requests|assert|unittest|pytest", flags: "i" }); if (path.tier === "professional") checks.push({ label: "Mentions production concern", type: "regex", pattern: "logging|config|queue|cache|monitor|security|deployment|recovery", flags: "i" }); return checks; },
            hint: function (path, module, role, n) { return "Define " + n.functionName + " first, then feed it a small list or dictionary and inspect the result."; },
            debug: function () { return "If a check fails, trace whether the function name, data shape, or return/print step is missing."; }
        }
    };

    function profileFor(path) {
        if (path.languageId === "html") return profiles.html;
        return profiles[path.languageId] || profiles.python;
    }

    function buildCourse(path) {
        var profile = profileFor(path);
        var lessons = [];
        path.modules.forEach(function (module) {
            roles.forEach(function (role) {
                lessons.push(commonLesson(path, module, role, lessons.length + 1, profile));
            });
        });
        return { id: path.id, title: path.title, language: path.language, tier: path.tier, color: path.color, icon: path.icon, mode: profile.mode, modules: path.modules, lessons: lessons };
    }

    window.CC_PATH_COURSES = { buildCourse: buildCourse };
}());
