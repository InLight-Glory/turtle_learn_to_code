/**
 * SVG Graphics Workshop - Core JavaScript Logic
 * Coding Champions
 */

// --- Curriculum Database ---
const SVG_LEVELS = [
    {
        id: "svg_level_1",
        title: "Level 1: Draw a Rectangle",
        difficulty: "Beginner",
        reward: 30,
        goalText: "Draw a green rectangle with a width of <code>150</code>, a height of <code>80</code>, and filled with the color <code>green</code>.",
        conceptExplain: "<h3>The SVG Coordinate Grid</h3>" +
                        "An SVG canvas is like a grid. The top-left corner is coordinate <code>(0, 0)</code>. " +
                        "As you move right, <code>x</code> increases. As you move down, <code>y</code> increases.<br><br>" +
                        "<h3>How to Draw a Rectangle</h3>" +
                        "To draw a rectangle, use the <code>&lt;rect&gt;</code> tag. By default, it starts at <code>(0,0)</code>. You must define its size and color:<br>" +
                        "• <code>width</code>: How wide the shape is (in pixels).<br>" +
                        "• <code>height</code>: How tall the shape is.<br>" +
                        "• <code>fill</code>: The background color of the shape.<br><br>" +
                        "<strong>Example:</strong> <code>&lt;rect width=\"100\" height=\"50\" fill=\"blue\" /&gt;</code>",
        showCode: '<rect width="100" height="50" fill="blue" />',
        showPreview: '<svg width="200" height="200"><rect width="100" height="50" fill="blue" /></svg>',
        startCode: '<!-- Write your rectangle here -->\n',
        validate: (svgContent) => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<svg>${svgContent}</svg>`, 'image/svg+xml');
            const rect = doc.querySelector('rect');
            
            const rectOk = !!rect;
            const widthOk = rect && rect.getAttribute('width') === "150";
            const heightOk = rect && rect.getAttribute('height') === "80";
            const fillOk = rect && rect.getAttribute('fill')?.toLowerCase() === "green";
            
            return {
                passed: rectOk && widthOk && heightOk && fillOk,
                checks: [
                    { label: "Has a <rect> element", passed: rectOk },
                    { label: "width is exactly '150'", passed: !!widthOk },
                    { label: "height is exactly '80'", passed: !!heightOk },
                    { label: "fill color is 'green'", passed: !!fillOk }
                ]
            };
        },
        hint: "Type exactly: <code>&lt;rect width=\"150\" height=\"80\" fill=\"green\" /&gt;</code>."
    },
    {
        id: "svg_level_2",
        title: "Level 2: Circles & Sizes",
        difficulty: "Beginner",
        reward: 30,
        goalText: "Draw a red circle with a radius (<code>r</code>) of <code>60</code> centered at <code>cx=\"100\"</code> and <code>cy=\"100\"</code>.",
        conceptExplain: "<h3>Drawing Circles</h3>" +
                        "Unlike rectangles which start from their top-left corner, circles are drawn outward from their center point. " +
                        "Use the <code>&lt;circle&gt;</code> tag and define three size attributes:<br>" +
                        "• <code>cx</code>: The X coordinate of the circle's center.<br>" +
                        "• <code>cy</code>: The Y coordinate of the circle's center.<br>" +
                        "• <code>r</code>: The radius (size) of the circle (distance from center to edge).<br>" +
                        "• <code>fill</code>: The color.<br><br>" +
                        "<strong>Example:</strong> <code>&lt;circle cx=\"50\" cy=\"50\" r=\"20\" fill=\"yellow\" /&gt;</code>",
        showCode: '<circle cx="50" cy="50" r="20" fill="yellow" />',
        showPreview: '<svg width="200" height="200"><circle cx="50" cy="50" r="20" fill="yellow" /></svg>',
        startCode: '<!-- Write your circle here -->\n',
        validate: (svgContent) => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<svg>${svgContent}</svg>`, 'image/svg+xml');
            const circle = doc.querySelector('circle');
            
            const circleOk = !!circle;
            const cxOk = circle && circle.getAttribute('cx') === "100";
            const cyOk = circle && circle.getAttribute('cy') === "100";
            const rOk = circle && circle.getAttribute('r') === "60";
            const fillOk = circle && circle.getAttribute('fill')?.toLowerCase() === "red";

            return {
                passed: circleOk && cxOk && cyOk && rOk && fillOk,
                checks: [
                    { label: "Has a <circle> element", passed: circleOk },
                    { label: "cx and cy coordinates are set to 100", passed: cxOk && cyOk },
                    { label: "radius (r) is set to 60", passed: !!rOk },
                    { label: "fill color is 'red'", passed: !!fillOk }
                ]
            };
        },
        hint: "Type exactly: <code>&lt;circle cx=\"100\" cy=\"100\" r=\"60\" fill=\"red\" /&gt;</code>."
    },
    {
        id: "svg_level_3",
        title: "Level 3: Shape Alignment",
        difficulty: "Intermediate",
        reward: 40,
        goalText: "Draw two circles side by side: a blue circle with radius <code>30</code> at <code>cx=\"50\" cy=\"100\"</code>, and a yellow circle of the same size right next to it at <code>cx=\"110\" cy=\"100\"</code>.",
        conceptExplain: "<h3>Aligning Shapes in Grid Space</h3>" +
                        "To position shapes next to each other, calculate their sizes and center points. " +
                        "For two circles to touch side by side, the distance between their centers must equal the sum of their radii:<br><br>" +
                        "<code>Distance = Radius 1 + Radius 2</code><br><br>" +
                        "• Left circle center: <code>cx=\"50\"</code>, radius: <code>r=\"30\"</code> (spans from x=20 to x=80).<br>" +
                        "• Right circle center: <code>cx=\"110\"</code>, radius: <code>r=\"30\"</code> (spans from x=80 to x=140).<br>" +
                        "Since <code>110 - 50 = 60</code> (the sum of their radii 30+30), they sit exactly next to each other!",
        showCode: '<circle cx="50" cy="100" r="30" fill="blue" />\n<circle cx="110" cy="100" r="30" fill="yellow" />',
        showPreview: '<svg width="200" height="200"><circle cx="50" cy="100" r="30" fill="blue" /><circle cx="110" cy="100" r="30" fill="yellow" /></svg>',
        startCode: '<!-- Write both circles here -->\n',
        validate: (svgContent) => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<svg>${svgContent}</svg>`, 'image/svg+xml');
            const circles = doc.querySelectorAll('circle');
            
            const twoCircles = circles.length >= 2;
            let blueOk = false;
            let yellowOk = false;

            circles.forEach(c => {
                const cx = c.getAttribute('cx');
                const cy = c.getAttribute('cy');
                const r = c.getAttribute('r');
                const fill = c.getAttribute('fill')?.toLowerCase();

                if (cx === "50" && cy === "100" && r === "30" && fill === "blue") blueOk = true;
                if (cx === "110" && cy === "100" && r === "30" && fill === "yellow") yellowOk = true;
            });

            return {
                passed: blueOk && yellowOk,
                checks: [
                    { label: "Contains at least 2 circle tags", passed: twoCircles },
                    { label: "Has a blue circle (r=30) at cx=50, cy=100", passed: blueOk },
                    { label: "Has a yellow circle (r=30) at cx=110, cy=100", passed: yellowOk }
                ]
            };
        },
        hint: "Make sure you include both separate <code>&lt;circle&gt;</code> elements inside the editor."
    },
    {
        id: "svg_level_4",
        title: "Level 4: Simple House",
        difficulty: "Intermediate",
        reward: 50,
        goalText: "Draw a simple house: a blue square base at <code>x=\"50\" y=\"80\" width=\"100\" height=\"100\" fill=\"blue\"</code>, and a red roof triangle using <code>&lt;polygon points=\"50,80 100,30 150,80\" fill=\"red\" /&gt;</code>.",
        conceptExplain: "<h3>Overlapping & Combining Shapes</h3>" +
                        "You can build complex drawings by aligning different types of shapes next to or on top of one another. " +
                        "To put a triangular roof on a square house, we share coordinate positions:<br><br>" +
                        "• Square top edge: spans horizontally from <code>x=\"50\"</code> to <code>x=\"150\"</code> (since width=100) at <code>y=\"80\"</code>.<br>" +
                        "• Triangle roof: starts at the left corner <code>(50, 80)</code>, peaks at the top center <code>(100, 30)</code>, and finishes at the right corner <code>(150, 80)</code>.<br><br>" +
                        "We draw a custom triangle using the <code>&lt;polygon points=\"x1,y1 x2,y2 x3,y3\" /&gt;</code> tag.",
        showCode: '<rect x="50" y="80" width="100" height="100" fill="blue" />\n<polygon points="50,80 100,30 150,80" fill="red" />',
        showPreview: '<svg width="200" height="200"><rect x="50" y="80" width="100" height="100" fill="blue" /><polygon points="50,80 100,30 150,80" fill="red" /></svg>',
        startCode: '<!-- Write rect base and polygon roof -->\n',
        validate: (svgContent) => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<svg>${svgContent}</svg>`, 'image/svg+xml');
            const rect = doc.querySelector('rect');
            const poly = doc.querySelector('polygon');
            
            const rectOk = rect && rect.getAttribute('x') === "50" && rect.getAttribute('y') === "80" && rect.getAttribute('width') === "100" && rect.getAttribute('height') === "100" && rect.getAttribute('fill')?.toLowerCase() === "blue";
            const polyOk = poly && poly.getAttribute('points') === "50,80 100,30 150,80" && poly.getAttribute('fill')?.toLowerCase() === "red";

            return {
                passed: !!rectOk && !!polyOk,
                checks: [
                    { label: "House base rect is set correctly", passed: !!rectOk },
                    { label: "Roof polygon points are set correctly", passed: !!polyOk }
                ]
            };
        },
        hint: "Combine both elements: <code>&lt;rect x=\"50\" y=\"80\" width=\"100\" height=\"100\" fill=\"blue\" /&gt;</code> and <code>&lt;polygon points=\"50,80 100,30 150,80\" fill=\"red\" /&gt;</code>."
    }
];

// --- App State ---
const svgState = {
    currentLevelIndex: 0,
    completedLevels: [],
    levelCompletedAlready: false
};

// --- Storage Keys ---
const SVG_STORAGE_KEYS = {
    completed: 'cc_completed_svg_v1',
    wallet: 'cc_wallet_v1',
    projectProgress: 'cc_projectProgress_v1'
};

// --- Storage Helpers ---
function loadProgress() {
    try {
        const raw = localStorage.getItem(SVG_STORAGE_KEYS.completed);
        svgState.completedLevels = raw ? JSON.parse(raw) : [];
    } catch (e) {
        svgState.completedLevels = [];
    }
}

function saveProgress() {
    localStorage.setItem(SVG_STORAGE_KEYS.completed, JSON.stringify(svgState.completedLevels));
}

// --- Gate Check ---
function checkPrerequisites() {
    if (window.location.search.includes('preview=1')) {
        return true; // Teacher preview bypass
    }

    const projects = window.ALL_DATA.projects || [];
    const walletProgressRaw = localStorage.getItem(SVG_STORAGE_KEYS.projectProgress);
    const pp = walletProgressRaw ? JSON.parse(walletProgressRaw) : {};
    
    let completedCount = 0;
    projects.forEach(project => {
        const entry = pp[project.id] || { completedSteps: [] };
        if (entry.completedSteps.length >= project.steps.length && project.steps.length > 0) {
            completedCount++;
        }
    });

    return completedCount >= projects.length && projects.length > 0;
}

// --- UI Controller ---
function initWorkspace() {
    // This file doubles as a curriculum source for The Hare, which loads it
    // purely for SVG_LEVELS. Bail out when the workspace isn't on the page.
    if (!document.getElementById('svg-workspace')) return;

    // Check gate
    const isUnlocked = checkPrerequisites();
    if (!isUnlocked) {
        const projects = window.ALL_DATA.projects || [];
        const walletProgressRaw = localStorage.getItem(SVG_STORAGE_KEYS.projectProgress);
        const pp = walletProgressRaw ? JSON.parse(walletProgressRaw) : {};
        let completedCount = 0;
        projects.forEach(project => {
            const entry = pp[project.id] || { completedSteps: [] };
            if (entry.completedSteps.length >= project.steps.length && project.steps.length > 0) {
                completedCount++;
            }
        });

        const banner = document.getElementById('svg-locked-banner');
        if (banner) {
            banner.style.display = 'flex';
            const progressEl = document.getElementById('locked-banner-progress');
            if (progressEl) progressEl.textContent = `${completedCount}/${projects.length}`;
        }
    }

    loadProgress();

    // URL Param level select
    const urlParams = new URLSearchParams(window.location.search);
    const lvlParam = urlParams.get('level');
    if (lvlParam) {
        const index = parseInt(lvlParam, 10) - 1;
        if (index >= 0 && index < SVG_LEVELS.length) {
            svgState.currentLevelIndex = index;
        }
    } else {
        // First incomplete level
        for (let i = 0; i < SVG_LEVELS.length; i++) {
            if (!svgState.completedLevels.includes(SVG_LEVELS[i].id)) {
                svgState.currentLevelIndex = i;
                break;
            }
        }
    }

    renderSidebar();
    loadLevel(svgState.currentLevelIndex);

    // Setup input listeners on editor
    const editor = document.getElementById('svg-editor');
    if (editor) {
        editor.addEventListener('input', () => {
            const rawVal = editor.value;
            
            // Build temporary inline SVG block for preview
            const wrappedSvg = `<svg width="200" height="200" style="display:block; width:100%; height:100%;">${rawVal}</svg>`;
            
            // Update preview
            const previewContainer = document.getElementById('preview-render');
            if (previewContainer) {
                previewContainer.innerHTML = wrappedSvg;
            }

            // Run validation
            runValidation(rawVal);
        });
    }

    // Next button click
    const nextBtn = document.getElementById('svg-next-btn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (svgState.currentLevelIndex < SVG_LEVELS.length - 1) {
                svgState.currentLevelIndex++;
                const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?level=${svgState.currentLevelIndex + 1}`;
                window.history.pushState({ path: newUrl }, '', newUrl);
                
                loadLevel(svgState.currentLevelIndex);
                renderSidebar();
            } else {
                alert("Superb! You have completed all levels in the SVG Graphics Workshop!");
                window.location.href = 'projects.html';
            }
        });
    }

    // Hint button click
    const hintBtn = document.getElementById('svg-hint-btn');
    const hintText = document.getElementById('svg-hint-text');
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
    const level = SVG_LEVELS[index];
    if (!level) return;

    svgState.levelCompletedAlready = svgState.completedLevels.includes(level.id);

    // UI Updates
    document.getElementById('level-title').innerHTML = `${level.title} <span class="difficulty-pill difficulty-${level.difficulty.toLowerCase()}">${level.difficulty}</span>`;
    document.getElementById('reward-pts').textContent = `+${level.reward} pts`;
    document.getElementById('explanation-text').innerHTML = level.conceptExplain;
    
    // Model showcase
    document.getElementById('show-code-box').textContent = level.showCode;
    document.getElementById('show-preview-box').innerHTML = level.showPreview;

    // Goal
    document.getElementById('goal-text').innerHTML = level.goalText;

    // Reset Hint
    const hintText = document.getElementById('svg-hint-text');
    const hintBtn = document.getElementById('svg-hint-btn');
    if (hintText && hintBtn) {
        hintText.innerHTML = level.hint;
        hintText.style.display = 'none';
        hintBtn.textContent = 'Show Hint';
    }

    // Starter Code
    const editor = document.getElementById('svg-editor');
    const isUnlocked = checkPrerequisites();
    if (editor) {
        editor.value = level.startCode;
        if (!isUnlocked) {
            editor.setAttribute('disabled', 'true');
            editor.placeholder = "🔒 Complete all 12 projects to write your code here...";
        } else {
            editor.removeAttribute('disabled');
            editor.placeholder = "Type your SVG tag here...";
        }
        
        const event = new Event('input', { bubbles: true });
        editor.dispatchEvent(event);
    }

    if (hintBtn) {
        if (!isUnlocked) {
            hintBtn.setAttribute('disabled', 'true');
        } else {
            hintBtn.removeAttribute('disabled');
        }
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
    SVG_LEVELS.forEach((level, idx) => {
        const item = document.createElement('div');
        item.className = `level-item ${idx === svgState.currentLevelIndex ? 'active' : ''}`;
        
        const isCompleted = svgState.completedLevels.includes(level.id);
        const icon = isCompleted ? '✅' : '🔒';
        
        item.innerHTML = `
            <span class="level-icon">${icon}</span>
            <div class="level-info">
                <span class="level-name">${level.title.split(': ')[1]}</span>
                <span class="level-reward">${level.reward} pts</span>
            </div>
        `;

        item.onclick = () => {
            svgState.currentLevelIndex = idx;
            const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?level=${idx + 1}`;
            window.history.pushState({ path: newUrl }, '', newUrl);
            loadLevel(idx);
            renderSidebar();
        };

        sidebarList.appendChild(item);
    });
}

function runValidation(raw) {
    const level = SVG_LEVELS[svgState.currentLevelIndex];
    if (!level) return;

    const validationResult = level.validate(raw);
    
    // Render check items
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

    const nextBtn = document.getElementById('svg-next-btn');
    const successBanner = document.getElementById('success-banner');

    const isUnlocked = checkPrerequisites();
    if (!isUnlocked) {
        if (nextBtn) {
            nextBtn.setAttribute('disabled', 'true');
            nextBtn.classList.remove('glow');
        }
        if (successBanner) {
            successBanner.style.display = 'none';
        }
        return;
    }

    if (validationResult.passed) {
        if (nextBtn) {
            nextBtn.removeAttribute('disabled');
            nextBtn.classList.add('glow');
        }

        if (successBanner && successBanner.style.display !== 'block') {
            successBanner.style.display = 'block';
            successBanner.classList.add('fade-in');
            
            if (!svgState.levelCompletedAlready) {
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
    svgState.completedLevels.push(level.id);
    saveProgress();
    svgState.levelCompletedAlready = true;

    if (typeof window.addPoints === 'function') {
        window.addPoints(level.reward);
    } else {
        try {
            const walletRaw = localStorage.getItem(SVG_STORAGE_KEYS.wallet);
            const wallet = walletRaw ? JSON.parse(walletRaw) : { points: 0, lifetimePoints: 0 };
            wallet.points += level.reward;
            wallet.lifetimePoints += level.reward;
            localStorage.setItem(SVG_STORAGE_KEYS.wallet, JSON.stringify(wallet));
            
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
    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#ec4899', '#8b5cf6'];
    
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
