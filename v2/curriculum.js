(function () {
    "use strict";

    const concepts = {
        sequence: ["Sequence", "Put instructions in a reliable order."],
        direction: ["Direction & angles", "Predict movement and turns."],
        patterns: ["Patterns", "Notice repeated structure before coding."],
        decomposition: ["Decomposition", "Split a large problem into smaller steps."],
        loops: ["Loops", "Repeat a useful sequence without copying it."],
        functions: ["Functions", "Name and reuse a solution."],
        parameters: ["Parameters", "Let reusable solutions accept inputs."],
        variables: ["Variables", "Store and change information."],
        arithmetic: ["Arithmetic", "Transform values with calculations."],
        conditionals: ["Conditionals", "Choose behavior using a rule."],
        debugging: ["Debugging", "Test, find a mismatch, and revise."],
        lists: ["Lists & Arrays", "Store multiple values in one collection."],
        recursion: ["Recursion", "Solve problems by letting a function call itself."],
        oop: ["OOP & State", "Build independent objects with their own behavior."]
    };

    const challengeSkills = {
        K_S1C1: ["sequence"], K_S1C2: ["sequence", "direction"],
        K_S1C3: ["sequence", "direction"], K_S1C4: ["sequence", "direction"],
        K_S1C5: ["patterns", "direction"], K_S1C6: ["decomposition", "patterns"],
        K_S1C7: ["patterns", "direction"],
        G1_S1C1: ["sequence"], G1_S1C2: ["sequence", "decomposition"],
        G1_S1C3: ["patterns", "sequence"], G1_S1C4: ["patterns", "loops"],
        G1_S1C5: ["direction", "patterns"], G1_S1C6: ["patterns", "sequence"],
        G1_S1C7: ["decomposition", "patterns"],
        G1_C1: ["sequence"], G1_C2: ["direction"], G1_C3: ["sequence", "direction"],
        G1_C4: ["patterns"], G1_C5: ["sequence"], G1_C6: ["sequence"],
        G2_S1C1: ["functions", "decomposition"], G2_S1C2: ["functions", "parameters"],
        G2_C1: ["loops", "patterns"], G2_C2: ["loops", "direction"],
        G2_C3: ["loops", "arithmetic"], G2_C4: ["loops", "sequence"],
        G3_C1: ["functions", "loops"], G3_C2: ["functions", "parameters"],
        G3_C3: ["functions", "decomposition"],
        G4_C1: ["variables"], G4_C2: ["variables", "loops"], G4_C3: ["variables", "arithmetic"],
        G5_C1: ["conditionals", "variables"], G5_C2: ["conditionals", "debugging"],
        G5_C3: ["conditionals", "patterns"],
        G6_C1: ["loops", "variables"], G6_C2: ["loops", "direction"],
        G7_C1: ["conditionals", "variables"], G7_C2: ["conditionals", "debugging"],
        G8_C1: ["variables", "arithmetic"], G8_C2: ["variables", "loops"],
        G9_C1: ["functions", "parameters"], G9_C2: ["functions", "loops"],
        G10_C1: ["lists", "sequence"], G10_C2: ["lists", "variables"],
        G11_C1: ["recursion", "decomposition"], G11_C2: ["recursion", "direction"],
        G12_C1: ["oop", "variables"], G12_C2: ["oop", "conditionals"]
    };

    const languages = {
        ai_prompting: {
            name: "A.I. Prompting", icon: "🤖", color: "#8b5cf6",
            beginner: [
                ["Role & expert persona", "assigning roles, adding constraints, and defining outcomes", "Expert assistant prompt"],
                ["Context & delimiters", "structuring text inputs, using triple backticks, and XML tag separation", "Context formatting prompt"],
                ["Action instructions", "imperative verbs, output templates, and format limits (JSON/Markdown)", "Instruction formulation prompt"],
                ["Iterative refinement", "evaluating responses, providing corrective feedback, and temperature parameters", "Refined tutor assistant prompt"]
            ],
            intermediate: [
                ["Chain of thought", "step-by-step thinking instructions, logic paths, and hidden reasoning", "Math logic reasoning prompt"],
                ["Few-shot examples", "providing few-shot inputs/outputs, context samples, and pattern learning", "Classification helper prompt"],
                ["Art & image prompts", "Midjourney styles, camera/light, aspect ratios, and render parameters", "Midjourney design brief prompt"],
                ["Assistant instructions", "system instructions, structured outputs, JSON schema, and tool parameters", "API-ready system prompt"]
            ],
            professional: [
                ["Prompt chaining", "serial execution chains, parsing outputs, and reducing context windows", "Chained analysis script prompt"],
                ["Multi-agent systems", "defining specialist agents, critics, collaboration, and communication", "Multi-agent debate prompt"],
                ["Context optimization", "summarizing context, token conservation, and long-document templates", "Pruned knowledge base prompt"],
                ["Safety & guardrails", "jailbreak prevention, input validation templates, and content filtering", "Production-grade prompt guardrail"]
            ]
        },
        python: {
            name: "Python", icon: "🐍", color: "#3776ab",
            beginner: [
                ["Python thinking", "values, expressions, input, and output", "Choose-your-own-adventure"],
                ["Decisions and repetition", "conditions, for loops, and while loops", "Number detective game"],
                ["Reusable programs", "functions, parameters, scope, and modules", "Text utility toolkit"],
                ["Collections and files", "lists, dictionaries, strings, and files", "Classroom quiz app"]
            ],
            intermediate: [
                ["Program design", "classes, dataclasses, composition, and exceptions", "School library model"],
                ["Data and APIs", "JSON, HTTP, validation, and persistence", "Data explorer"],
                ["Testing and tooling", "unit tests, typing, environments, and debugging", "Harden an app"],
                ["Algorithms", "searching, sorting, recursion, and complexity", "Route planner"]
            ],
            professional: [
                ["Production architecture", "packages, boundaries, configuration, and logging", "Maintainable service"],
                ["Concurrency and performance", "async I/O, profiling, caching, and queues", "Concurrent job runner"],
                ["Reliable delivery", "security, CI, deployment, monitoring, and recovery", "Operated service"],
                ["Professional capstone", "requirements, design review, tests, and documentation", "Portfolio Python system"]
            ]
        },
        html: {
            name: "HTML & CSS", icon: "🌐", color: "#e34f26",
            beginner: [
                ["Meaningful pages", "structure, text, links, images, and paths", "Personal learning page"],
                ["Accessible structure", "landmarks, forms, tables, and labels", "Accessible club signup"],
                ["Visual foundations", "cascade, box model, typography, color, and spacing", "Styled article"],
                ["Responsive layouts", "flexbox, grid, media queries, and mobile-first design", "School website"]
            ],
            intermediate: [
                ["Design systems", "tokens, components, states, and reusable patterns", "Component library"],
                ["Advanced layout", "intrinsic sizing, container queries, and modern CSS", "Complex dashboard"],
                ["Inclusive interfaces", "WCAG patterns, keyboard flow, motion, and testing", "Accessibility repair"],
                ["Web performance", "responsive media, loading, rendering, and metrics", "Optimized media page"]
            ],
            professional: [
                ["Scalable front ends", "architecture, naming, governance, and documentation", "Organization UI system"],
                ["Cross-browser quality", "progressive enhancement, fallbacks, and test matrices", "Resilient public service"],
                ["Performance engineering", "critical rendering, budgets, monitoring, and remediation", "Performance-budget release"],
                ["Professional capstone", "discovery, prototype, accessibility review, and handoff", "Production-ready site"]
            ]
        },
        php: {
            name: "PHP", icon: "🐘", color: "#777bb4",
            beginner: [
                ["Server-side foundations", "requests, responses, variables, arrays, and templates", "Dynamic greeting site"],
                ["Forms and validation", "GET, POST, sanitization, validation, and errors", "Safe feedback form"],
                ["Sessions and files", "cookies, sessions, includes, and file persistence", "Session quiz"],
                ["MySQL foundations", "SQL, PDO, prepared statements, and CRUD", "Reading-list app"]
            ],
            intermediate: [
                ["Application structure", "routing, controllers, services, and configuration", "Layered application"],
                ["Authentication", "password hashing, authorization, CSRF, and sessions", "Role-aware portal"],
                ["Relational design", "relationships, indexes, transactions, and migrations", "Classroom database"],
                ["Testing and APIs", "HTTP APIs, contracts, unit and integration testing", "Tested JSON API"]
            ],
            professional: [
                ["Production PHP", "dependency injection, queues, caching, and background work", "Scalable service"],
                ["Security engineering", "threat modeling, secrets, audit logs, and hardening", "Security review"],
                ["Operations", "containers, CI/CD, observability, backups, and recovery", "Monitored deployment"],
                ["Professional capstone", "architecture records, tests, performance, and handoff", "Production PHP platform"]
            ]
        },
        dart: {
            name: "Dart", icon: "🎯", color: "#0175c2",
            beginner: [
                ["Dart foundations", "types, variables, null safety, input, and output", "Character creator"],
                ["Flow and collections", "conditions, loops, lists, maps, and sets", "Study tracker"],
                ["Functions and models", "functions, named parameters, classes, and enums", "Turn-based game model"],
                ["Async Dart", "futures, async/await, streams, and errors", "Async data reader"]
            ],
            intermediate: [
                ["Object design", "interfaces, mixins, generics, and composition", "Domain library"],
                ["Packages and data", "packages, JSON, HTTP, and serialization", "API client package"],
                ["Testing", "unit tests, fakes, dependency boundaries, and debugging", "Test-driven feature"],
                ["Flutter bridge", "widgets, state, layout, and navigation", "Learning app"]
            ],
            professional: [
                ["Large-app architecture", "feature boundaries, state, and dependency flow", "Multi-feature architecture"],
                ["Performance", "isolates, rendering, profiling, memory, and networking", "Performance repair"],
                ["Release engineering", "platform integration, CI, signing, stores, and monitoring", "Production release"],
                ["Professional capstone", "brief, architecture, accessibility, tests, and rollout", "Dart/Flutter product"]
            ]
        },
        react: {
            name: "React", icon: "⚛️", color: "#087ea4",
            beginner: [
                ["Component thinking", "JSX, components, props, and composition", "Student profile gallery"],
                ["Interaction", "events, state, derived values, and forms", "Interactive quiz"],
                ["Collections and effects", "lists, keys, effects, and data loading", "Searchable catalog"],
                ["Complete app flow", "routing, shared state, errors, and loading UI", "Study app"]
            ],
            intermediate: [
                ["State architecture", "reducers, context, server state, and boundaries", "Growing-app refactor"],
                ["Reusable behavior", "custom hooks, compound components, and composition APIs", "Component toolkit"],
                ["Quality", "component tests, integration tests, accessibility, and debugging", "Tested user workflow"],
                ["Performance", "render analysis, memoization, code splitting, and caching", "Optimized data screen"]
            ],
            professional: [
                ["Frontend architecture", "domain boundaries, design systems, contracts, and governance", "Large React platform"],
                ["Full-stack delivery", "rendering strategies, APIs, authentication, and security", "Secure full-stack feature"],
                ["Operations", "CI, observability, feature flags, experiments, and incidents", "Operated frontend"],
                ["Professional capstone", "discovery, design, implementation, tests, and launch", "Portfolio React product"]
            ]
        }
    };

    const tiers = ["beginner", "intermediate", "professional"];
    const paths = [];
    Object.entries(languages).forEach(([languageId, language]) => {
        // Collect all 12 modules
        const allModules = [
            ...language.beginner.map((item, idx) => ({ ...item, globalIndex: idx + 1, tier: 'beginner' })),
            ...language.intermediate.map((item, idx) => ({ ...item, globalIndex: idx + 5, tier: 'intermediate' })),
            ...language.professional.map((item, idx) => ({ ...item, globalIndex: idx + 9, tier: 'professional' }))
        ];

        const pathModules = [];
        allModules.forEach((mod, idx) => {
            const currentCount = idx + 1;
            pathModules.push({
                isChallenge: false,
                tier: mod.tier,
                title: mod[0],
                concepts: mod[1],
                project: mod[2]
            });

            // Mini Challenge after every 2 modules
            if (currentCount % 2 === 0) {
                const challengeNum = currentCount / 2;
                pathModules.push({
                    isChallenge: true,
                    challengeType: 'mini',
                    tier: mod.tier,
                    title: `Mini-Challenge ${challengeNum}: Concept Recall`,
                    concepts: `Reinforce previous lessons: ${allModules[idx - 1][0]} & ${mod[0]}`,
                    project: "Practical code check-in"
                });
            }

            // Progress Challenge after 6 modules
            if (currentCount === 6) {
                pathModules.push({
                    isChallenge: true,
                    challengeType: 'progress',
                    tier: mod.tier,
                    title: `Progress Challenge 1: Spaced Repetition Review`,
                    concepts: `Cumulative review of Modules 1 to 6`,
                    project: "Tier milestone project check"
                });
            } else if (currentCount === 12) {
                pathModules.push({
                    isChallenge: true,
                    challengeType: 'progress',
                    tier: mod.tier,
                    title: `Progress Challenge 2: Spaced Repetition Review`,
                    concepts: `Cumulative review of Modules 7 to 12`,
                    project: "Pathway graduation checklist"
                });
            }
        });

        // Split back to tiers
        tiers.forEach((tier, tierIndex) => {
            const id = `${languageId}-${tier}`;
            const tierModules = pathModules.filter(m => m.tier === tier);
            paths.push({
                id, languageId, language: language.name, icon: language.icon,
                color: language.color, tier,
                title: `${language.name}: ${tier[0].toUpperCase()}${tier.slice(1)}`,
                prerequisite: tierIndex === 0 ? "core-foundations" : `${languageId}-${tiers[tierIndex - 1]}`,
                modules: tierModules.map((item, index) => ({
                    id: `${id}-m${index + 1}`,
                    order: index + 1,
                    isChallenge: item.isChallenge,
                    challengeType: item.challengeType,
                    title: item.title,
                    concepts: item.concepts,
                    project: item.project
                }))
            });
        });
    });

    window.CC_CURRICULUM = { concepts, challengeSkills, paths, tiers };
}());
