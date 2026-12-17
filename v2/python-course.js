(function () {
    "use strict";

    const modules = [
        { id: "python-beginner-m1", title: "Python thinking", subtitle: "Values, expressions, input, and output" },
        { id: "python-beginner-m2", title: "Decisions and repetition", subtitle: "Conditions, for loops, and while loops" },
        { id: "python-beginner-m3", title: "Reusable programs", subtitle: "Functions, parameters, scope, and modules" },
        { id: "python-beginner-m4", title: "Collections and files", subtitle: "Lists, dictionaries, strings, and safe file work" }
    ];

    const lessons = [
        {
            id: "py-b1-l01", moduleId: "python-beginner-m1", title: "Say it with print", type: "learn", minutes: 12,
            retrieve: "In the turtle lessons, why did command order matter?",
            objective: "Use print() to make a Python program communicate in a deliberate sequence.",
            explain: "Python reads a simple script from top to bottom. The print() function displays a value. Text values are strings and must be surrounded by matching quotes.",
            example: "print(\"Welcome, coder!\")\nprint(\"Your next clue is north.\")",
            prediction: { prompt: "What appears first?", options: ["Your next clue is north.", "Welcome, coder!", "Both on one line"], answer: 1, why: "The first print() call runs before the second one." },
            prompt: "Print a two-line welcome: first your game title, then one instruction for the player.",
            starter: "# Print your title, then an instruction\n",
            checks: [
                { label: "Uses at least two print() calls", type: "count", pattern: "\\bprint\\s*\\(", minimum: 2 },
                { label: "Includes two text strings", type: "count", pattern: "[\\\"'][^\\\"']+[\\\"']", minimum: 2 }
            ],
            hint: "Write two separate lines that each begin with print( and end with ).",
            debug: "If Python reports an unterminated string, check that every opening quote has a matching closing quote."
        },
        {
            id: "py-b1-l02", moduleId: "python-beginner-m1", title: "Name values with variables", type: "learn", minutes: 14,
            retrieve: "Which turtle concept stored a distance so it could be reused?",
            objective: "Assign meaningful variable names and reuse their values.",
            explain: "A variable connects a name to a value. The equals sign assigns the value on its right to the name on its left. Good names make later code easier to predict and change.",
            example: "player_name = \"Mika\"\nscore = 10\nprint(player_name)\nprint(score)",
            prediction: { prompt: "After score = 10, what does print(score) display?", options: ["score", "10", "Nothing"], answer: 1, why: "Without quotes, score means the value stored under that name." },
            prompt: "Create player_name and score variables, then print both variables.",
            starter: "player_name = \"\"\nscore = 0\n\n# Print both values\n",
            checks: [
                { label: "Assigns player_name", type: "regex", pattern: "^\\s*player_name\\s*=", flags: "m" },
                { label: "Assigns a numeric score", type: "regex", pattern: "^\\s*score\\s*=\\s*-?\\d+", flags: "m" },
                { label: "Prints player_name", type: "regex", pattern: "print\\s*\\(\\s*player_name\\s*\\)" },
                { label: "Prints score", type: "regex", pattern: "print\\s*\\(\\s*score\\s*\\)" }
            ],
            hint: "A variable name is not quoted when you want its stored value.",
            debug: "If you write print(\"score\"), Python prints the word score—not the value in score."
        },
        {
            id: "py-b1-l03", moduleId: "python-beginner-m1", title: "Ask for input", type: "learn", minutes: 15,
            retrieve: "How did parameters let a turtle function receive new information?",
            objective: "Collect text with input() and use it in an f-string.",
            explain: "input() pauses a program and returns what the user typed as a string. An f-string places variable values inside text using braces.",
            example: "name = input(\"What is your name? \" )\nprint(f\"Welcome, {name}!\")",
            prediction: { prompt: "If the learner types Ana, what is stored in name?", options: ["The text Ana", "A number", "The prompt question"], answer: 0, why: "input() returns the learner's typed response as text." },
            prompt: "Ask for a favorite animal and print a sentence that includes the answer using an f-string.",
            starter: "favorite_animal = input(\"\")\n\n# Use favorite_animal in an f-string\n",
            checks: [
                { label: "Uses input() with a prompt", type: "regex", pattern: "favorite_animal\\s*=\\s*input\\s*\\(\\s*[\\\"'][^\\\"']+[\\\"']\\s*\\)" },
                { label: "Uses an f-string", type: "regex", pattern: "f[\\\"'][^\\n]*\\{\\s*favorite_animal\\s*\\}" },
                { label: "Prints the sentence", type: "regex", pattern: "print\\s*\\(\\s*f[\\\"']" }
            ],
            hint: "Start the string inside print() with f, then put {favorite_animal} where its value belongs.",
            debug: "Braces only substitute values when the quote is prefixed with f."
        },
        {
            id: "py-b1-l04", moduleId: "python-beginner-m1", title: "Calculate with types", type: "debug", minutes: 17,
            retrieve: "Why did the turtle need numeric distances instead of quoted words?",
            objective: "Convert input text to a number and calculate a new value.",
            explain: "input() always returns a string. int() converts suitable text to a whole number. Python can then add, subtract, multiply, or divide numeric values.",
            example: "age_text = input(\"How old are you? \" )\nage = int(age_text)\nnext_age = age + 1\nprint(next_age)",
            prediction: { prompt: "Why does \"7\" + \"1\" become \"71\"?", options: ["Strings join together", "Python made a math error", "Quotes mean subtraction"], answer: 0, why: "The plus operator joins strings; convert them before arithmetic." },
            prompt: "Repair this program: ask for a number, convert it with int(), double it, and print the result.",
            starter: "number_text = input(\"Choose a number: \" )\nnumber = number_text\ndoubled = number + number\nprint(doubled)\n",
            checks: [
                { label: "Converts the input with int()", type: "regex", pattern: "number\\s*=\\s*int\\s*\\(\\s*number_text\\s*\\)" },
                { label: "Doubles with multiplication", type: "regex", pattern: "doubled\\s*=\\s*number\\s*\\*\\s*2|doubled\\s*=\\s*2\\s*\\*\\s*number" },
                { label: "Prints doubled", type: "regex", pattern: "print\\s*\\(\\s*doubled\\s*\\)" }
            ],
            hint: "Replace number = number_text with number = int(number_text), then use * 2.",
            debug: "A conversion error means the typed text could not be interpreted as a whole number."
        },
        {
            id: "py-b1-l05", moduleId: "python-beginner-m1", title: "Build: Adventure opening", type: "build", minutes: 25,
            retrieve: "Name the four tools from this module: output, variables, input, and numeric conversion.",
            objective: "Combine module skills into the opening scene of a text adventure.",
            explain: "Small programs become useful when individual ideas cooperate. Plan the conversation first: greet, ask, store, calculate, and respond.",
            example: "# A project should be readable from top to bottom.\n# Use comments to name important sections.",
            prediction: { prompt: "Which order produces a sensible conversation?", options: ["Respond, ask, greet", "Greet, ask, respond", "Calculate, greet, ask"], answer: 1, why: "The program must ask before it can use the learner's answer." },
            prompt: "Build an adventure opening that asks for a hero name and age, calculates age next year, and prints a personalized two-line welcome.",
            starter: "# Adventure opening\n",
            checks: [
                { label: "Asks for a hero name", type: "regex", pattern: "\\w*name\\w*\\s*=\\s*input\\s*\\(" },
                { label: "Asks for age", type: "regex", pattern: "\\w*age\\w*\\s*=\\s*(int\\s*\\(\\s*)?input\\s*\\(" },
                { label: "Converts age to an integer", type: "regex", pattern: "int\\s*\\(" },
                { label: "Calculates next year", type: "regex", pattern: "\\w+\\s*=\\s*\\w*age\\w*\\s*\\+\\s*1" },
                { label: "Prints at least two responses", type: "count", pattern: "\\bprint\\s*\\(", minimum: 2 },
                { label: "Personalizes output with an f-string", type: "regex", pattern: "f[\\\"'][^\\n]*\\{" }
            ],
            hint: "Use separate variables for the typed age and converted age if that makes the steps clearer.",
            debug: "Test each stage independently: first inputs, then conversion, then calculation, then final output."
        },
        {
            id: "py-b1-l06", moduleId: "python-beginner-m2", title: "Compare values", type: "learn", minutes: 13,
            retrieve: "A turtle conditional chose behavior using a rule. What two outcomes could a rule have?",
            objective: "Create Boolean expressions with comparison operators.",
            explain: "A comparison produces True or False. Use == for equality, != for difference, and <, <=, >, or >= for numeric order. A single = assigns instead of comparing.",
            example: "score = 12\nprint(score >= 10)  # True\nprint(score == 12)  # True",
            prediction: { prompt: "What is 7 < 5?", options: ["True", "False", "7"], answer: 1, why: "Seven is not less than five, so the comparison is False." },
            prompt: "Create a score variable and print one comparison that checks whether it is at least 20.",
            starter: "score = 0\n\n# Print a comparison\n",
            checks: [
                { label: "Assigns score", type: "regex", pattern: "^\\s*score\\s*=\\s*-?\\d+", flags: "m" },
                { label: "Checks score >= 20", type: "regex", pattern: "score\\s*>=\\s*20" },
                { label: "Prints the comparison", type: "regex", pattern: "print\\s*\\([^\\n]*score\\s*>=\\s*20[^\\n]*\\)" }
            ],
            hint: "The phrase at least translates to >=.",
            debug: "Use == when asking whether values are equal; = changes a variable."
        },
        {
            id: "py-b1-l07", moduleId: "python-beginner-m2", title: "Choose with if", type: "learn", minutes: 17,
            retrieve: "What did an if/else turtle challenge do when its condition changed?",
            objective: "Write an if/elif/else decision with correct indentation.",
            explain: "An if statement runs an indented block when its condition is True. elif adds another test, and else handles everything remaining. A colon opens each block.",
            example: "score = 82\nif score >= 90:\n    print(\"Gold\")\nelif score >= 70:\n    print(\"Silver\")\nelse:\n    print(\"Keep practicing\")",
            prediction: { prompt: "With score = 82, which branch runs?", options: ["Gold", "Silver", "Keep practicing"], answer: 1, why: "82 misses the first condition but satisfies score >= 70." },
            prompt: "Create a temperature decision: hot at 80+, warm at 60+, otherwise cool.",
            starter: "temperature = 72\n\n# Add if, elif, and else branches\n",
            checks: [
                { label: "Tests the hot threshold", type: "regex", pattern: "if\\s+temperature\\s*>=\\s*80\\s*:" },
                { label: "Tests the warm threshold", type: "regex", pattern: "elif\\s+temperature\\s*>=\\s*60\\s*:" },
                { label: "Includes an else branch", type: "regex", pattern: "else\\s*:" },
                { label: "Prints in all three branches", type: "count", pattern: "^[ \\t]+print\\s*\\(", flags: "m", minimum: 3 }
            ],
            hint: "Test the highest threshold first so a hot day is not captured by the warm rule.",
            debug: "If an indented block error appears, use the same four-space indentation inside each branch."
        },
        {
            id: "py-b1-l08", moduleId: "python-beginner-m2", title: "Repeat with for", type: "learn", minutes: 16,
            retrieve: "How did repeat remove copied turtle commands?",
            objective: "Use a for loop with range() when the repeat count is known.",
            explain: "for visits each item in a sequence. range(5) supplies 0, 1, 2, 3, and 4. The indented body runs once for each value.",
            example: "for round_number in range(1, 4):\n    print(f\"Round {round_number}\")",
            prediction: { prompt: "How many times does range(3) run the loop body?", options: ["2", "3", "4"], answer: 1, why: "range(3) contains three values: 0, 1, and 2." },
            prompt: "Print Countdown 3, Countdown 2, and Countdown 1 using one for loop and range().",
            starter: "# Use one for loop\n",
            checks: [
                { label: "Uses one for loop", type: "countExact", pattern: "\\bfor\\b", expected: 1 },
                { label: "Uses range()", type: "regex", pattern: "for\\s+\\w+\\s+in\\s+range\\s*\\(" },
                { label: "Prints from inside the loop", type: "regex", pattern: "for[^:]*:\\s*\\n[ \\t]+print\\s*\\(", flags: "s" },
                { label: "Uses the loop variable in output", type: "regex", pattern: "print\\s*\\(\\s*f[\\\"'][^\\n]*\\{\\s*\\w+\\s*\\}" }
            ],
            hint: "range(3, 0, -1) counts backward from 3 and stops before 0.",
            debug: "The stop value in range() is excluded. Adjust it when your loop runs one time too many or too few."
        },
        {
            id: "py-b1-l09", moduleId: "python-beginner-m2", title: "Repeat while a rule is true", type: "debug", minutes: 18,
            retrieve: "When is a condition checked in an if statement?",
            objective: "Write a bounded while loop that changes the value in its condition.",
            explain: "A while loop repeats as long as its condition remains True. Its body must make progress toward False. Otherwise, the program can loop forever.",
            example: "attempts = 0\nwhile attempts < 3:\n    print(attempts)\n    attempts += 1",
            prediction: { prompt: "What prevents the example from running forever?", options: ["print()", "attempts += 1", "The variable name"], answer: 1, why: "Each update moves attempts closer to making attempts < 3 false." },
            prompt: "Repair the loop so it prints energy values 3, 2, 1 and then stops.",
            starter: "energy = 3\nwhile energy > 0:\n    print(energy)\n    # The update is missing\n",
            checks: [
                { label: "Keeps the bounded while condition", type: "regex", pattern: "while\\s+energy\\s*>\\s*0\\s*:" },
                { label: "Decreases energy inside the loop", type: "regex", pattern: "while[^:]*:\\s*\\n(?:[ \\t]+[^\\n]*\\n)*[ \\t]+energy\\s*(?:-=\\s*1|=\\s*energy\\s*-\\s*1)", flags: "s" },
                { label: "Prints energy", type: "regex", pattern: "print\\s*\\(\\s*energy\\s*\\)" }
            ],
            hint: "Inside the loop, subtract one with energy -= 1.",
            debug: "Before running a while loop, point to the exact line that makes its condition eventually become False."
        },
        {
            id: "py-b1-l10", moduleId: "python-beginner-m2", title: "Build: Number detective", type: "build", minutes: 30,
            retrieve: "When would you choose for, and when would you choose while?",
            objective: "Build a bounded guessing-game structure with input, conversion, conditions, and repetition.",
            explain: "A reliable game loop limits attempts, checks the guess, gives directional feedback, and updates its counter every round.",
            example: "# Plan the states first:\n# correct, too low, too high, and out of attempts",
            prediction: { prompt: "Which safeguard matters most in a classroom browser?", options: ["A colorful title", "A maximum attempt count", "A long variable name"], answer: 1, why: "A bound guarantees the loop terminates even when no guess is correct." },
            prompt: "Build a number detective game with secret_number, at most five attempts, integer input, and correct/too low/too high feedback.",
            starter: "secret_number = 7\nattempts = 0\n\n# Build a bounded guessing loop\n",
            checks: [
                { label: "Uses a bounded while loop", type: "regex", pattern: "while\\s+attempts\\s*<\\s*=?\\s*5\\s*:" },
                { label: "Collects and converts a guess", type: "regex", pattern: "guess\\s*=\\s*int\\s*\\(\\s*input\\s*\\(" },
                { label: "Checks for a correct guess", type: "regex", pattern: "if\\s+guess\\s*==\\s*secret_number\\s*:" },
                { label: "Checks too low", type: "regex", pattern: "elif\\s+guess\\s*<\\s*secret_number\\s*:" },
                { label: "Handles too high with else", type: "regex", pattern: "else\\s*:" },
                { label: "Updates attempts", type: "regex", pattern: "attempts\\s*(?:\\+=\\s*1|=\\s*attempts\\s*\\+\\s*1)" }
            ],
            hint: "Update attempts on every loop pass, not only inside one feedback branch.",
            debug: "Trace the code once with a correct guess and once with an incorrect guess. Confirm both paths either stop or update the counter."
        },
        {
            id: "py-b1-l11", moduleId: "python-beginner-m3", title: "Name a reusable job", type: "learn", minutes: 15,
            retrieve: "Why was square() more useful than copying four turtle sides?",
            objective: "Define and call a function for one focused responsibility.",
            explain: "def creates a function. Its indented body waits until the function is called. A focused function has a clear verb-like name and does one understandable job.",
            example: "def show_instructions():\n    print(\"Find the hidden key.\")\n    print(\"You have three attempts.\")\n\nshow_instructions()",
            prediction: { prompt: "When does the function body run?", options: ["As soon as def is read", "When show_instructions() is called", "Only after input()"], answer: 1, why: "def stores the recipe; the call uses it." },
            prompt: "Define show_rules() with two print calls, then call it once.",
            starter: "# Define the function\n\n# Call the function\n",
            checks: [
                { label: "Defines show_rules()", type: "regex", pattern: "def\\s+show_rules\\s*\\(\\s*\\)\\s*:" },
                { label: "Prints two rules in the body", type: "count", pattern: "^[ \\t]+print\\s*\\(", flags: "m", minimum: 2 },
                { label: "Calls show_rules()", type: "count", pattern: "\\bshow_rules\\s*\\(", minimum: 2 }
            ],
            hint: "The name appears twice: once after def and once later as a call.",
            debug: "If nothing displays, check that the function is called after it is defined."
        },
        {
            id: "py-b1-l12", moduleId: "python-beginner-m3", title: "Accept and return values", type: "learn", minutes: 18,
            retrieve: "How did a size parameter make one turtle function draw several squares?",
            objective: "Use a parameter as input and return a calculated result.",
            explain: "A parameter is a local name filled by an argument at call time. return sends a result back to the caller, allowing the function to participate in a larger program.",
            example: "def double(number):\n    return number * 2\n\nresult = double(6)\nprint(result)",
            prediction: { prompt: "What value is stored in result?", options: ["6", "12", "number"], answer: 1, why: "double(6) returns 6 * 2." },
            prompt: "Define add_bonus(score) that returns score + 10. Call it and store the result in final_score.",
            starter: "def add_bonus(score):\n    # Return the new score\n    pass\n\n# Call the function\n",
            checks: [
                { label: "Defines the score parameter", type: "regex", pattern: "def\\s+add_bonus\\s*\\(\\s*score\\s*\\)\\s*:" },
                { label: "Returns score + 10", type: "regex", pattern: "return\\s+score\\s*\\+\\s*10" },
                { label: "Stores the returned value", type: "regex", pattern: "final_score\\s*=\\s*add_bonus\\s*\\(" }
            ],
            hint: "Replace pass with return score + 10, then assign a call to final_score.",
            debug: "print() displays a value; return hands a value back. They solve different problems."
        },
        {
            id: "py-b1-l13", moduleId: "python-beginner-m3", title: "Keep scope understandable", type: "debug", minutes: 17,
            retrieve: "Where can a loop variable be used while the loop is running?",
            objective: "Keep function inputs and temporary values local instead of depending on hidden global state.",
            explain: "Names created inside a function are local to that call. Passing needed values as parameters makes dependencies visible and functions easier to test.",
            example: "def greeting(name):\n    message = f\"Hello, {name}\"\n    return message\n\nprint(greeting(\"Kai\"))",
            prediction: { prompt: "Where is message available?", options: ["Inside greeting()", "Everywhere forever", "Only inside print()"], answer: 0, why: "message is created in the function's local scope." },
            prompt: "Repair the function so it receives player_name as a parameter and returns the greeting without reading a global name.",
            starter: "player_name = \"Ari\"\n\ndef make_greeting():\n    message = f\"Welcome, {player_name}!\"\n    return message\n\nprint(make_greeting())\n",
            checks: [
                { label: "Accepts player_name as a parameter", type: "regex", pattern: "def\\s+make_greeting\\s*\\(\\s*player_name\\s*\\)\\s*:" },
                { label: "Returns a personalized message", type: "regex", pattern: "return\\s+message" },
                { label: "Passes the name in the call", type: "regex", pattern: "make_greeting\\s*\\(\\s*player_name\\s*\\)" }
            ],
            hint: "Move the dependency into the parentheses in both the definition and call.",
            debug: "A function that quietly reads changing global data can return surprising results. Prefer explicit parameters."
        },
        {
            id: "py-b1-l14", moduleId: "python-beginner-m3", title: "Organize with modules", type: "learn", minutes: 14,
            retrieve: "How does splitting a drawing into functions help another coder understand it?",
            objective: "Import a standard-library module and call a named member clearly.",
            explain: "A module groups related tools. import random makes the module available; random.randint(a, b) clearly shows which module supplies randint.",
            example: "import random\nsecret = random.randint(1, 10)\nprint(secret)",
            prediction: { prompt: "Why keep the random. prefix?", options: ["It identifies the tool's module", "It makes the number larger", "Python requires every name to contain a dot"], answer: 0, why: "The prefix makes the source of randint visible." },
            prompt: "Import random and create dice_roll using random.randint(1, 6), then print it.",
            starter: "# Import the module\n\n# Create and print dice_roll\n",
            checks: [
                { label: "Imports random", type: "regex", pattern: "^\\s*import\\s+random\\s*$", flags: "m" },
                { label: "Creates a six-sided roll", type: "regex", pattern: "dice_roll\\s*=\\s*random\\.randint\\s*\\(\\s*1\\s*,\\s*6\\s*\\)" },
                { label: "Prints dice_roll", type: "regex", pattern: "print\\s*\\(\\s*dice_roll\\s*\\)" }
            ],
            hint: "Use the module name, a dot, then randint(1, 6).",
            debug: "Import errors usually mean the module name is misspelled or unavailable in the environment."
        },
        {
            id: "py-b1-l15", moduleId: "python-beginner-m3", title: "Build: Text toolkit", type: "build", minutes: 32,
            retrieve: "What makes a function reusable instead of tied to one hidden value?",
            objective: "Compose small parameterized functions into a text utility toolkit.",
            explain: "A toolkit is strongest when each function performs one transformation and returns its result. The main program can then combine the tools.",
            example: "# Suggested responsibilities:\n# make_title(text), add_emphasis(text), word_count(text)",
            prediction: { prompt: "Which design is easiest to test?", options: ["One 40-line function", "Three focused functions with returns", "Only global variables"], answer: 1, why: "Small functions isolate behavior and produce checkable results." },
            prompt: "Build make_title(text), add_emphasis(text), and word_count(text). Each must return a value. Call all three with sample text and print their results.",
            starter: "# Text toolkit\n",
            checks: [
                { label: "Defines make_title(text)", type: "regex", pattern: "def\\s+make_title\\s*\\(\\s*text\\s*\\)\\s*:" },
                { label: "Defines add_emphasis(text)", type: "regex", pattern: "def\\s+add_emphasis\\s*\\(\\s*text\\s*\\)\\s*:" },
                { label: "Defines word_count(text)", type: "regex", pattern: "def\\s+word_count\\s*\\(\\s*text\\s*\\)\\s*:" },
                { label: "Returns from each function", type: "count", pattern: "^[ \\t]+return\\b", flags: "m", minimum: 3 },
                { label: "Calls every toolkit function", type: "all", values: ["make_title(", "add_emphasis(", "word_count("] },
                { label: "Prints project results", type: "count", pattern: "\\bprint\\s*\\(", minimum: 3 }
            ],
            hint: "Useful string tools include .title(), .upper(), and .split(). The length of text.split() is a word count.",
            debug: "Test one function at a time with a tiny sample before combining all three."
        },
        {
            id: "py-b1-l16", moduleId: "python-beginner-m4", title: "Keep ordered lists", type: "learn", minutes: 16,
            retrieve: "When did a loop process several similar turtle steps?",
            objective: "Create, update, and loop over a list.",
            explain: "A list stores an ordered, changeable collection. Square brackets create it, append() adds an item, and a for loop processes every item without repeated code.",
            example: "tasks = [\"read\", \"practice\"]\ntasks.append(\"build\")\nfor task in tasks:\n    print(task)",
            prediction: { prompt: "Which item is last after append(\"build\")?", options: ["read", "practice", "build"], answer: 2, why: "append() adds to the end of the list." },
            prompt: "Create a subjects list with three strings, append one more subject, and print every subject with a for loop.",
            starter: "subjects = []\n\n# Add and loop over subjects\n",
            checks: [
                { label: "Starts with at least three list items", type: "regex", pattern: "subjects\\s*=\\s*\\[[^\\]]*[\\\"'][^\\\"']+[\\\"'][^\\]]*,[^\\]]*,[^\\]]*\\]" },
                { label: "Appends one subject", type: "regex", pattern: "subjects\\.append\\s*\\(" },
                { label: "Loops over subjects", type: "regex", pattern: "for\\s+subject\\s+in\\s+subjects\\s*:" },
                { label: "Prints the loop item", type: "regex", pattern: "print\\s*\\(\\s*subject\\s*\\)" }
            ],
            hint: "Place comma-separated strings inside the brackets, then use subjects.append(...).",
            debug: "An index error means code requested a position that does not exist. Looping directly over items often avoids it."
        },
        {
            id: "py-b1-l17", moduleId: "python-beginner-m4", title: "Label data with dictionaries", type: "learn", minutes: 18,
            retrieve: "Why are meaningful variable names better than remembering unlabeled positions?",
            objective: "Store related labeled values in a dictionary and retrieve them by key.",
            explain: "A dictionary connects unique keys to values. It models a record naturally: a learner can have a name, score, and level without relying on numeric positions.",
            example: "player = {\"name\": \"Sam\", \"score\": 12}\nplayer[\"level\"] = 2\nprint(player[\"name\"])",
            prediction: { prompt: "What does player[\"score\"] retrieve?", options: ["The key name", "The value 12", "The entire dictionary"], answer: 1, why: "Square brackets with a key retrieve that key's value." },
            prompt: "Create a book dictionary with title, author, and pages keys. Update pages, then print the title.",
            starter: "book = {}\n\n# Add data, update pages, and print title\n",
            checks: [
                { label: "Defines title, author, and pages keys", type: "all", values: ["\"title\"", "\"author\"", "\"pages\""] },
                { label: "Updates the pages value", type: "regex", pattern: "book\\s*\\[\\s*[\\\"']pages[\\\"']\\s*\\]\\s*=" },
                { label: "Prints the title value", type: "regex", pattern: "print\\s*\\(\\s*book\\s*\\[\\s*[\\\"']title[\\\"']\\s*\\]\\s*\\)" }
            ],
            hint: "A dictionary literal looks like {\"title\": \"...\", \"author\": \"...\", \"pages\": 100}.",
            debug: "A KeyError means the requested key is absent or spelled differently, including capitalization."
        },
        {
            id: "py-b1-l18", moduleId: "python-beginner-m4", title: "Transform strings", type: "debug", minutes: 17,
            retrieve: "Which text-toolkit function split a sentence into words?",
            objective: "Normalize and split strings before comparing user input.",
            explain: "User text can contain unexpected capitalization or spaces. strip() removes outer whitespace, lower() normalizes case, and split() divides text into a list.",
            example: "answer = \"  YES \"\nclean_answer = answer.strip().lower()\nprint(clean_answer == \"yes\")",
            prediction: { prompt: "What is \"  YES \".strip().lower()?", options: ["YES", "yes", "  yes  "], answer: 1, why: "strip() removes outer spaces and lower() changes case." },
            prompt: "Repair the program so YES, yes, or padded versions all match the word yes.",
            starter: "answer = input(\"Continue? \" )\nclean_answer = answer\nif clean_answer == \"yes\":\n    print(\"Continuing\")\n",
            checks: [
                { label: "Strips outer whitespace", type: "regex", pattern: "clean_answer\\s*=\\s*answer[^\\n]*\\.strip\\s*\\(\\s*\\)" },
                { label: "Normalizes to lowercase", type: "regex", pattern: "clean_answer\\s*=\\s*answer[^\\n]*\\.lower\\s*\\(\\s*\\)" },
                { label: "Compares with yes", type: "regex", pattern: "if\\s+clean_answer\\s*==\\s*[\\\"']yes[\\\"']\\s*:" }
            ],
            hint: "Chain both methods: answer.strip().lower().",
            debug: "Normalize at the program boundary, then let later decisions use one predictable representation."
        },
        {
            id: "py-b1-l19", moduleId: "python-beginner-m4", title: "Read files safely", type: "learn", minutes: 19,
            retrieve: "Why should a program release a resource after it finishes using it?",
            objective: "Use a with block to open and read a text file safely.",
            explain: "with open(...) as file opens a resource for a limited block and closes it automatically afterward. Explicit encoding makes text behavior predictable across systems.",
            example: "with open(\"notes.txt\", \"r\", encoding=\"utf-8\") as file:\n    notes = file.read()\nprint(notes)",
            prediction: { prompt: "What does the with statement guarantee after its block?", options: ["The file is deleted", "The file is closed", "The text is encrypted"], answer: 1, why: "The context manager closes the file even if work inside the block fails." },
            prompt: "Open goals.txt for reading with UTF-8, store file.read() in goals, then print goals after the with block.",
            starter: "# Read goals.txt safely\n",
            checks: [
                { label: "Uses a with block", type: "regex", pattern: "with\\s+open\\s*\\(" },
                { label: "Opens goals.txt for reading", type: "regex", pattern: "open\\s*\\(\\s*[\\\"']goals\\.txt[\\\"']\\s*,\\s*[\\\"']r[\\\"']" },
                { label: "Specifies UTF-8", type: "regex", pattern: "encoding\\s*=\\s*[\\\"']utf-8[\\\"']" },
                { label: "Reads into goals", type: "regex", pattern: "goals\\s*=\\s*\\w+\\.read\\s*\\(\\s*\\)" },
                { label: "Prints goals", type: "regex", pattern: "print\\s*\\(\\s*goals\\s*\\)" }
            ],
            hint: "Follow the example structure and change the filename and result variable.",
            debug: "A FileNotFoundError is useful evidence: confirm the working directory and exact filename before changing code."
        },
        {
            id: "py-b1-l20", moduleId: "python-beginner-m4", title: "Build: Classroom quiz", type: "build", minutes: 40,
            retrieve: "Which structures best represent many questions and one question's labeled fields?",
            objective: "Design a quiz from a list of dictionaries, functions, a loop, normalization, and score tracking.",
            explain: "This capstone combines the course's transferable ideas. A list stores question records, dictionaries label each field, a function asks one question, and a loop accumulates results.",
            example: "# Data shape\nquestions = [\n    {\"prompt\": \"2 + 2?\", \"answer\": \"4\"}\n]",
            prediction: { prompt: "Where should score change?", options: ["When the normalized answer matches", "Before asking any question", "Inside the data dictionary"], answer: 0, why: "The comparison supplies evidence that the response is correct." },
            prompt: "Build a three-question quiz using a questions list of dictionaries, ask_question(question), normalized input, a loop, a condition, score updates, and a final score message.",
            starter: "# Python Beginner capstone: Classroom quiz\nquestions = [\n    {\"prompt\": \"\", \"answer\": \"\"},\n]\n",
            checks: [
                { label: "Includes at least three question records", type: "count", pattern: "[\\\"']prompt[\\\"']\\s*:", minimum: 3 },
                { label: "Labels answers", type: "count", pattern: "[\\\"']answer[\\\"']\\s*:", minimum: 3 },
                { label: "Defines ask_question(question)", type: "regex", pattern: "def\\s+ask_question\\s*\\(\\s*question\\s*\\)\\s*:" },
                { label: "Collects input", type: "regex", pattern: "input\\s*\\(" },
                { label: "Normalizes response text", type: "all", values: [".strip()", ".lower()"] },
                { label: "Loops over questions", type: "regex", pattern: "for\\s+question\\s+in\\s+questions\\s*:" },
                { label: "Checks the answer", type: "regex", pattern: "if[^\\n]*==[^:]*:" },
                { label: "Updates score", type: "regex", pattern: "score\\s*(?:\\+=\\s*1|=\\s*score\\s*\\+\\s*1)" },
                { label: "Prints a final score", type: "regex", pattern: "print\\s*\\(\\s*f[\\\"'][^\\n]*\\{\\s*score\\s*\\}" }
            ],
            hint: "Have ask_question return True or False. The main loop can update score when the returned value is True.",
            debug: "Test the data, function, one question, loop, and score separately before running the complete quiz design."
        }
    ];

    window.PYTHON_BEGINNER = { id: "python-beginner", title: "Python Beginner", modules, lessons };
}());
