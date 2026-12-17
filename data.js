const DATA_CHALLENGES = {
    "challenges": {
        "K_S1C1": {
            "title": "First Steps",
            "goal": "Move the turtle forward to the target.",
            "learningObjective": "To move the turtle, type `forward(100)`. This tells the computer to move the turtle 100 steps forward.",
            "startPosition": {
                "x": 50,
                "y": 200,
                "angle": 0
            },
            "target": {
                "x": 350,
                "y": 200,
                "radius": 15
            }
        },
        "K_S1C2": {
            "title": "A Simple Turn",
            "goal": "Turn the turtle to face the target, then move forward.",
            "learningObjective": "First turn the turtle with `turn(90)`, then move it with `forward(100)`.",
            "startPosition": {
                "x": 200,
                "y": 350,
                "angle": 0
            },
            "target": {
                "x": 200,
                "y": 50,
                "radius": 15
            }
        },
        "K_S1C3": {
            "title": "Box Step 1: Forward and Turn",
            "goal": "Move forward, turn right, and move forward again.",
            "learningObjective": "Try this sequence:<br>1. `forward(100)`<br>2. `turn(90)`<br>3. `forward(100)`",
            "startPosition": {
                "x": 100,
                "y": 300,
                "angle": 0
            },
            "target": {
                "x": 200,
                "y": 200,
                "radius": 15
            }
        },
        "K_S1C4": {
            "title": "Box Step 2: Two Sides",
            "goal": "Draw two sides of a square.",
            "learningObjective": "You need to go forward, turn, and go forward again. <br>Example: `forward(100)` then `turn(90)`.",
            "startPosition": {
                "x": 100,
                "y": 300,
                "angle": 0
            },
            "target": {
                "x": 200,
                "y": 200,
                "radius": 15
            }
        },
        "K_S1C5": {
            "title": "Box Step 3: Three Sides",
            "goal": "Draw three sides of a square.",
            "learningObjective": "Keep going! <br>`forward(100)`<br>`turn(90)`<br>`forward(100)`<br>`turn(90)`<br>`forward(100)`",
            "startPosition": {
                "x": 100,
                "y": 300,
                "angle": 0
            },
            "target": {
                "x": 100,
                "y": 200,
                "radius": 15
            }
        },
        "K_S1C6": {
            "title": "Complete the Square",
            "goal": "Draw a full square and return to the start.",
            "learningObjective": "Finish the square by adding one last turn and forward move.",
            "startPosition": {
                "x": 100,
                "y": 300,
                "angle": 0
            },
            "target": {
                "x": 100,
                "y": 300,
                "radius": 15
            }
        },
        "K_S1C7": {
            "title": "Staircase",
            "goal": "Climb the stairs! Forward, Turn, Forward, Turn...",
            "learningObjective": "Pattern: `forward(50)`, `turn(90)`, `forward(50)`, `turn(-90)`. Repeat this!",
            "startPosition": {
                "x": 50,
                "y": 350,
                "angle": 0
            },
            "target": {
                "x": 350,
                "y": 50,
                "radius": 25
            }
        },
        "G1_S1C1": {
            "title": "Pen Colors",
            "goal": "Draw a red line, then a blue line.",
            "learningObjective": "Learn the 'setColor(c)' command to change the turtle's trail color.",
            "startPosition": {
                "x": 50,
                "y": 200,
                "angle": 0
            },
            "target": {
                "x": 350,
                "y": 200,
                "radius": 15
            }
        },
        "G1_S1C2": {
            "title": "Lift the Pen",
            "goal": "Move to a new spot without drawing a line.",
            "learningObjective": "Learn 'penUp()' and 'penDown()' to control when the turtle draws.",
            "startPosition": {
                "x": 50,
                "y": 100,
                "angle": 0
            },
            "target": {
                "x": 350,
                "y": 300,
                "radius": 15
            }
        },
        "G1_S1C3": {
            "title": "Dashed Line",
            "goal": "Draw a dashed line across the screen.",
            "learningObjective": "Combine pen controls with movement.",
            "startPosition": {
                "x": 50,
                "y": 200,
                "angle": 0
            },
            "target": {
                "x": 350,
                "y": 200,
                "radius": 15
            }
        },
        "G1_S1C4": {
            "title": "Introduction to Loops",
            "goal": "Use a loop to draw a square (conceptually - manual repetition for now).",
            "learningObjective": "Recognizing patterns that can be looped.",
            "startPosition": {
                "x": 150,
                "y": 250,
                "angle": 0
            },
            "target": {
                "x": 150,
                "y": 250,
                "radius": 15
            }
        },
        "G1_S1C5": {
            "title": "Triangle",
            "goal": "Draw an equilateral triangle.",
            "learningObjective": "Turning other than 90 degrees.",
            "startPosition": {
                "x": 150,
                "y": 250,
                "angle": 0
            },
            "target": {
                "x": 150,
                "y": 250,
                "radius": 15
            }
        },
        "G1_S1C6": {
            "title": "Looping Colors",
            "goal": "Change colors for each side of a shape.",
            "learningObjective": "Sequencing state changes.",
            "startPosition": {
                "x": 150,
                "y": 250,
                "angle": 0
            },
            "target": {
                "x": 150,
                "y": 250,
                "radius": 15
            }
        },
        "G1_S1C7": {
            "title": "House",
            "goal": "Draw a square with a triangle on top.",
            "learningObjective": "Combining shapes.",
            "startPosition": {
                "x": 150,
                "y": 300,
                "angle": 0
            },
            "target": {
                "x": 150,
                "y": 300,
                "radius": 15
            }
        },
        "G2_S1C1": {
            "title": "My First Function",
            "goal": "Define a sequence of commands to draw a shape, then call it.",
            "learningObjective": "Understand the concept of abstraction by defining and calling a simple function.",
            "startPosition": {
                "x": 100,
                "y": 200,
                "angle": 0
            },
            "target": {
                "x": 300,
                "y": 200,
                "radius": 15
            }
        },
        "G2_S1C2": {
            "title": "Function with Parameters",
            "goal": "Create a function that takes a 'size' parameter to draw shapes of different sizes.",
            "learningObjective": "Learn how to make functions more flexible with parameters.",
            "startPosition": {
                "x": 100,
                "y": 200,
                "angle": 0
            },
            "target": {
                "x": 300,
                "y": 200,
                "radius": 15
            }
        },
        "G1_C1": {
            "title": "Move Forward",
            "goal": "Move the turtle forward to the target.",
            "learningObjective": "Learn the 'forward(n)' command to move the turtle.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 350, "y": 200, "radius": 15 }
        },
        "G1_C2": {
            "title": "Turn Right",
            "goal": "Turn the turtle to face the target.",
            "learningObjective": "Learn the 'turn(d)' command to change the turtle's direction.",
            "startPosition": { "x": 200, "y": 200, "angle": 0 },
            "target": { "x": 200, "y": 300, "radius": 15 }
        },
        "G1_C3": {
            "title": "Draw a Line and Turn",
            "goal": "Move forward and then turn left.",
            "learningObjective": "Practice sequencing two commands.",
            "startPosition": { "x": 100, "y": 300, "angle": 0 },
            "target": { "x": 200, "y": 200, "radius": 15 }
        },
        "G1_C4": {
            "title": "Draw a Square",
            "goal": "Draw a full square by repeating commands.",
            "learningObjective": "Understand how to create shapes with a sequence of commands.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G1_C5": {
            "title": "Pen Up and Down",
            "goal": "Draw two separate lines.",
            "learningObjective": "Learn to use 'penUp()' and 'penDown()' to control drawing.",
            "startPosition": { "x": 50, "y": 150, "angle": 0 },
            "target": { "x": 350, "y": 250, "radius": 15 }
        },
        "G1_C6": {
            "title": "Changing Colors",
            "goal": "Draw a red line and then a blue line.",
            "learningObjective": "Learn to use 'setColor(c)' to change the pen color.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 350, "y": 200, "radius": 15 }
        },
        "G2_C1": {
            "title": "Loop a Square",
            "goal": "Draw a square using the 'repeat' command.",
            "learningObjective": "Learn how to use loops to repeat commands and write more efficient code.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G2_C2": {
            "title": "Loop a Triangle",
            "goal": "Draw an equilateral triangle using the 'repeat' command.",
            "learningObjective": "Practice using loops with different angles.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G2_C3": {
            "title": "Loop a Pentagon",
            "goal": "Draw a pentagon using a loop.",
            "learningObjective": "Calculate the correct angle for a 5-sided shape (360/5).",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G2_C4": {
            "title": "Dashed Line with a Loop",
            "goal": "Draw a dashed line using a loop.",
            "learningObjective": "Combine pen controls and movement inside a loop.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 350, "y": 200, "radius": 15 }
        },
        "G3_C1": {
            "title": "Function for a Square",
            "goal": "Define and use a function to draw a square.",
            "learningObjective": "Learn to create functions to reuse code.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G3_C2": {
            "title": "Function with a Size Parameter",
            "goal": "Create a function that can draw squares of any size.",
            "learningObjective": "Learn to use parameters to make functions more powerful.",
            "startPosition": { "x": 100, "y": 300, "angle": 0 },
            "target": { "x": 300, "y": 100, "radius": 15 }
        },
        "G3_C3": {
            "title": "Function to Draw a House",
            "goal": "Combine a square and a triangle function to draw a house.",
            "learningObjective": "Learn to compose functions to create more complex drawings.",
            "startPosition": { "x": 150, "y": 300, "angle": 0 },
            "target": { "x": 150, "y": 300, "radius": 15 }
        },
        "G4_C1": {
            "title": "Variable for Length",
            "goal": "Use a variable to control the length of a line.",
            "learningObjective": "Learn to declare and use variables to store values.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 350, "y": 200, "radius": 15 }
        },
        "G4_C2": {
            "title": "Growing Spiral",
            "goal": "Use a variable that changes in a loop to draw a spiral.",
            "learningObjective": "Learn how to modify variables within a loop.",
            "startPosition": { "x": 200, "y": 200, "angle": 0 },
            "target": { "x": 200, "y": 200, "radius": 50 }
        },
        "G4_C3": {
            "title": "Math with Variables",
            "goal": "Draw a half-square using a variable and division.",
            "learningObjective": "Learn to perform simple arithmetic operations on variables.",
            "startPosition": { "x": 100, "y": 300, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G5_C1": {
            "title": "Conditional Color",
            "goal": "Draw a line that changes color halfway.",
            "learningObjective": "Learn to use 'if' statements to control program flow.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 350, "y": 200, "radius": 15 }
        },
        "G5_C2": {
            "title": "Wall Bounce",
            "goal": "Make the turtle turn around when it hits a 'wall'.",
            "learningObjective": "Use 'if' statements with position-based conditions.",
            "startPosition": { "x": 50, "y": 200, "angle": 0 },
            "target": { "x": 50, "y": 200, "radius": 15 }
        },
        "G5_C3": {
            "title": "If/Else Branching",
            "goal": "Draw a shape with alternating colors using an if/else statement.",
            "learningObjective": "Learn to use if/else statements for branching logic.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G6_C1": {
            "title": "Concentric Shapes",
            "goal": "Draw multiple nested squares of increasing sizes.",
            "learningObjective": "Master variables inside nested loops.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G6_C2": {
            "title": "Rotated Polygon Flower",
            "goal": "Rotate a polygon multiple times inside a loop to draw a geometric flower.",
            "learningObjective": "Apply rotation matrices inside nested loops.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G7_C1": {
            "title": "Quadrant Painter",
            "goal": "Paint different colors based on coordinate quadrants.",
            "learningObjective": "Understand relational coordinates and nested conditionals.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G7_C2": {
            "title": "Dynamic Bouncer",
            "goal": "Draw a bouncing path that stays inside boundaries using if checks.",
            "learningObjective": "Apply complex conditional checks to position vectors.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G8_C1": {
            "title": "Variable Step Tracker",
            "goal": "Scale turtle turns dynamically based on variable values.",
            "learningObjective": "Apply scaling operations to variables.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G8_C2": {
            "title": "Dynamic Spiral Architect",
            "goal": "Draw a spiral with continuous angle adjustments.",
            "learningObjective": "Learn to modify variables incrementally inside a loop.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G9_C1": {
            "title": "Universal Polygon Generator",
            "goal": "Write a function drawPolygon(sides, size) that works for any shape.",
            "learningObjective": "Master writing functions with multiple parameters.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G9_C2": {
            "title": "Sized Pattern Builder",
            "goal": "Combine the universal polygon function with nested loop iterations.",
            "learningObjective": "Nest parameter-passing functions inside loops.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G10_C1": {
            "title": "Color Sequence Walk",
            "goal": "Loop through an array of colors and apply them sequentially.",
            "learningObjective": "Learn to iterate through lists/arrays in coding.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G10_C2": {
            "title": "Custom Path Array",
            "goal": "Read a sequence of distances from an array and follow them.",
            "learningObjective": "Use indexed elements from lists to guide turtle directions.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G11_C1": {
            "title": "Recursive Tree",
            "goal": "Draw a fractal tree using a function that calls itself.",
            "learningObjective": "Understand the concept of recursive programming.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G11_C2": {
            "title": "Koch Snowflake Edge",
            "goal": "Draw a recursive fractal snowflake edge.",
            "learningObjective": "Apply complex recursion to geometric shapes.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G12_C1": {
            "title": "Custom Turtle Object",
            "goal": "Instantiate a second turtle object and move both independently.",
            "learningObjective": "Learn object creation and state management in OOP.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        },
        "G12_C2": {
            "title": "Turtle Collision Check",
            "goal": "Check for coordinate collisions between two active turtles.",
            "learningObjective": "Apply distance check algorithms to independent objects.",
            "startPosition": { "x": 150, "y": 250, "angle": 0 },
            "target": { "x": 150, "y": 250, "radius": 15 }
        }
    },
    "curriculum": {
        "K": {
            "1": [
                "K_S1C1",
                "K_S1C2",
                "K_S1C3",
                "K_S1C4",
                "K_S1C5",
                "K_S1C6",
                "K_S1C7"
            ]
        },
        "1": {
            "1": [
                "G1_S1C1",
                "G1_S1C2",
                "G1_S1C3",
                "G1_S1C4",
                "G1_S1C5",
                "G1_S1C6",
                "G1_S1C7"
            ],
            "2": ["G1_C1", "G1_C2", "G1_C3", "G1_C4", "G1_C5", "G1_C6"]
        },
        "2": {
            "1": [
                "G2_S1C1",
                "G2_S1C2"
            ],
            "2": ["G2_C1", "G2_C2", "G2_C3", "G2_C4"]
        },
        "3": {
            "1": ["G3_C1", "G3_C2", "G3_C3"]
        },
        "4": {
            "1": ["G4_C1", "G4_C2", "G4_C3"]
        },
        "5": {
            "1": ["G5_C1", "G5_C2", "G5_C3"]
        },
        "6": {
            "1": ["G6_C1", "G6_C2"]
        },
        "7": {
            "1": ["G7_C1", "G7_C2"]
        },
        "8": {
            "1": ["G8_C1", "G8_C2"]
        },
        "9": {
            "1": ["G9_C1", "G9_C2"]
        },
        "10": {
            "1": ["G10_C1", "G10_C2"]
        },
        "11": {
            "1": ["G11_C1", "G11_C2"]
        },
        "12": {
            "1": ["G12_C1", "G12_C2"]
        }
    }
};

const DATA_LAYOUTS = {
    "default": {
        "title": "Default View",
        "areas": [
            "'instructions visualization'",
            "'editor editor'"
        ]
    },
    "focus-code": {
        "title": "Focus on Code",
        "areas": [
            "'editor editor'",
            "'instructions visualization'"
        ]
    },
    "side-by-side": {
        "title": "Side-by-Side",
        "areas": [
            "'instructions editor visualization'"
        ]
    }
};

const DATA_SHOP = {
    currencyName: "Points",
    items: [
        { id: "bg_none", name: "Plain Background", slot: "background", cost: 0, emoji: "⬜", description: "Keep it simple." },
        { id: "bg_sky", name: "Sky Background", slot: "background", cost: 40, emoji: "🌤️", description: "A bright day for coding." },
        { id: "bg_space", name: "Space Background", slot: "background", cost: 75, emoji: "🌌", description: "Launch into loops." },
        { id: "bg_sunset", name: "Sunset Background", slot: "background", cost: 60, emoji: "🌅", description: "A warm sunset view." },
        { id: "bg_ocean", name: "Ocean Background", slot: "background", cost: 90, emoji: "🌊", description: "Under the sea adventure." },
        { id: "bg_neon", name: "Neon Grid", slot: "background", cost: 110, emoji: "📟", description: "Welcome to the digital grid." },
        { id: "bg_volcano", name: "Volcano Caldera", slot: "background", cost: 130, emoji: "🌋", description: "Watch out for hot lava coding!" },
        { id: "bg_aurora", name: "Northern Lights", slot: "background", cost: 150, emoji: "🌌", description: "A shimmering curtain of green light." },
        { id: "bg_cyberpunk", name: "Cyberpunk City", slot: "background", cost: 175, emoji: "🌃", description: "Neon streets and high tech." },

        { id: "hat_none", name: "No Hat", slot: "hat", cost: 0, emoji: "➖", description: "No hat equipped." },
        { id: "hat_party", name: "Party Hat", slot: "hat", cost: 30, emoji: "🥳", description: "Celebrate your success!" },
        { id: "hat_cap", name: "Cool Cap", slot: "hat", cost: 35, emoji: "🧢", description: "For challenge champions." },
        { id: "hat_sombrero", name: "Sombrero", slot: "hat", cost: 45, emoji: "👒", description: "A wide-brimmed party hat." },
        { id: "hat_pirate", name: "Pirate Hat", slot: "hat", cost: 50, emoji: "🏴‍☠️", description: "Ahoy, matey! Time to code." },
        { id: "hat_detective", name: "Detective Fedora", slot: "hat", cost: 65, emoji: "🕵️", description: "Search for bugs in style." },
        { id: "hat_top", name: "Top Hat", slot: "hat", cost: 80, emoji: "🎩", description: "Elegant problem-solver vibes." },
        { id: "hat_grad", name: "Graduation Cap", slot: "hat", cost: 95, emoji: "🎓", description: "Show off your coding degree!" },
        { id: "hat_space_helmet", name: "Space Helmet", slot: "hat", cost: 110, emoji: "🧑‍🚀", description: "Oxygen is critical for logic." },
        { id: "hat_halo", name: "Angel Halo", slot: "hat", cost: 135, emoji: "😇", description: "Renders a golden glow." },
        { id: "hat_crown", name: "Crown", slot: "hat", cost: 150, emoji: "👑", description: "Earned by hard work." },

        { id: "shell_none", name: "Default Shell", slot: "shell", cost: 0, emoji: "🟩", description: "Classic turtle style." },
        { id: "shell_ruby", name: "Ruby Shell", slot: "shell", cost: 115, emoji: "🟥", description: "A polished fiery red shell." },
        { id: "shell_gold", name: "Golden Shell", slot: "shell", cost: 120, emoji: "🟨", description: "Shiny rewards for persistence." },
        { id: "shell_lava", name: "Lava Shell", slot: "shell", cost: 130, emoji: "🔥", description: "Radiating heat waves." },
        { id: "shell_space", name: "Space Shell", slot: "shell", cost: 140, emoji: "🛸", description: "An alien-tech shell." },
        { id: "shell_emerald", name: "Emerald Shell", slot: "shell", cost: 160, emoji: "🟢", description: "Pure green crystal." },
        { id: "shell_diamond", name: "Diamond Shell", slot: "shell", cost: 180, emoji: "💎", description: "Sparkling diamond toughness." },
        { id: "shell_cyber", name: "Neon Cyber Shell", slot: "shell", cost: 190, emoji: "🧬", description: "A high-tech grid-pattern shell." },
        { id: "shell_rainbow", name: "Rainbow Shell", slot: "shell", cost: 200, emoji: "🌈", description: "Color your journey." }
    ],
    starterInventory: ["bg_none", "hat_none", "shell_none"]
};

const DATA_PROJECTS = {
    projects: [
        {
            id: "project_house_builder",
            title: "Project: House Builder",
            description: "Use functions to draw a house, step by step.",
            steps: ["G3_C1", "G3_C2", "G3_C3"],
            reward: { points: 120, grantItemIds: ["bg_sky"] }
        },
        {
            id: "project_spiral_artist",
            title: "Project: Spiral Artist",
            description: "Use variables and loops to draw a growing spiral.",
            steps: ["G4_C1", "G4_C2"],
            reward: { points: 100, grantItemIds: ["shell_gold"] }
        },
        {
            id: "project_decision_designer",
            title: "Project: Decision Designer",
            description: "Learn conditionals by creating art that changes based on rules.",
            steps: ["G5_C1", "G5_C3"],
            reward: { points: 140, grantItemIds: ["hat_cap"] }
        },
        {
            id: "project_shape_master",
            title: "Project: Shape Master",
            description: "Combine loops to draw triangles, pentagons, and dashed lines.",
            steps: ["G2_C2", "G2_C3", "G2_C4"],
            reward: { points: 110, grantItemIds: ["shell_ruby"] }
        },
        {
            id: "project_color_explorer",
            title: "Project: Color Explorer",
            description: "Discover how colors change code states by drawing multi-colored tracks.",
            steps: ["G1_S1C1", "G1_S1C6", "G1_C6"],
            reward: { points: 90, grantItemIds: ["bg_sunset"] }
        },
        {
            id: "project_stair_climber",
            title: "Project: Stair Climber",
            description: "Combine turns and forward steps to build staircases of different patterns.",
            steps: ["K_S1C7", "G1_C3"],
            reward: { points: 80, grantItemIds: ["hat_party"] }
        },
        {
            id: "project_foundation_builder",
            title: "Project: Foundation Builder",
            description: "Learn the core basics of movement by taking your first steps and drawing simple squares.",
            steps: ["K_S1C1", "K_S1C4", "K_S1C6"],
            reward: { points: 70, grantItemIds: ["bg_ocean"] }
        },
        {
            id: "project_loop_artist",
            title: "Project: Loop Artist",
            description: "Harness repetition to draw complex patterns and shapes efficiently.",
            steps: ["G1_S1C4", "G2_C1", "G2_C3"],
            reward: { points: 110, grantItemIds: ["hat_pirate"] }
        },
        {
            id: "project_master_programmer",
            title: "Project: Master Programmer",
            description: "Compose functions and variables to create multi-size architectural shapes.",
            steps: ["G2_S1C2", "G3_C2", "G4_C1"],
            reward: { points: 130, grantItemIds: ["hat_grad"] }
        },
        {
            id: "project_math_motion",
            title: "Project: Math & Motion",
            description: "Manipulate variables with equations to draw spirals and custom ratios.",
            steps: ["G4_C2", "G4_C3"],
            reward: { points: 90, grantItemIds: ["shell_space"] }
        },
        {
            id: "project_smart_navigator",
            title: "Project: Smart Navigator",
            description: "Teach the turtle logic to make smart choices when it hits boundaries or changes states.",
            steps: ["G5_C1", "G5_C2", "G5_C3"],
            reward: { points: 150, grantItemIds: ["shell_diamond"] }
        },
        {
            id: "project_visual_stylist",
            title: "Project: Visual Stylist",
            description: "Master pen placement and alternating colored lines to draw premium visuals.",
            steps: ["G1_S1C2", "G1_S1C3", "G1_C5"],
            reward: { points: 80, grantItemIds: ["bg_neon"] }
        }
    ]
};

// Initialize global data
window.ALL_DATA = {
    ...DATA_CHALLENGES,
    layouts: DATA_LAYOUTS,
    shop: DATA_SHOP,
    projects: DATA_PROJECTS.projects
};
