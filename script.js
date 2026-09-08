// Default settings
const DEFAULT_SETTINGS = {
    blackAndWhite: false,
    colorblindMode: false,
    twoTeams: false,
    threeTeams: false,
    manualMode: false,
    haptics: true,
    waitTime: 3,
    selectionTime: 3,
    effectDuration: 42
};

const SETTINGS_KEY = 'beefirstSettings';
const LEGACY_SETTINGS_KEY = 'randomFirstPlayerSettings';

// Game state
let settings = { ...DEFAULT_SETTINGS };
let activeTouches = new Map();
let gamePhase = 'waiting'; // 'waiting', 'countdown', 'selecting', 'winner', 'cooldown'
let countdownTimer = null;
let countdownInterval = null;
let countdownStartTime = null;
let selectionTimer = null;
let effectTimer = null;
let selectedWinner = null;
let colorPool = [];
let testFingerIds = [];
let testFingerCounter = 0;
let participants = [];
let mouseDown = false;
let mouseTouchId = 'mouse-touch';
let lastTapTime = 0;
let tapTimeout = null;
let teamAssignments = new Map(); // Maps touch ID to team number (1 or 2)
let teamColors = { team1: null, team2: null, team3: null };
let winnerLine = '';

// Everyone is shown in neutral grey until the teams are revealed.
const NEUTRAL_COLOR = 'hsl(0, 0%, 70%)';

// The winner stays on screen long enough for a table to actually look up.
const MIN_EFFECT_DURATION = 42;
const MAX_EFFECT_DURATION = 300;

// DOM Elements
const brand = document.getElementById('brand');
const liveRegion = document.getElementById('live-region');
const burgerMenu = document.getElementById('burger-menu');
const settingsPanel = document.getElementById('settings-panel');
const gameArea = document.getElementById('game-area');
const touchContainer = document.getElementById('touch-container');
const instructionText = document.getElementById('instruction-text');
const doubleTapPrompt = document.getElementById('double-tap-prompt');
const countdownDisplay = document.getElementById('countdown-display');
const manualModeInterface = document.getElementById('manual-mode-interface');
const participantInput = document.getElementById('participant-input');
const addParticipantBtn = document.getElementById('add-participant-btn');
const participantsList = document.getElementById('participants-list');
const randomizeBtn = document.getElementById('randomize-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const resultDisplay = document.getElementById('result-display');
let manualSubtitle; // Will be initialized after DOM loads

// Settings inputs
const blackAndWhiteCheckbox = document.getElementById('black-and-white-mode');
const colorblindCheckbox = document.getElementById('colorblind-mode');
const twoTeamsCheckbox = document.getElementById('two-teams-mode');
const threeTeamsCheckbox = document.getElementById('three-teams-mode');
const manualModeCheckbox = document.getElementById('manual-mode');
const hapticsCheckbox = document.getElementById('haptics-mode');
const testModeBtn = document.getElementById('test-mode-btn');
const waitTimeInput = document.getElementById('wait-time');
const selectionTimeInput = document.getElementById('selection-time');
const effectDurationInput = document.getElementById('effect-duration');
const resetSettingsBtn = document.getElementById('reset-settings');

// Initialize
loadSettings();
setupEventListeners();

function loadSettings() {
    // v1 shipped under a different key; carry those preferences over once.
    const saved = localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (saved) {
        try {
            settings = { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        } catch (e) {
            settings = { ...DEFAULT_SETTINGS };
        }
    }
    // Stored values predate the current ranges, and a hand-edited value could be
    // anything at all.
    settings.waitTime = clampSetting(settings.waitTime, 1, 10, DEFAULT_SETTINGS.waitTime);
    settings.selectionTime = clampSetting(settings.selectionTime, 1, 10, DEFAULT_SETTINGS.selectionTime);
    settings.effectDuration = clampSetting(
        settings.effectDuration,
        MIN_EFFECT_DURATION,
        MAX_EFFECT_DURATION,
        DEFAULT_SETTINGS.effectDuration
    );
    updateSettingsUI();
    saveSettings();
}

function saveSettings() {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        localStorage.removeItem(LEGACY_SETTINGS_KEY);
    } catch (e) {
        // Private browsing or a full quota: settings simply do not persist.
    }
}

function setSettingsOpen(open) {
    settingsPanel.classList.toggle('active', open);
    burgerMenu.classList.toggle('active', open);
    burgerMenu.setAttribute('aria-expanded', String(open));
}

function closeSettings() {
    setSettingsOpen(false);
}

/** Short haptic "buzz". Uses the native bridge in the app, Vibration API on the web. */
function buzz(pattern) {
    if (!settings.haptics) return;
    try {
        if (window.AndroidBridge && typeof window.AndroidBridge.buzz === 'function') {
            const total = Array.isArray(pattern) ? pattern.reduce((a, b) => a + b, 0) : pattern;
            window.AndroidBridge.buzz(total);
        } else if (typeof navigator.vibrate === 'function') {
            navigator.vibrate(pattern);
        }
    } catch (e) {
        // Haptics are a nicety; never let them break a round.
    }
}

/** Announce a phase change to screen readers. */
function announce(message) {
    if (liveRegion) liveRegion.textContent = message;
}

/**
 * Pick a random line from `winner-lines.js`. That file is optional: if it fails
 * to load the game carries on with the fallback sentence.
 */
function pickLine(lines, fallback) {
    return Array.isArray(lines) && lines.length > 0
        ? lines[Math.floor(secureRandom() * lines.length)]
        : fallback;
}

function pickWinnerLine() {
    const lines = typeof BEE_WINNER_LINES !== 'undefined' ? BEE_WINNER_LINES : null;
    return pickLine(lines, 'This bee goes first!');
}

function pickTeamLine() {
    const lines = typeof BEE_TEAM_LINES !== 'undefined' ? BEE_TEAM_LINES : null;
    return pickLine(lines, 'Teams assigned');
}

function clampSetting(value, min, max, fallback) {
    const number = parseFloat(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
}

function updateSettingsUI() {
    blackAndWhiteCheckbox.checked = settings.blackAndWhite;
    colorblindCheckbox.checked = settings.colorblindMode;
    twoTeamsCheckbox.checked = settings.twoTeams;
    threeTeamsCheckbox.checked = settings.threeTeams;
    manualModeCheckbox.checked = settings.manualMode;
    hapticsCheckbox.checked = settings.haptics;
    
    // Get manual subtitle reference
    manualSubtitle = document.querySelector('.manual-subtitle');
    waitTimeInput.value = settings.waitTime;
    selectionTimeInput.value = settings.selectionTime;
    effectDurationInput.value = settings.effectDuration;
    updateModeDisplay();
    updateTestModeButton();
    applyBlackAndWhiteMode();
}

function setupEventListeners() {
    // Menu - burger button toggles settings panel
    let lastMenuToggleTime = 0;
    
    const toggleMenuTouch = () => {
        lastMenuToggleTime = Date.now();
        setSettingsOpen(!settingsPanel.classList.contains('active'));
    };
    
    const toggleMenuClick = () => {
        // Ignore click if it happened within 300ms of a touch (prevents double-firing)
        if (Date.now() - lastMenuToggleTime < 300) return;
        setSettingsOpen(!settingsPanel.classList.contains('active'));
    };
    
    burgerMenu.addEventListener('touchstart', toggleMenuTouch, { passive: true });
    burgerMenu.addEventListener('click', toggleMenuClick);

    // Settings changes
    blackAndWhiteCheckbox.addEventListener('change', (e) => {
        settings.blackAndWhite = e.target.checked;
        saveSettings();
        applyBlackAndWhiteMode();
    });

    colorblindCheckbox.addEventListener('change', (e) => {
        settings.colorblindMode = e.target.checked;
        saveSettings();
        
        // Update all existing touch indicators
        activeTouches.forEach((touchData) => {
            updateTouchIndicatorText(touchData);
        });
    });

    twoTeamsCheckbox.addEventListener('change', (e) => {
        settings.twoTeams = e.target.checked;
        // Disable three teams if two teams is enabled
        if (e.target.checked && settings.threeTeams) {
            settings.threeTeams = false;
            threeTeamsCheckbox.checked = false;
        }
        saveSettings();
        applyTeamModeColors(e.target.checked);
    });

    threeTeamsCheckbox.addEventListener('change', (e) => {
        settings.threeTeams = e.target.checked;
        // Disable two teams if three teams is enabled
        if (e.target.checked && settings.twoTeams) {
            settings.twoTeams = false;
            twoTeamsCheckbox.checked = false;
        }
        saveSettings();
        applyTeamModeColors(e.target.checked);
    });

    hapticsCheckbox.addEventListener('change', (e) => {
        settings.haptics = e.target.checked;
        saveSettings();
        if (e.target.checked) buzz(30);
    });

    waitTimeInput.addEventListener('change', (e) => {
        settings.waitTime = clampSetting(e.target.value, 1, 10, DEFAULT_SETTINGS.waitTime);
        e.target.value = settings.waitTime;
        saveSettings();
    });

    selectionTimeInput.addEventListener('change', (e) => {
        settings.selectionTime = clampSetting(e.target.value, 1, 10, DEFAULT_SETTINGS.selectionTime);
        e.target.value = settings.selectionTime;
        saveSettings();
    });

    effectDurationInput.addEventListener('change', (e) => {
        settings.effectDuration = clampSetting(
            e.target.value,
            MIN_EFFECT_DURATION,
            MAX_EFFECT_DURATION,
            DEFAULT_SETTINGS.effectDuration
        );
        e.target.value = settings.effectDuration;
        saveSettings();
    });

    resetSettingsBtn.addEventListener('click', () => {
        settings = { ...DEFAULT_SETTINGS };
        saveSettings();
        updateSettingsUI();
    });

    manualModeCheckbox.addEventListener('change', (e) => {
        settings.manualMode = e.target.checked;
        saveSettings();
        updateModeDisplay();
        if (!e.target.checked) {
            resetGame();
        }
    });

    testModeBtn.addEventListener('click', (e) => {
        if (!settings.manualMode) {
            addTestFinger();
        }
    });

    // Touch events
    document.addEventListener('touchstart', handleTouchStart, { passive: false });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd, { passive: false });
    document.addEventListener('touchcancel', handleTouchEnd, { passive: false });
    
    // Mouse events for desktop
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseUp);
    document.addEventListener('dblclick', handleDoubleClick);
    
    // Manual mode events
    addParticipantBtn.addEventListener('click', addParticipant);
    participantInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addParticipant();
        }
    });
    randomizeBtn.addEventListener('click', randomizeParticipants);
    clearAllBtn.addEventListener('click', clearAllParticipants);

    // Remove participants via event delegation (no inline handlers)
    participantsList.addEventListener('click', (e) => {
        const btn = e.target.closest('.remove-participant-btn');
        if (btn) {
            removeParticipant(btn.dataset.id);
        }
    });
    
    // Double tap prompt click
    doubleTapPrompt.addEventListener('click', (e) => {
        e.stopPropagation();
        if (gamePhase === 'winner' || gamePhase === 'cooldown') {
            resetGame();
        }
    });
}

function handleTouchStart(e) {
    // Allow touches on settings panel to work normally
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu')) {
        return; // Don't prevent default - let normal interaction happen
    }

    // Manual mode uses its own UI — ignore game touches entirely
    if (settings.manualMode) return;

    // If the settings panel is open, a tap outside it just closes it
    if (settingsPanel.classList.contains('active')) {
        closeSettings();
        return;
    }

    e.preventDefault();

    // Handle double tap during winner/cooldown phase
    if (gamePhase === 'winner' || gamePhase === 'cooldown') {
        handleDoubleTap();
        return;
    }

    // Block new touches during the selection animation
    if (gamePhase === 'selecting') {
        return;
    }

    const touches = e.changedTouches;
    
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        const touchId = touch.identifier;
        
        if (!activeTouches.has(touchId)) {
            // Don't assign teams yet - will happen during selection
            const color = getColorForTouch(activeTouches.size, touchId);
            const number = activeTouches.size + 1;
            const touchData = {
                id: touchId,
                x: touch.clientX,
                y: touch.clientY,
                color: color,
                number: number,
                element: createTouchIndicator(touch.clientX, touch.clientY, color, number)
            };
            
            activeTouches.set(touchId, touchData);
        }
    }

    renumberTouches();
    updateInstructionText();
    startCountdownIfNeeded();
}

function handleTouchMove(e) {
    // Allow touches on settings panel to work normally
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu')) {
        return; // Don't prevent default - let normal interaction happen
    }

    if (settings.manualMode) return;

    e.preventDefault();
    
    const touches = e.changedTouches;
    
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        const touchData = activeTouches.get(touch.identifier);
        
        if (touchData) {
            touchData.x = touch.clientX;
            touchData.y = touch.clientY;
            touchData.element.style.left = touch.clientX + 'px';
            touchData.element.style.top = touch.clientY + 'px';
        }
    }
}

function handleTouchEnd(e) {
    // Allow touches on settings panel to work normally
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu')) {
        return; // Don't prevent default - let normal interaction happen
    }

    if (settings.manualMode) return;

    e.preventDefault();
    
    // After the reveal the bees are the result display, imprinted until the
    // round resets, so lifting a finger changes nothing there.
    if (gamePhase === 'winner' || gamePhase === 'cooldown') {
        return;
    }
    
    const touches = e.changedTouches;
    
    for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        const touchData = activeTouches.get(touch.identifier);
        
        if (touchData) {
            touchData.element.remove();
            activeTouches.delete(touch.identifier);
            // Clean up team assignment
            if (settings.twoTeams || settings.threeTeams) {
                teamAssignments.delete(touch.identifier);
            }
        }
    }

    settleAfterRelease();
}

/**
 * A lifted finger takes its bee with it in every phase before the reveal.
 * This settles whatever that removal leaves behind: a countdown that lost
 * its quorum, a board holding only test bees, or an empty board.
 */
function settleAfterRelease() {
    // A round needs two bees; dropping below that stops the countdown
    if (gamePhase === 'countdown' && activeTouches.size < 2) {
        cancelCountdown();
    }

    // Test bees never lift, so alone they would sit on the board forever
    if (gamePhase === 'waiting' && activeTouches.size > 0 &&
        activeTouches.size === testFingerIds.length) {
        resetGame();
        return;
    }

    if (activeTouches.size === 0) {
        resetGame();
        return;
    }

    renumberTouches();
    updateInstructionText();
}

function cancelCountdown() {
    clearTimeout(countdownTimer);
    countdownTimer = null;
    gamePhase = 'waiting';
    updateCountdownDisplay();
    announce('Countdown stopped. Waiting for more bees.');
}

function createTouchIndicator(x, y, color, number) {
    const indicator = document.createElement('div');
    indicator.className = 'touch-indicator';
    indicator.style.left = x + 'px';
    indicator.style.top = y + 'px';
    indicator.style.setProperty('--ball', color);
    // Every bee faces its own way. One rotation drives the whole insect, so its
    // wings, antennae and stripes can never disagree.
    indicator.style.setProperty('--spin', Math.floor(secureRandom() * 360) + 'deg');

    const bee = document.createElement('span');
    bee.className = 'bee';

    const antennaLeft = document.createElement('span');
    antennaLeft.className = 'bee-antenna bee-antenna-l';
    const antennaRight = document.createElement('span');
    antennaRight.className = 'bee-antenna bee-antenna-r';

    const body = document.createElement('span');
    body.className = 'bee-body';

    const wingLeft = document.createElement('span');
    wingLeft.className = 'bee-wing bee-wing-l';
    const wingRight = document.createElement('span');
    wingRight.className = 'bee-wing bee-wing-r';

    bee.append(antennaLeft, antennaRight, body, wingLeft, wingRight);

    const label = document.createElement('span');
    label.className = 'bee-label';
    if (settings.colorblindMode) {
        label.textContent = number;
    }

    indicator.append(bee, label);
    touchContainer.appendChild(indicator);
    return indicator;
}

/** The ball colour lives in a CSS custom property so the stripes, rim glow and
 *  winner ripple can all derive from it. */
function setBallColor(touchData, color) {
    if (!touchData || !touchData.element || !color) return;
    touchData.color = color;
    touchData.element.style.setProperty('--ball', color);
}

/** Repaint every marker when the team mode is switched on or off. */
function applyTeamModeColors(teamModeOn) {
    teamAssignments.clear();
    let index = 0;
    activeTouches.forEach((touchData) => {
        setBallColor(touchData, teamModeOn ? NEUTRAL_COLOR : getColorForTouch(index++));
        updateTouchIndicatorText(touchData);
    });
    updateInstructionText();
    updateManualModeText();
}

function updateTouchIndicatorText(touchData) {
    if (!touchData || !touchData.element) return;
    const label = touchData.element.querySelector('.bee-label');
    if (!label) return;

    // When colorblind numbering is off, make sure no leftover text remains.
    if (!settings.colorblindMode) {
        label.textContent = '';
        return;
    }

    label.textContent = touchData.number;

    const isTeamMode = settings.twoTeams || settings.threeTeams;
    if (isTeamMode && teamAssignments.has(touchData.id)) {
        const team = document.createElement('span');
        team.className = 'bee-team';
        team.textContent = 'Team ' + teamAssignments.get(touchData.id);
        label.appendChild(team);
    }
}

// Keep the on-screen numbers sequential (1..n) as fingers are added/removed.
function renumberTouches() {
    let n = 1;
    activeTouches.forEach((touchData) => {
        touchData.number = n++;
        if (settings.colorblindMode) {
            updateTouchIndicatorText(touchData);
        }
    });
}

function getColorForTouch(index, touchId = null) {
    if (settings.twoTeams || settings.threeTeams) {
        // During waiting/countdown phase, show neutral gray for everyone
        if (gamePhase === 'waiting' || gamePhase === 'countdown') {
            return NEUTRAL_COLOR;
        }
        // After selection starts, return team color if assigned
        if (touchId !== null && teamAssignments.has(touchId)) {
            const team = teamAssignments.get(touchId);
            if (team === 1) return teamColors.team1;
            if (team === 2) return teamColors.team2;
            if (team === 3) return teamColors.team3;
        }
    }
    
    if (settings.blackAndWhite) {
        // Return grayscale colors in black and white mode
        return generateGrayscaleColor();
    }
    
    // Ensure we have enough unique colors
    while (colorPool.length <= index) {
        colorPool.push(generateRandomColor());
    }
    
    return colorPool[index];
}

function generateRandomColor() {
    // Generate vibrant, saturated colors (integer HSL so contrast parsing works)
    const hue = Math.floor(Math.random() * 360);
    const saturation = Math.round(70 + Math.random() * 30); // 70-100%
    const lightness = Math.round(50 + Math.random() * 20); // 50-70%
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

function generateGrayscaleColor() {
    // Generate various shades of gray (white to light gray)
    const lightness = Math.round(70 + Math.random() * 30); // 70-100% for light grays to white
    return `hsl(0, 0%, ${lightness}%)`;
}

function updateInstructionText() {
    if (activeTouches.size === 0) {
        instructionText.textContent = 'Place your fingers on the screen';
        instructionText.classList.remove('hidden');
    } else if (gamePhase === 'waiting') {
        const bees = `${activeTouches.size} bee${activeTouches.size > 1 ? 's' : ''}`;
        if (settings.twoTeams) {
            instructionText.textContent = `${bees} on the hive (teams will be assigned)`;
        } else if (settings.threeTeams) {
            instructionText.textContent = `${bees} on the hive (3 teams will be assigned)`;
        } else {
            instructionText.textContent = `${bees} on the hive\u2026`;
        }
    } else if (gamePhase === 'countdown') {
        if (settings.twoTeams || settings.threeTeams) {
            instructionText.textContent = 'Get ready\u2026';
            instructionText.classList.remove('hidden');
        } else {
            instructionText.classList.add('hidden');
        }
    } else if (gamePhase === 'selecting') {
        if (settings.twoTeams || settings.threeTeams) {
            instructionText.textContent = 'Assigning teams\u2026';
            instructionText.classList.remove('hidden');
        } else {
            instructionText.classList.add('hidden');
        }
    } else if (gamePhase === 'winner') {
        if ((settings.twoTeams || settings.threeTeams) && selectedWinner) {
            const winningTeam = teamAssignments.get(selectedWinner.id);
            instructionText.textContent = `Team ${winningTeam} wins!`;
        } else {
            instructionText.textContent = winnerLine || 'This bee goes first!';
        }
        instructionText.classList.remove('hidden');
    }

    updateChrome();
}

/** Fade the wordmark out while a round is running so nothing competes with the
 *  board, and in manual mode, which has a heading of its own. */
function updateChrome() {
    if (!brand) return;
    const busy = settings.manualMode || gamePhase !== 'waiting' || activeTouches.size > 0;
    brand.classList.toggle('dimmed', busy);
}

function startCountdownIfNeeded() {
    if (gamePhase === 'waiting' && activeTouches.size >= 2) {
        gamePhase = 'countdown';
        updateInstructionText();
        announce(`Counting down with ${activeTouches.size} bees.`);
        
        // Start countdown display
        countdownStartTime = Date.now();
        updateCountdownDisplay();
        
        countdownTimer = setTimeout(() => {
            startSelection();
        }, settings.waitTime * 1000);
    }
}

function updateCountdownDisplay() {
    if (gamePhase !== 'countdown') {
        countdownDisplay.classList.remove('visible');
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        return;
    }
    
    const elapsed = Date.now() - countdownStartTime;
    const remaining = Math.max(0, settings.waitTime * 1000 - elapsed);
    const secondsLeft = Math.ceil(remaining / 1000);
    
    if (remaining <= 0) {
        countdownDisplay.classList.remove('visible');
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        return;
    }
    
    countdownDisplay.textContent = secondsLeft;
    countdownDisplay.classList.add('visible');
    
    if (!countdownInterval) {
        countdownInterval = setInterval(() => {
            updateCountdownDisplay();
        }, 100);
    }
}

function startSelection() {
    // Clear countdown display
    updateCountdownDisplay();
    
    // Check if we still have enough players
    if (activeTouches.size < 2) {
        gamePhase = 'waiting';
        updateInstructionText();
        return;
    }
    
    gamePhase = 'selecting';
    updateInstructionText();
    
    const isTeamMode = settings.twoTeams || settings.threeTeams;
    
    // Assign teams now if in two teams or three teams mode
    if (isTeamMode) {
        assignTeamsRandomly(settings.threeTeams ? 3 : 2);
    }
    
    // Decide where every bee ends up first, then glide there. The old version
    // re-rolled a random colour on every frame, which strobed and then snapped
    // to a final colour.
    let index = 0;
    activeTouches.forEach((touchData) => {
        touchData.finalColor = isTeamMode
            ? teamColorFor(touchData)
            : getColorForTouch(index++, touchData.id);
        touchData.cycle = buildColorCycle(touchData.finalColor);
    });
    
    const startTime = Date.now();
    const duration = settings.selectionTime * 1000;
    let finished = false;
    
    const finish = () => {
        if (finished || gamePhase !== 'selecting') return;
        finished = true;
        clearTimeout(selectionTimer);
        selectionTimer = null;
        
        // Land exactly on the colour we committed to, so there is no jump.
        activeTouches.forEach((touchData) => {
            setBallColor(touchData, touchData.finalColor);
        });
        
        if (isTeamMode) {
            showTeamAssignments();
        } else {
            selectWinner();
        }
    };
    
    const animateColors = () => {
        if (finished || gamePhase !== 'selecting') return;
        
        const progress = Math.min((Date.now() - startTime) / duration, 1);
        // Ease out so the hues sweep quickly, then coast to a stop.
        const eased = 1 - Math.pow(1 - progress, 3);
        
        if (progress < 1) {
            activeTouches.forEach((touchData) => {
                setBallColor(touchData, colorAt(touchData.cycle, eased));
            });
            requestAnimationFrame(animateColors);
            return;
        }
        
        finish();
    };
    
    // requestAnimationFrame is paused while the page is hidden. Without this
    // timer, backgrounding the tab mid-selection would leave the round stuck
    // forever instead of resolving.
    clearTimeout(selectionTimer);
    selectionTimer = setTimeout(finish, duration + 150);
    animateColors();
}

function teamColorFor(touchData) {
    const team = teamAssignments.get(touchData.id);
    if (team === 1) return teamColors.team1;
    if (team === 2) return teamColors.team2;
    if (team === 3) return teamColors.team3;
    return touchData.color;
}

/**
 * A smooth path from a random starting colour to `finalColor`: a few whole
 * turns around the colour wheel plus whatever is needed to land on the target
 * hue, so the sweep always ends exactly on it.
 */
function buildColorCycle(finalColor) {
    const target = parseHsl(finalColor) || { h: 0, s: 0, l: 70 };
    const fromHue = Math.floor(secureRandom() * 360);
    const turns = 2 + Math.floor(secureRandom() * 3);
    return {
        fromHue,
        sweep: turns * 360 + ((target.h - fromHue) % 360 + 360) % 360,
        fromLight: 55 + Math.floor(secureRandom() * 25),
        toLight: target.l,
        saturation: target.s
    };
}

function colorAt(cycle, eased) {
    if (!cycle) return NEUTRAL_COLOR;
    const hue = (cycle.fromHue + cycle.sweep * eased) % 360;
    const light = cycle.fromLight + (cycle.toLight - cycle.fromLight) * eased;
    return `hsl(${hue.toFixed(1)}, ${cycle.saturation}%, ${light.toFixed(1)}%)`;
}

function parseHsl(color) {
    const match = String(color).match(
        /hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/i
    );
    if (!match) return null;
    return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
}

function selectWinner() {
    if (activeTouches.size === 0) {
        resetGame();
        return;
    }

    gamePhase = 'winner';
    winnerLine = pickWinnerLine();
    
    // Cryptographically secure random selection
    const touchArray = Array.from(activeTouches.values());
    const randomIndex = Math.floor(secureRandom() * touchArray.length);
    selectedWinner = touchArray[randomIndex];
    
    // Keep all fingers but dim non-winners
    activeTouches.forEach((touchData) => {
        touchData.element.classList.toggle('winner', touchData === selectedWinner);
        touchData.element.classList.toggle('dimmed', touchData !== selectedWinner);
    });
    
    updateInstructionText();
    updateTestModeButton();
    announce(`${winnerLine} Bee ${selectedWinner.number} goes first.`);
    buzz([40, 60, 40, 60, 160]);
    
    // Show double tap prompt
    doubleTapPrompt.classList.add('visible');
    
    gamePhase = 'cooldown';
    scheduleAutoReset();
}

function showTeamAssignments() {
    gamePhase = 'cooldown';
    
    // Count team members
    const teamCounts = {};
    const numTeams = settings.threeTeams ? 3 : 2;
    
    for (let i = 1; i <= numTeams; i++) {
        teamCounts[i] = 0;
    }
    
    activeTouches.forEach((touchData) => {
        const team = teamAssignments.get(touchData.id);
        if (team && teamCounts[team] !== undefined) {
            teamCounts[team]++;
        }
    });
    
    // Build instruction text
    const teamStrings = [];
    for (let i = 1; i <= numTeams; i++) {
        teamStrings.push(`Team ${i}: ${teamCounts[i]}`);
    }
    
    const teamLine = pickTeamLine();
    instructionText.textContent = `${teamLine} \u00b7 ${teamStrings.join(' | ')}`;
    instructionText.classList.remove('hidden');
    announce(`${teamLine}. ${teamStrings.join(', ')}.`);
    buzz([40, 60, 40, 60, 160]);
    
    // Now update all touch indicators to show team numbers (if colorblind mode)
    activeTouches.forEach((touchData) => {
        updateTouchIndicatorText(touchData);
    });
    
    // Show double tap prompt
    doubleTapPrompt.classList.add('visible');
    scheduleAutoReset();
}

// After a winner/teams are shown, automatically clear the round once the
// configured "Winner Effect Duration" elapses (double-tap still resets sooner).
function scheduleAutoReset() {
    clearTimeout(effectTimer);
    const seconds = parseFloat(settings.effectDuration);
    if (!seconds || seconds <= 0) return;
    effectTimer = setTimeout(() => {
        if (gamePhase === 'cooldown' || gamePhase === 'winner') {
            resetGame();
        }
    }, seconds * 1000);
}

function resetGame() {
    clearTimeout(countdownTimer);
    clearTimeout(tapTimeout);
    clearTimeout(effectTimer);
    clearTimeout(selectionTimer);
    selectionTimer = null;
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
    
    // Clear all fingers and reset state
    activeTouches.clear();
    touchContainer.innerHTML = '';
    testFingerIds = [];
    selectedWinner = null;
    winnerLine = '';
    gamePhase = 'waiting';
    colorPool = [];
    teamAssignments.clear();
    teamColors = { team1: null, team2: null, team3: null };
    
    // Hide double tap prompt
    doubleTapPrompt.classList.remove('visible');
    
    // Hide countdown display
    countdownDisplay.classList.remove('visible');
    
    updateInstructionText();
    updateTestModeButton();
    announce('Board cleared. Place your fingers on the screen.');
}

function handleDoubleTap() {
    const currentTime = Date.now();
    const tapDelay = 500; // Maximum time between taps (in ms)
    
    if (currentTime - lastTapTime < tapDelay) {
        // Double tap detected
        resetGame();
        lastTapTime = 0;
    } else {
        // First tap
        lastTapTime = currentTime;
        
        // Clear the timer if it exists
        if (tapTimeout) {
            clearTimeout(tapTimeout);
        }
        
        // Reset after delay if no second tap
        tapTimeout = setTimeout(() => {
            lastTapTime = 0;
        }, tapDelay);
    }
}

function handleDoubleClick(e) {
    if (settings.manualMode) return;
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu')) return;
    
    // Handle double click during winner/cooldown phase
    if (gamePhase === 'winner' || gamePhase === 'cooldown') {
        resetGame();
    }
}

function applyBlackAndWhiteMode() {
    // The grayscale filter goes on <html>: the page background propagates to the
    // canvas, which a filter on <body> would never touch.
    document.documentElement.classList.toggle('bw', settings.blackAndWhite);
}

// Two teams mode functions
function assignTeamsRandomly(numTeams = 2) {
    if (!settings.twoTeams && !settings.threeTeams) return;
    
    // Initialize team colors
    initializeTeamColors(numTeams);
    
    // Get all touch IDs and shuffle them randomly
    const touchIds = Array.from(activeTouches.keys());
    shuffleArray(touchIds);
    
    // Split into teams as equally as possible
    const playersPerTeam = Math.floor(touchIds.length / numTeams);
    const extraPlayers = touchIds.length % numTeams;
    
    let currentIndex = 0;
    for (let team = 1; team <= numTeams; team++) {
        const teamSize = playersPerTeam + (team <= extraPlayers ? 1 : 0);
        
        for (let i = 0; i < teamSize; i++) {
            teamAssignments.set(touchIds[currentIndex], team);
            currentIndex++;
        }
    }
}

function shuffleArray(array) {
    // Fisher-Yates shuffle using secure random
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(secureRandom() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function initializeTeamColors(numTeams = 2) {
    // Generate distinct colors for teams
    const colors = [];
    
    // Generate first color
    colors.push(generateRandomColor());
    
    // Generate remaining colors, ensuring they're distinct
    for (let i = 1; i < numTeams; i++) {
        let newColor;
        let attempts = 0;
        do {
            newColor = generateRandomColor();
            attempts++;
        } while (attempts < 50 && colors.some(c => colorsAreSimilar(c, newColor)));
        
        colors.push(newColor);
    }
    
    // Assign to team colors object
    teamColors.team1 = colors[0];
    teamColors.team2 = colors[1] || null;
    teamColors.team3 = colors[2] || null;
}

function colorsAreSimilar(color1, color2) {
    // Extract hue from HSL colors
    const hue1 = color1 && color1.match(/hsl\(\s*([\d.]+)/);
    const hue2 = color2 && color2.match(/hsl\(\s*([\d.]+)/);
    if (!hue1 || !hue2) return false;
    
    // Check if hues are too similar (within 60 degrees)
    const hueDiff = Math.abs(parseFloat(hue1[1]) - parseFloat(hue2[1]));
    return hueDiff < 60 || hueDiff > 300;
}

// Secure random number generator
function secureRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
        const array = new Uint32Array(1);
        window.crypto.getRandomValues(array);
        return array[0] / (0xffffffff + 1);
    }
    // Fallback to Math.random (less secure but still random)
    return Math.random();
}

// Test mode functions
function addTestFinger() {
    if (settings.manualMode) return;
    
    // Block test fingers during selection and winner phases
    if (gamePhase === 'selecting' || gamePhase === 'winner' || gamePhase === 'cooldown') {
        return;
    }
    
    // Generate random position that doesn't overlap with existing touches
    const position = findNonOverlappingPosition();
    
    const testId = `test-finger-${testFingerCounter++}`;
    
    // Don't assign team yet - will happen during selection
    const color = getColorForTouch(activeTouches.size, testId);
    const number = activeTouches.size + 1;
    
    const touchData = {
        id: testId,
        x: position.x,
        y: position.y,
        color: color,
        number: number,
        element: createTouchIndicator(position.x, position.y, color, number)
    };
    
    touchData.element.classList.add('test-finger');
    touchData.element.title = 'Test bee';
    activeTouches.set(testId, touchData);
    testFingerIds.push(testId);
    
    renumberTouches();
    updateInstructionText();
    startCountdownIfNeeded();
    updateTestModeButton();
}

/** Current marker diameter in CSS pixels (the CSS custom property is responsive). */
function getBallSize() {
    const value = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--ball-size')
    );
    return Number.isFinite(value) && value > 0 ? value : 120;
}

function findNonOverlappingPosition() {
    // Everything scales with the marker size: fixed pixel margins left almost no
    // usable area on a phone, so test bees piled up in one corner.
    const ballSize = getBallSize();
    // 0.8 rather than 0.5: once a bee is rotated its antennae and wings reach
    // about 0.76 of the marker size from the centre, and a clipped bee at the
    // screen edge looks broken.
    const margin = ballSize * 0.8;
    const maxX = Math.max(margin + 1, window.innerWidth - margin);
    // Start below the status pill so test bees never cover it. Real fingers can
    // of course land anywhere.
    const pill = instructionText.getBoundingClientRect();
    const top = Math.min(
        Math.max(margin, pill.bottom + margin),
        Math.max(margin, window.innerHeight * 0.5)
    );
    const maxY = Math.max(top + 1, window.innerHeight - margin);

    // Relax the spacing requirement rather than giving up on a crowded screen.
    for (let spacing = ballSize * 1.3; spacing > ballSize * 0.5; spacing *= 0.8) {
        for (let attempt = 0; attempt < 40; attempt++) {
            const x = margin + Math.random() * (maxX - margin);
            const y = top + Math.random() * (maxY - top);
            let tooClose = false;
            for (const touchData of activeTouches.values()) {
                if (Math.hypot(x - touchData.x, y - touchData.y) < spacing) {
                    tooClose = true;
                    break;
                }
            }
            if (!tooClose) return { x, y };
        }
    }

    return {
        x: margin + Math.random() * (maxX - margin),
        y: top + Math.random() * (maxY - top)
    };
}

function removeAllTestFingers() {
    // Remove all test fingers
    testFingerIds.forEach(testId => {
        const touchData = activeTouches.get(testId);
        if (touchData && touchData.element) {
            touchData.element.remove();
            activeTouches.delete(testId);
            // Clean up team assignment
            if (settings.twoTeams || settings.threeTeams) {
                teamAssignments.delete(testId);
            }
        }
    });
    testFingerIds = [];
}

// Mouse event handlers
function handleMouseDown(e) {
    if (settings.manualMode) return;
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu')) return;

    // If the settings panel is open, a click outside it just closes it
    if (settingsPanel.classList.contains('active')) {
        closeSettings();
        return;
    }
    
    // Handle double click during winner/cooldown phase
    if (gamePhase === 'winner' || gamePhase === 'cooldown') {
        handleDoubleTap();
        return;
    }
    
    // Block new touches during the selection animation
    if (gamePhase === 'selecting') {
        return;
    }
    
    e.preventDefault();
    mouseDown = true;
    
    if (!activeTouches.has(mouseTouchId)) {
        // Don't assign team yet - will happen during selection
        const color = getColorForTouch(activeTouches.size, mouseTouchId);
        const number = activeTouches.size + 1;
        const touchData = {
            id: mouseTouchId,
            x: e.clientX,
            y: e.clientY,
            color: color,
            number: number,
            element: createTouchIndicator(e.clientX, e.clientY, color, number)
        };
        
        activeTouches.set(mouseTouchId, touchData);
        renumberTouches();
        updateInstructionText();
        startCountdownIfNeeded();
    }
}

function handleMouseMove(e) {
    if (!mouseDown || settings.manualMode) return;
    
    const touchData = activeTouches.get(mouseTouchId);
    if (touchData) {
        touchData.x = e.clientX;
        touchData.y = e.clientY;
        touchData.element.style.left = e.clientX + 'px';
        touchData.element.style.top = e.clientY + 'px';
    }
}

function handleMouseUp(e) {
    if (!mouseDown || settings.manualMode) return;
    
    mouseDown = false;
    
    // After the reveal the bees are the result display, imprinted until the
    // round resets, so releasing the button changes nothing there.
    if (gamePhase === 'winner' || gamePhase === 'cooldown') {
        return;
    }
    
    const touchData = activeTouches.get(mouseTouchId);
    
    if (touchData) {
        touchData.element.remove();
        activeTouches.delete(mouseTouchId);
        // Clean up team assignment
        if (settings.twoTeams || settings.threeTeams) {
            teamAssignments.delete(mouseTouchId);
        }
    }
    
    settleAfterRelease();
}

// Manual mode functions
function updateModeDisplay() {
    if (settings.manualMode) {
        manualModeInterface.classList.add('active');
        gameArea.style.display = 'none';
        removeAllTestFingers();
        updateManualModeText();
    } else {
        manualModeInterface.classList.remove('active');
        gameArea.style.display = 'flex';
        resultDisplay.classList.remove('active');
    }
    updateTestModeButton();
    updateChrome();
}

function updateManualModeText() {
    if (!manualSubtitle) return;
    
    const isTeamMode = settings.twoTeams || settings.threeTeams;
    const numTeams = settings.threeTeams ? 3 : 2;
    
    if (isTeamMode) {
        manualSubtitle.textContent = `Enter participant names (will be split into ${numTeams} teams)`;
        randomizeBtn.textContent = `Assign ${numTeams} Teams`;
    } else {
        manualSubtitle.textContent = 'Enter participant names or colors';
        randomizeBtn.textContent = 'Randomize Order';
    }
}

function updateTestModeButton() {
    testModeBtn.disabled = settings.manualMode;
    testModeBtn.textContent = 'Add Test Bee';
}

function addParticipant() {
    const name = participantInput.value.trim();
    if (!name) return;
    
    // If the user typed a real CSS colour (e.g. "red", "#0af"), honour it;
    // otherwise assign a random vibrant colour.
    const color = parseCssColor(name) || generateRandomColor();
    const id = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    participants.push({ name, color, id });
    
    participantInput.value = '';
    updateParticipantsList();
    participantInput.focus();
}

// Returns a normalised colour string if `str` is a valid CSS colour, else null.
function parseCssColor(str) {
    const probe = new Option().style;
    probe.color = '';
    probe.color = str;
    return probe.color !== '' ? probe.color : null;
}

function removeParticipant(id) {
    participants = participants.filter(p => String(p.id) !== String(id));
    updateParticipantsList();
}

function updateParticipantsList() {
    if (participants.length === 0) {
        participantsList.innerHTML = '<p class="participants-empty">No participants added yet</p>';
        randomizeBtn.disabled = true;
        resultDisplay.classList.remove('active');
    } else {
        participantsList.innerHTML = participants.map(p => `
            <div class="participant-item">
                <div class="participant-info">
                    <div class="participant-color" style="background-color: ${p.color};"></div>
                    <span class="participant-name">${escapeHtml(p.name)}</span>
                </div>
                <button class="remove-participant-btn" data-id="${escapeHtml(String(p.id))}" aria-label="Remove ${escapeHtml(p.name)}">Remove</button>
            </div>
        `).join('');
        randomizeBtn.disabled = participants.length < 2;
    }
}

function randomizeParticipants() {
    if (participants.length < 2) return;
    
    // Check if team mode is active
    const isTeamMode = settings.twoTeams || settings.threeTeams;
    const numTeams = settings.threeTeams ? 3 : 2;
    
    if (isTeamMode) {
        // Team mode: distribute participants into teams
        
        // Generate team colors
        initializeTeamColors(numTeams);
        
        // Shuffle array using Fisher-Yates algorithm with secure random
        const shuffled = [...participants];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(secureRandom() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        // Distribute into teams
        const teams = {};
        for (let i = 1; i <= numTeams; i++) {
            teams[i] = [];
        }
        
        shuffled.forEach((participant, index) => {
            const teamNum = (index % numTeams) + 1;
            teams[teamNum].push(participant);
        });
        
        // Display team assignments
        let teamsHtml = '<h3 class="result-title">Team Assignments</h3>';
        
        for (let i = 1; i <= numTeams; i++) {
            const teamColor = i === 1 ? teamColors.team1 : (i === 2 ? teamColors.team2 : teamColors.team3);
            const teamMembers = teams[i];
            
            teamsHtml += `
                <div class="team-group" style="border-left-color: ${teamColor};">
                    <h4 style="color: ${teamColor};">Team ${i} (${teamMembers.length})</h4>
                    <ul class="result-order">
                        ${teamMembers.map(p => `
                            <li class="result-item">
                                <div class="result-color" style="background-color: ${teamColor};"></div>
                                <span class="result-name">${escapeHtml(p.name)}</span>
                                <span class="result-badge" style="background-color: ${teamColor};">Team ${i}</span>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        
        resultDisplay.innerHTML = teamsHtml;
        
    } else {
        // Regular mode: shuffle and show order
        
        // Shuffle array using Fisher-Yates algorithm with secure random
        const shuffled = [...participants];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(secureRandom() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        // Display results
        resultDisplay.innerHTML = `
            <h3 class="result-title">Random Order</h3>
            <ul class="result-order">
                ${shuffled.map((p, index) => `
                    <li class="result-item ${index === 0 ? 'winner' : ''}">
                        <span class="result-position">${index + 1}</span>
                        <div class="result-color" style="background-color: ${p.color};"></div>
                        <span class="result-name">${escapeHtml(p.name)}</span>
                        ${index === 0 ? '<span class="result-badge">STARTS</span>' : ''}
                    </li>
                `).join('')}
            </ul>
        `;
    }
    
    resultDisplay.classList.add('active');
}

function clearAllParticipants() {
    if (participants.length === 0) return;
    
    if (confirm('Are you sure you want to clear all participants?')) {
        participants = [];
        updateParticipantsList();
        resultDisplay.classList.remove('active');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Prevent the long-press context menu / callout on the game surface
document.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.settings-panel') || e.target.closest('.manual-mode-interface')) {
        return; // allow normal menu on inputs/settings
    }
    e.preventDefault();
});

// Prevent default touch behaviors
document.body.addEventListener('touchstart', (e) => {
    if (e.target.closest('.settings-panel') || e.target.closest('.burger-menu') || e.target.closest('.manual-mode-interface')) {
        return;
    }
    e.preventDefault();
}, { passive: false });
