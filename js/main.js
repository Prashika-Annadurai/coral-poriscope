/**
 * ATOLL CURRENT — Main Entry Point
 * State management (MENU, PLAYING, LEVEL-COMPLETE, GAME) and state-specific
 * canvas rendering. Gameplay mechanics are intentionally not implemented yet.
 */

const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 600;

const GAME_STATES = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  LEVEL_COMPLETE: "LEVEL-COMPLETE",
  GAME: "GAME",
});

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Ensure logical canvas dimensions match 1000x600
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const LEVEL_CONFIGS = Object.freeze({
  1: {
    id: 1,
    name: "Sunlit Lagoon",
    difficulty: "Calm",
    description: "Gentle cyan currents above shallow bioluminescent coral beds.",
    mechanism: {
      bridgeCount: 2,
      polariscopeTargetsDeg: [45, 135],
      initialAnglesDeg: [20, 334],
      toleranceDeg: 9,
      chargeRate: 1.45,
      beamTiltMax: 0.26,
      currentTorque: 0,
      requireCrystalCentered: false,
    },
  },
  2: {
    id: 2,
    name: "Abyssal Trench",
    difficulty: "Moderate",
    description: "3 polariscopes & moving calcifying tide barriers amidst deep swells.",
    mechanism: {
      bridgeCount: 2,
      polariscopeTargetsDeg: [30, 90, 120],
      initialAnglesDeg: [5, 145, 165],
      toleranceDeg: 8,
      chargeRate: 1.2,
      beamTiltMax: 0.28,
      currentTorque: 0.08,
      requireCrystalCentered: true,
      polariscopes: [
        { label: "POLARISCOPE 01", x: 185, y: 318, baseY: 370, radius: 22, phase: 0 },
        { label: "POLARISCOPE 02", x: 335, y: 318, baseY: 358, radius: 22, phase: 0.8 },
        { label: "POLARISCOPE 03", x: 815, y: 318, baseY: 370, radius: 22, phase: 1.6 },
      ],
      tideBarriers: [
        { centerX: 265, rangeX: 105, y: 286, width: 58, height: 118, speed: 0.85, phase: 0 },
        { centerX: 735, rangeX: 105, y: 286, width: 58, height: 118, speed: 0.72, phase: Math.PI * 0.6 },
      ],
    },
  },
  3: {
    id: 3,
    name: "Biolume Arch",
    difficulty: "Challenging",
    description: "4 interconnected polariscopes reveal hidden stress lines across 3 bridges.",
    mechanism: {
      bridgeCount: 3,
      polariscopeTargetsDeg: [25, 70, 115, 160],
      initialAnglesDeg: [100, 15, 165, 55],
      toleranceDeg: 7,
      chargeRate: 1.1,
      beamTiltMax: 0.29,
      currentTorque: 0.09,
      requireCrystalCentered: true,
      revealHiddenStressLines: true,
      polariscopes: [
        { label: "NODE 01", x: 155, y: 318, baseY: 370, radius: 21, phase: 0 },
        { label: "NODE 02", x: 300, y: 202, baseY: 358, radius: 21, phase: 0.7 },
        { label: "NODE 03", x: 700, y: 202, baseY: 358, radius: 21, phase: 1.4 },
        { label: "NODE 04", x: 845, y: 318, baseY: 370, radius: 21, phase: 2.1 },
      ],
    },
  },
  4: {
    id: 4,
    name: "Tidal Spire",
    difficulty: "Challenging",
    description: "Shifting transparent bridges require realigning polariscopes after each tide shift.",
    mechanism: {
      bridgeCount: 3,
      polariscopeTargetsDeg: [15, 105, 60],
      initialAnglesDeg: [140, 40, 115],
      toleranceDeg: 6.5,
      chargeRate: 1.05,
      beamTiltMax: 0.3,
      currentTorque: 0.11,
      requireCrystalCentered: true,
      movingBridges: true,
      shiftInterval: 8.0,
      shiftTargetSetsDeg: [
        [15, 105, 60],
        [50, 140, 20],
        [85, 35, 130],
      ],
      polariscopes: [
        { label: "NODE 01", x: 175, y: 318, baseY: 370, radius: 22, phase: 0 },
        { label: "NODE 02", x: 500, y: 196, baseY: 356, radius: 22, phase: 0.9 },
        { label: "NODE 03", x: 825, y: 318, baseY: 370, radius: 22, phase: 1.8 },
      ],
    },
  },
  5: {
    id: 5,
    name: "Crystal Shelf",
    difficulty: "Challenging",
    description: "Sensitive crystal balance amidst strong swells while aligning 3 filters.",
    mechanism: {
      bridgeCount: 3,
      polariscopeTargetsDeg: [75, 165, 35],
      initialAnglesDeg: [25, 110, 145],
      toleranceDeg: 6,
      chargeRate: 0.95,
      beamTiltMax: 0.36,
      beamTiltSpeed: 1.35,
      currentTorque: 0.18,
      crystalSlideGravity: 660,
      crystalDrag: 2.1,
      stabilityThreshold: 0.62,
      requireCrystalCentered: true,
      polariscopes: [
        { label: "NODE 01", x: 175, y: 318, baseY: 370, radius: 22, phase: 0 },
        { label: "NODE 02", x: 500, y: 196, baseY: 356, radius: 22, phase: 0.9 },
        { label: "NODE 03", x: 825, y: 318, baseY: 370, radius: 22, phase: 1.8 },
      ],
    },
  },
  6: {
    id: 6,
    name: "Thermal Vent",
    difficulty: "Intense",
    description: "Faster calcifying tide barriers sweep across 4 bridges and 3 polariscopes.",
    mechanism: {
      bridgeCount: 4,
      polariscopeTargetsDeg: [20, 110, 155],
      initialAnglesDeg: [145, 35, 70],
      toleranceDeg: 5.5,
      chargeRate: 0.95,
      beamTiltMax: 0.33,
      beamTiltSpeed: 1.15,
      currentTorque: 0.16,
      crystalSlideGravity: 540,
      crystalDrag: 2.4,
      stabilityThreshold: 0.68,
      requireCrystalCentered: true,
      polariscopes: [
        { label: "NODE 01", x: 185, y: 318, baseY: 370, radius: 22, phase: 0 },
        { label: "NODE 02", x: 340, y: 318, baseY: 358, radius: 22, phase: 0.9 },
        { label: "NODE 03", x: 815, y: 318, baseY: 370, radius: 22, phase: 1.8 },
      ],
      tideBarriers: [
        { centerX: 255, rangeX: 95, y: 286, width: 50, height: 118, speed: 1.35, phase: 0 },
        { centerX: 640, rangeX: 70, y: 286, width: 46, height: 118, speed: 1.25, phase: 1.1 },
        { centerX: 790, rangeX: 65, y: 286, width: 50, height: 118, speed: 1.45, phase: 2.3 },
      ],
    },
  },
  7: {
    id: 7,
    name: "Midnight Reef",
    difficulty: "Intense",
    description: "6 interconnected polariscopes, bridge-specific alignments, tide barriers & crystal balance.",
    mechanism: {
      bridgeCount: 4,
      polariscopeTargetsDeg: [15, 55, 95, 135, 40, 165],
      initialAnglesDeg: [110, 140, 20, 45, 125, 80],
      toleranceDeg: 6,
      chargeRate: 0.9,
      beamTiltMax: 0.33,
      beamTiltSpeed: 1.2,
      currentTorque: 0.19,
      crystalSlideGravity: 560,
      crystalDrag: 2.3,
      stabilityThreshold: 0.65,
      requireCrystalCentered: true,
      revealHiddenStressLines: true,
      bridgeRequiredNodes: [
        [0, 1],
        [1, 2],
        [3, 4],
        [4, 5],
      ],
      polariscopes: [
        { label: "N1", x: 115, y: 318, baseY: 370, radius: 19, phase: 0 },
        { label: "N2", x: 235, y: 190, baseY: 358, radius: 19, phase: 0.5 },
        { label: "N3", x: 355, y: 270, baseY: 358, radius: 19, phase: 1.0 },
        { label: "N4", x: 645, y: 270, baseY: 358, radius: 19, phase: 1.5 },
        { label: "N5", x: 765, y: 190, baseY: 358, radius: 19, phase: 2.0 },
        { label: "N6", x: 885, y: 318, baseY: 370, radius: 19, phase: 2.5 },
      ],
      tideBarriers: [
        { centerX: 235, rangeX: 110, y: 286, width: 48, height: 118, speed: 1.15, phase: 0 },
        { centerX: 765, rangeX: 110, y: 286, width: 48, height: 118, speed: 1.05, phase: Math.PI * 0.7 },
      ],
    },
  },
  8: {
    id: 8,
    name: "Atoll Heart",
    difficulty: "Abyssal",
    description: "Final gauntlet: 6 polariscopes, rapid tide barriers & full bridge alignment.",
    mechanism: {
      bridgeCount: 4,
      polariscopeTargetsDeg: [20, 75, 130, 50, 105, 160],
      initialAnglesDeg: [130, 25, 65, 155, 20, 85],
      toleranceDeg: 5,
      chargeRate: 0.9,
      beamTiltMax: 0.36,
      beamTiltSpeed: 1.3,
      currentTorque: 0.22,
      crystalSlideGravity: 620,
      crystalDrag: 2.2,
      stabilityThreshold: 0.62,
      requireCrystalCentered: true,
      revealHiddenStressLines: true,
      polariscopes: [
        { label: "N1", x: 115, y: 318, baseY: 370, radius: 19, phase: 0 },
        { label: "N2", x: 235, y: 190, baseY: 358, radius: 19, phase: 0.5 },
        { label: "N3", x: 355, y: 270, baseY: 358, radius: 19, phase: 1.0 },
        { label: "N4", x: 645, y: 270, baseY: 358, radius: 19, phase: 1.5 },
        { label: "N5", x: 765, y: 190, baseY: 358, radius: 19, phase: 2.0 },
        { label: "N6", x: 885, y: 318, baseY: 370, radius: 19, phase: 2.5 },
      ],
      tideBarriers: [
        { centerX: 235, rangeX: 115, y: 286, width: 46, height: 118, speed: 1.55, phase: 0 },
        { centerX: 765, rangeX: 115, y: 286, width: 46, height: 118, speed: 1.45, phase: Math.PI * 0.55 },
      ],
    },
  },
});

const TOTAL_LEVELS = Object.keys(LEVEL_CONFIGS).length;

const gameState = {
  current: GAME_STATES.MENU,
  selectedLevelId: 1,
  selectedLevel: LEVEL_CONFIGS[1].name,
  completedLevels: new Set(),
  transitionAlpha: 0,
  screenAnimTime: 0,
  hoveredButtonId: null,
  failureReason: "",
  tutorialCompleted: false,
  isPaused: false,
};

function getCurrentLevelConfig() {
  return LEVEL_CONFIGS[gameState.selectedLevelId] || LEVEL_CONFIGS[1];
}

const LEVEL1_FILTER_ROTATION_SPEED = 2.4; // radians per second for keyboard control
const LEVEL1_FILTER_HIT_RADIUS = 40;
const LEVEL1_ALIGNMENT_TOLERANCE = (8 * Math.PI) / 180; // 8 degrees (mod 180 deg)

const level1Input = {
  selectedFilterIndex: 0,
  hoveredFilterIndex: null,
  draggingFilterIndex: null,
  dragLastPointerAngle: 0,
  hoveredBeam: false,
  draggingBeam: false,
  keysDown: new Set(),
  lastTimestamp: 0,
};

const level1Filters = [];
let activeTideBarriers = [];

function getActivePolariscopes() {
  const { mechanism } = getCurrentLevelConfig();
  return mechanism.polariscopes || LEVEL1_SCENE.polariscopes;
}

function updateActiveTideBarriers(timeSeconds) {
  const { mechanism } = getCurrentLevelConfig();
  const defs = mechanism.tideBarriers || [];
  activeTideBarriers = defs.map((b) => ({
    x: b.centerX + Math.sin(timeSeconds * b.speed + b.phase) * b.rangeX - b.width * 0.5,
    y: b.y,
    width: b.width,
    height: b.height,
  }));
}

function isNodeBlockedByBarrier(nodeIndex) {
  const nodes = getActivePolariscopes();
  const node = nodes[nodeIndex];
  if (!node || activeTideBarriers.length === 0) return false;

  const pad = node.radius + 6;
  return activeTideBarriers.some(
    (b) =>
      node.x + pad >= b.x &&
      node.x - pad <= b.x + b.width &&
      node.y + pad >= b.y &&
      node.y - pad <= b.y + b.height
  );
}

function isBridgeBlockedByBarrier(bridge) {
  if (activeTideBarriers.length === 0) return false;
  return activeTideBarriers.some(
    (b) =>
      bridge.x < b.x + b.width &&
      bridge.x + bridge.width > b.x &&
      bridge.y < b.y + b.height &&
      bridge.y + bridge.height > b.y
  );
}

const LEVEL1_REQUIRED_BRIDGES = 2;
const LEVEL1_BRIDGE_CHARGE_RATE = 1.45; // completes each bridge section in ~0.7s

const level1Progress = {
  bridgeCompleted: [false, false],
  bridgeCharge: [0, 0],
  completedCount: 0,
  totalProgress: 0,
  completionDelayTimer: 0,
};

const LEVEL1_BEAM = Object.freeze({
  pivotX: 500,
  pivotY: 308,
  baseY: 356,
  halfLength: 105,
  thickness: 10,
  maxTilt: 0.28, // ~16 degrees
  crystalMargin: 24,
});

const level1Beam = {
  angle: 0,
  targetAngle: 0,
  angularVelocity: 0,
};

const level1Crystals = {
  offset: 0,
  velocity: 0,
  lean: 0,
};

const bridgeShiftState = {
  phase: 0,
  timer: 0,
  offsets: [],
};

function resetLevel1State() {
  const { mechanism } = getCurrentLevelConfig();

  level1Filters.length = 0;
  mechanism.initialAnglesDeg.forEach((deg, index) => {
    const rad = (deg * Math.PI) / 180;
    const reqDeg = mechanism.polariscopeTargetsDeg[index];
    level1Filters.push({
      angle: rad,
      targetAngle: rad,
      requiredDeg: reqDeg,
      requiredAngle: (reqDeg * Math.PI) / 180,
    });
  });
  activeTideBarriers = [];
  level1Input.selectedFilterIndex = 0;

  level1Progress.bridgeCompleted = Array(mechanism.bridgeCount).fill(false);
  level1Progress.bridgeCharge = Array(mechanism.bridgeCount).fill(0);
  level1Progress.completedCount = 0;
  level1Progress.totalProgress = 0;
  level1Progress.completionDelayTimer = 0;

  level1Beam.angle = 0;
  level1Beam.targetAngle = 0;
  level1Beam.angularVelocity = 0;

  level1Crystals.offset = 0;
  level1Crystals.velocity = 0;
  level1Crystals.lean = 0;

  bridgeShiftState.phase = 0;
  bridgeShiftState.timer = 0;
  bridgeShiftState.offsets = Array.from({ length: mechanism.bridgeCount }, () => ({
    x: 0,
    y: 0,
  }));
}

/**
 * Shortest angular distance modulo 180 degrees (polarizer symmetry).
 */
function getAngularDistanceModPi(angleA, angleB) {
  let diff = (angleA - angleB) % Math.PI;
  if (diff < 0) diff += Math.PI;
  return Math.min(diff, Math.PI - diff);
}

/**
 * Evaluates stress-line alignment immediately from the two polariscope filters.
 */
function getLevel1AlignmentState() {
  const { mechanism } = getCurrentLevelConfig();
  const toleranceRad = (mechanism.toleranceDeg * Math.PI) / 180;
  const nodeAligned = level1Filters.map(
    (filter) =>
      getAngularDistanceModPi(filter.angle, filter.requiredAngle) <= toleranceRad
  );
  return {
    nodeAligned,
    bothAligned: nodeAligned.length > 0 && nodeAligned.every(Boolean),
  };
}

// Subtle ambient bioluminescent motes for the reef atmosphere
const AMBIENT_MOTE_COUNT = 38;
const motes = Array.from({ length: AMBIENT_MOTE_COUNT }, (_, index) => ({
  x: Math.random() * CANVAS_WIDTH,
  y: Math.random() * CANVAS_HEIGHT,
  radius: 1 + Math.random() * 2.2,
  speedX: 0.12 + Math.random() * 0.22,
  speedY: (Math.random() - 0.5) * 0.14,
  phase: index * 0.65,
  isCyan: Math.random() > 0.35,
}));

// DOM elements for the Main Menu overlay
const mainMenuOverlay = document.getElementById("mainMenu");
const mainPanel = document.querySelector(".menu-panel");
const levelsPanel = document.getElementById("levelsPanel");
const howToPlayPanel = document.getElementById("howToPlayPanel");
const menuStatus = document.getElementById("menuStatus");
const levelsHint = document.getElementById("levelsHint");

function isLevelUnlocked(levelId) {
  return levelId === 1 || gameState.completedLevels.has(levelId - 1);
}

function renderLevelGrid() {
  const levelGrid = document.getElementById("levelGrid");
  if (!levelGrid) return;

  levelGrid.innerHTML = "";
  Object.values(LEVEL_CONFIGS).forEach((config) => {
    const card = document.createElement("button");
    card.className = "level-card";
    card.type = "button";
    card.dataset.levelId = String(config.id);
    card.dataset.level = config.name;

    const paddedId = String(config.id).padStart(2, "0");
    card.innerHTML = `
      <span class="level-card__header">
        <span class="level-card__tag">Level ${paddedId}</span>
        <span class="level-card__status">Locked</span>
      </span>
      <strong class="level-card__name">${config.name}</strong>
      <span class="level-card__difficulty">${config.difficulty} &bull; ${config.mechanism.bridgeCount} Bridges</span>
      <span class="level-card__meta">${config.description}</span>
    `;

    card.addEventListener("click", () => {
      if (!isLevelUnlocked(config.id)) return;
      launchLevelWithTutorialCheck(config.id);
    });

    levelGrid.appendChild(card);
  });

  syncLevelCards();
}

function syncLevelCards() {
  const levelCards = document.querySelectorAll(".level-card");
  levelCards.forEach((card) => {
    const levelId = Number(card.dataset.levelId);
    const unlocked = isLevelUnlocked(levelId);
    const statusBadge = card.querySelector(".level-card__status");

    card.disabled = !unlocked;
    card.setAttribute("aria-disabled", String(!unlocked));
    card.classList.toggle("level-card--locked", !unlocked);

    if (statusBadge) {
      if (gameState.completedLevels.has(levelId)) {
        statusBadge.textContent = "Completed";
      } else {
        statusBadge.textContent = unlocked ? "Unlocked" : "Locked";
      }
    }
  });

  if (levelsHint) {
    let nextLocked = null;
    for (let id = 2; id <= TOTAL_LEVELS; id += 1) {
      if (!isLevelUnlocked(id)) {
        nextLocked = id;
        break;
      }
    }
    levelsHint.textContent = nextLocked
      ? `Complete Level ${String(nextLocked - 1).padStart(2, "0")} to unlock Level ${String(nextLocked).padStart(2, "0")}.`
      : "All 8 reef sectors unlocked.";
  }
}

function showMenuSubPanel(panelToShow) {
  mainPanel.hidden = panelToShow !== mainPanel;
  levelsPanel.hidden = panelToShow !== levelsPanel;
  howToPlayPanel.hidden = panelToShow !== howToPlayPanel;
  if (panelToShow === levelsPanel) {
    syncLevelCards();
  }
}

function openHowToPlay(preLevelMode) {
  const subtitle = document.getElementById("tutorialSubtitle");
  const btnSkip = document.getElementById("btnSkipTutorial");
  const btnBack = document.getElementById("btnTutorialBack");

  if (subtitle) {
    subtitle.textContent = preLevelMode
      ? "Quick briefing before Level 01 — learn the controls or skip ahead"
      : "Master the polariscope reef mechanics and controls";
  }
  if (btnSkip) btnSkip.hidden = !preLevelMode;
  if (btnBack) btnBack.hidden = preLevelMode;

  showMenuSubPanel(howToPlayPanel);
}

function launchLevelWithTutorialCheck(levelId) {
  if (levelId === 1 && !gameState.tutorialCompleted) {
    openHowToPlay(true);
    return;
  }
  transitionToState(GAME_STATES.PLAYING, { levelId });
}

const ambientAudio = {
  ctx: null,
  musicGain: null,
  sfxGain: null,
  enabled: false,
  lastWarningTime: 0,
};

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!ambientAudio.ctx) {
    const ctxAudio = new AudioCtx();
    ambientAudio.ctx = ctxAudio;

    const musicGain = ctxAudio.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(ctxAudio.destination);

    const sfxGain = ctxAudio.createGain();
    sfxGain.gain.value = 0.14;
    sfxGain.connect(ctxAudio.destination);

    // Warm underwater ambient pad with low-pass filter and slow LFO sweep
    const filter = ctxAudio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 360;
    filter.Q.value = 1.8;
    filter.connect(musicGain);

    const lfo = ctxAudio.createOscillator();
    const lfoGain = ctxAudio.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    [
      { freq: 110, type: "sine" },
      { freq: 164.81, type: "triangle" },
      { freq: 220, type: "sine" },
    ].forEach(({ freq, type }) => {
      const osc = ctxAudio.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    });

    ambientAudio.musicGain = musicGain;
    ambientAudio.sfxGain = sfxGain;
  } else if (ambientAudio.ctx.state === "suspended") {
    ambientAudio.ctx.resume();
  }

  return ambientAudio.ctx;
}

function playTone(freq, duration, { type = "sine", volume = 0.25, slideTo = null, delay = 0 } = {}) {
  if (!ambientAudio.enabled) return;
  const ctxAudio = ensureAudioContext();
  if (!ctxAudio || !ambientAudio.sfxGain) return;

  const now = ctxAudio.currentTime + delay;
  const osc = ctxAudio.createOscillator();
  const gain = ctxAudio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ambientAudio.sfxGain);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playAlignChime() {
  playTone(523.25, 0.26, { type: "sine", volume: 0.22 });
  playTone(783.99, 0.34, { type: "triangle", volume: 0.16, delay: 0.06 });
}

function playBridgeCompleteSfx() {
  playTone(587.33, 0.24, { type: "sine", volume: 0.22 });
  playTone(880, 0.36, { type: "sine", volume: 0.18, delay: 0.08 });
}

function playCrystalWarningSfx(timeSeconds) {
  if (timeSeconds - ambientAudio.lastWarningTime < 0.9) return;
  ambientAudio.lastWarningTime = timeSeconds;
  playTone(240, 0.18, { type: "triangle", volume: 0.14, slideTo: 190 });
}

function playCollisionSfx() {
  playTone(170, 0.35, { type: "sawtooth", volume: 0.24, slideTo: 52 });
  playTone(420, 0.22, { type: "triangle", volume: 0.16, slideTo: 130, delay: 0.03 });
}

function playLevelCompleteSfx() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    playTone(freq, 0.36, { type: "sine", volume: 0.2, delay: i * 0.09 });
  });
}

function toggleAmbientMusic(buttonEl) {
  if (!ambientAudio.enabled) {
    ensureAudioContext();
    if (ambientAudio.musicGain) {
      ambientAudio.musicGain.gain.value = 0.055;
    }
    ambientAudio.enabled = true;
  } else {
    if (ambientAudio.musicGain) {
      ambientAudio.musicGain.gain.value = 0;
    }
    ambientAudio.enabled = false;
  }

  const label = ambientAudio.enabled ? "Sound: On" : "Sound: Off";
  const menuBtn = buttonEl || document.getElementById("btnMusicToggle");
  if (menuBtn) {
    menuBtn.textContent = label;
  }
}

const vfxState = {
  alignBursts: [],
  instabilitySparks: [],
  collisionParticles: [],
  collisionShockwave: null,
  prevNodeAligned: [],
};

function resetVfxState() {
  vfxState.alignBursts = [];
  vfxState.instabilitySparks = [];
  vfxState.collisionParticles = [];
  vfxState.collisionShockwave = null;
  vfxState.prevNodeAligned = Array(getActivePolariscopes().length).fill(false);
}

/**
 * Centralized state transition handler between MENU, PLAYING, LEVEL-COMPLETE, and GAME.
 */
function transitionToState(nextState, options = {}) {
  const validStates = Object.values(GAME_STATES);
  if (!validStates.includes(nextState)) {
    throw new Error(`Invalid game state: ${nextState}`);
  }

  if (options.levelId !== undefined) {
    const level = LEVEL_CONFIGS[options.levelId];
    if (level && isLevelUnlocked(level.id)) {
      gameState.selectedLevelId = level.id;
      gameState.selectedLevel = level.name;
    }
  } else if (options.level) {
    gameState.selectedLevel = options.level;
  }

  if (gameState.current === nextState && !options.force) {
    return;
  }

  if (nextState === GAME_STATES.PLAYING) {
    gameState.failureReason = "";
    resetLevel1State();
    resetVfxState();
  } else if (nextState === GAME_STATES.MENU) {
    gameState.failureReason = "";
  }

  if (nextState === GAME_STATES.LEVEL_COMPLETE) {
    gameState.completedLevels.add(gameState.selectedLevelId);
    syncLevelCards();
    playLevelCompleteSfx();
  }

  gameState.current = nextState;
  gameState.transitionAlpha = 1;
  gameState.screenAnimTime = 0;
  gameState.hoveredButtonId = null;
  gameState.isPaused = false;
  level1Input.hoveredFilterIndex = null;
  level1Input.draggingFilterIndex = null;
  level1Input.hoveredBeam = false;
  level1Input.draggingBeam = false;
  level1Input.keysDown.clear();
  canvas.style.cursor = "default";

  if (nextState === GAME_STATES.MENU) {
    mainMenuOverlay.hidden = false;
    showMenuSubPanel(mainPanel);
    if (options.statusText !== undefined) {
      menuStatus.textContent = options.statusText;
    }
  } else {
    mainMenuOverlay.hidden = true;
    menuStatus.textContent = "";
  }
}

/**
 * Draws the dark ocean gradient and subtle reef floor silhouette.
 */
function drawOceanBackdrop(context) {
  const oceanGradient = context.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  oceanGradient.addColorStop(0, "#07203d");
  oceanGradient.addColorStop(0.5, "#041428");
  oceanGradient.addColorStop(1, "#020915");

  context.fillStyle = oceanGradient;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Soft top-down bioluminescent surface glow
  const surfaceGlow = context.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    -40,
    20,
    CANVAS_WIDTH * 0.5,
    0,
    460
  );
  surfaceGlow.addColorStop(0, "rgba(36, 230, 255, 0.12)");
  surfaceGlow.addColorStop(0.6, "rgba(41, 121, 255, 0.05)");
  surfaceGlow.addColorStop(1, "rgba(2, 9, 21, 0)");

  context.fillStyle = surfaceGlow;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle dark reef silhouette along the bottom edge
  context.fillStyle = "#020a17";
  context.beginPath();
  context.moveTo(0, CANVAS_HEIGHT);
  context.lineTo(0, CANVAS_HEIGHT - 46);
  context.quadraticCurveTo(110, CANVAS_HEIGHT - 88, 220, CANVAS_HEIGHT - 42);
  context.quadraticCurveTo(360, CANVAS_HEIGHT - 12, 480, CANVAS_HEIGHT - 56);
  context.quadraticCurveTo(610, CANVAS_HEIGHT - 96, 740, CANVAS_HEIGHT - 44);
  context.quadraticCurveTo(880, CANVAS_HEIGHT - 16, CANVAS_WIDTH, CANVAS_HEIGHT - 64);
  context.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
  context.closePath();
  context.fill();
}

/**
 * Updates and draws gentle drifting bioluminescent plankton motes.
 */
function drawAmbientMotes(context, timeSeconds) {
  for (const mote of motes) {
    mote.x += mote.speedX;
    mote.y += mote.speedY + Math.sin(timeSeconds * 0.8 + mote.phase) * 0.08;

    if (mote.x > CANVAS_WIDTH + 10) mote.x = -10;
    if (mote.y < -10) mote.y = CANVAS_HEIGHT + 10;
    if (mote.y > CANVAS_HEIGHT + 10) mote.y = -10;

    const pulse = 0.45 + 0.45 * Math.sin(timeSeconds * 1.4 + mote.phase);
    const haloColor = mote.isCyan
      ? `rgba(36, 230, 255, ${pulse * 0.16})`
      : `rgba(74, 158, 255, ${pulse * 0.14})`;
    const coreColor = mote.isCyan
      ? `rgba(140, 248, 255, ${pulse * 0.72})`
      : `rgba(120, 188, 255, ${pulse * 0.65})`;

    context.beginPath();
    context.arc(mote.x, mote.y, mote.radius * 2.6, 0, Math.PI * 2);
    context.fillStyle = haloColor;
    context.fill();

    context.beginPath();
    context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
    context.fillStyle = coreColor;
    context.fill();
  }
}

/**
 * Draws a rounded rectangle path helper.
 */
function traceRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function togglePause() {
  if (gameState.current !== GAME_STATES.PLAYING) return;
  gameState.isPaused = !gameState.isPaused;
  gameState.hoveredButtonId = null;
  level1Input.keysDown.clear();
  level1Input.draggingFilterIndex = null;
  level1Input.draggingBeam = false;
  canvas.style.cursor = "default";
}

function restartCurrentLevel() {
  transitionToState(GAME_STATES.PLAYING, {
    levelId: gameState.selectedLevelId,
    force: true,
  });
}

/**
 * Returns interactive canvas buttons for the active non-MENU state.
 */
function getActiveCanvasButtons() {
  switch (gameState.current) {
    case GAME_STATES.PLAYING:
      if (gameState.isPaused) {
        return [
          {
            id: "resumeGame",
            label: "Resume (P)",
            x: 214,
            y: 385,
            width: 180,
            height: 46,
            primary: true,
            onClick: () => togglePause(),
          },
          {
            id: "restartGame",
            label: "Restart (R)",
            x: 410,
            y: 385,
            width: 180,
            height: 46,
            primary: false,
            onClick: () => restartCurrentLevel(),
          },
          {
            id: "toMenu",
            label: "Main Menu (M)",
            x: 606,
            y: 385,
            width: 180,
            height: 46,
            primary: false,
            onClick: () => transitionToState(GAME_STATES.MENU),
          },
        ];
      }
      return [
        {
          id: "pauseGame",
          label: "Pause (P)",
          x: 135,
          y: 504,
          width: 155,
          height: 42,
          primary: false,
          onClick: () => togglePause(),
        },
        {
          id: "restartGame",
          label: "Restart (R)",
          x: 306,
          y: 504,
          width: 165,
          height: 42,
          primary: false,
          onClick: () => restartCurrentLevel(),
        },
        {
          id: "toggleSound",
          label: ambientAudio.enabled ? "Sound: On (V)" : "Sound: Off (V)",
          x: 487,
          y: 504,
          width: 185,
          height: 42,
          primary: false,
          onClick: () => toggleAmbientMusic(),
        },
        {
          id: "toMenu",
          label: "Main Menu (Esc)",
          x: 688,
          y: 504,
          width: 177,
          height: 42,
          primary: false,
          onClick: () => transitionToState(GAME_STATES.MENU),
        },
      ];

    case GAME_STATES.LEVEL_COMPLETE: {
      const nextLevelId = gameState.selectedLevelId + 1;
      const hasNextLevel =
        nextLevelId <= TOTAL_LEVELS && isLevelUnlocked(nextLevelId);
      if (hasNextLevel) {
        return [
          {
            id: "nextLevel",
            label: `Next Level (N)`,
            x: 214,
            y: 405,
            width: 180,
            height: 46,
            primary: true,
            onClick: () =>
              transitionToState(GAME_STATES.PLAYING, { levelId: nextLevelId }),
          },
          {
            id: "retryPlaying",
            label: "Retry (R)",
            x: 410,
            y: 405,
            width: 180,
            height: 46,
            primary: false,
            onClick: () =>
              transitionToState(GAME_STATES.PLAYING, {
                levelId: gameState.selectedLevelId,
              }),
          },
          {
            id: "toMenu",
            label: "Main Menu (M)",
            x: 606,
            y: 405,
            width: 180,
            height: 46,
            primary: false,
            onClick: () => transitionToState(GAME_STATES.MENU),
          },
        ];
      }
      return [
        {
          id: "retryPlaying",
          label: "Retry (R)",
          x: 295,
          y: 405,
          width: 195,
          height: 46,
          primary: true,
          onClick: () =>
            transitionToState(GAME_STATES.PLAYING, {
              levelId: gameState.selectedLevelId,
            }),
        },
        {
          id: "toMenu",
          label: "Main Menu (M)",
          x: 510,
          y: 405,
          width: 195,
          height: 46,
          primary: false,
          onClick: () => transitionToState(GAME_STATES.MENU),
        },
      ];
    }

    case GAME_STATES.GAME:
      return [
        {
          id: "retryPlaying",
          label: "Retry (R)",
          x: 295,
          y: 405,
          width: 195,
          height: 46,
          primary: true,
          onClick: () =>
            transitionToState(GAME_STATES.PLAYING, {
              levelId: gameState.selectedLevelId,
            }),
        },
        {
          id: "toMenu",
          label: "Main Menu (M)",
          x: 510,
          y: 405,
          width: 195,
          height: 46,
          primary: false,
          onClick: () => transitionToState(GAME_STATES.MENU),
        },
      ];

    default:
      return [];
  }
}

/**
 * Draws interactive canvas buttons with underwater glow and hover feedback.
 */
function drawCanvasButtons(context, buttons) {
  for (const btn of buttons) {
    const isHovered = gameState.hoveredButtonId === btn.id;
    const yOffset = isHovered ? -2 : 0;

    context.save();
    traceRoundedRect(context, btn.x, btn.y + yOffset, btn.width, btn.height, 10);

    if (btn.primary) {
      context.fillStyle = isHovered
        ? "rgba(20, 128, 168, 0.9)"
        : "rgba(12, 86, 122, 0.8)";
      context.strokeStyle = isHovered ? "#6df2ff" : "rgba(36, 230, 255, 0.7)";
    } else {
      context.fillStyle = isHovered
        ? "rgba(15, 62, 110, 0.88)"
        : "rgba(8, 34, 66, 0.82)";
      context.strokeStyle = isHovered
        ? "rgba(36, 230, 255, 0.85)"
        : "rgba(36, 230, 255, 0.35)";
    }

    context.shadowColor = isHovered
      ? "rgba(36, 230, 255, 0.55)"
      : "rgba(36, 230, 255, 0.2)";
    context.shadowBlur = isHovered ? 20 : 10;
    context.fill();
    context.lineWidth = 1.5;
    context.stroke();

    context.shadowBlur = 0;
    context.fillStyle = "#d9f6ff";
    context.font = "600 14px 'Segoe UI', system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      btn.label,
      btn.x + btn.width * 0.5,
      btn.y + yOffset + btn.height * 0.5
    );
    context.restore();
  }
}

/**
 * Draws a centered glass-style status card on the canvas for non-MENU screens.
 */
function drawCanvasCard(context, { kicker, title, subtitle, accentColor }) {
  const cardWidth = 540;
  const cardHeight = 290;
  const cardX = (CANVAS_WIDTH - cardWidth) * 0.5;
  const cardY = 140;

  context.save();
  traceRoundedRect(context, cardX, cardY, cardWidth, cardHeight, 16);
  const grad = context.createLinearGradient(cardX, cardY, cardX, cardY + cardHeight);
  grad.addColorStop(0, "rgba(8, 34, 66, 0.82)");
  grad.addColorStop(1, "rgba(3, 15, 34, 0.92)");
  context.fillStyle = grad;
  context.shadowColor = accentColor;
  context.shadowBlur = 28;
  context.fill();

  context.lineWidth = 1.5;
  context.strokeStyle = "rgba(36, 230, 255, 0.35)";
  context.stroke();

  context.shadowBlur = 0;
  context.textAlign = "center";

  context.fillStyle = accentColor;
  context.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  context.fillText(kicker, CANVAS_WIDTH * 0.5, cardY + 54);

  context.fillStyle = "#d9f6ff";
  context.shadowColor = accentColor;
  context.shadowBlur = 16;
  context.font = "700 34px 'Segoe UI', system-ui, sans-serif";
  context.fillText(title, CANVAS_WIDTH * 0.5, cardY + 112);

  context.shadowBlur = 0;
  context.fillStyle = "rgba(201, 236, 255, 0.82)";
  context.font = "400 16px 'Segoe UI', system-ui, sans-serif";
  context.fillText(subtitle, CANVAS_WIDTH * 0.5, cardY + 162);
  context.restore();
}

/**
 * Renders the MENU state canvas (ambient backdrop behind the HTML menu overlay).
 */
function renderMenuScreen(context, timeSeconds) {
  drawOceanBackdrop(context);
  drawAmbientMotes(context, timeSeconds);
}

const LEVEL1_SCENE = Object.freeze({
  platforms: [
    { x: 65, y: 370, width: 175, height: 115, accent: "#1fb6d6" },
    { x: 430, y: 356, width: 140, height: 125, accent: "#24e6ff" },
    { x: 760, y: 370, width: 175, height: 115, accent: "#2979ff" },
  ],
  bridges: [
    { x: 232, y: 358, width: 206, height: 22, segments: 5 },
    { x: 562, y: 358, width: 206, height: 22, segments: 5 },
  ],
  polariscopes: [
    { label: "POLARISCOPE 01", x: 185, y: 318, baseY: 370, radius: 22, phase: 0 },
    { label: "POLARISCOPE 02", x: 815, y: 318, baseY: 370, radius: 22, phase: Math.PI * 0.5 },
  ],
});

/**
 * Draws sunlit lagoon light shafts and coral reef platforms for Level 1.
 */
function drawLevel1ReefPlatforms(context, timeSeconds) {
  // Soft overhead lagoon light rays
  context.save();
  const rayPositions = [200, 480, 770];
  rayPositions.forEach((rx, idx) => {
    const sway = Math.sin(timeSeconds * 0.45 + idx) * 14;
    const rayGrad = context.createLinearGradient(rx, 52, rx + sway, 420);
    rayGrad.addColorStop(0, "rgba(36, 230, 255, 0.11)");
    rayGrad.addColorStop(1, "rgba(36, 230, 255, 0)");

    context.fillStyle = rayGrad;
    context.beginPath();
    context.moveTo(rx - 32, 52);
    context.lineTo(rx + 32, 52);
    context.lineTo(rx + 90 + sway, 420);
    context.lineTo(rx - 65 + sway, 420);
    context.closePath();
    context.fill();
  });
  context.restore();

  // Reef platforms with subtle bioluminescent coral ridges
  for (const plat of LEVEL1_SCENE.platforms) {
    context.save();
    traceRoundedRect(context, plat.x, plat.y, plat.width, plat.height, 18);
    const platGrad = context.createLinearGradient(
      plat.x,
      plat.y,
      plat.x,
      plat.y + plat.height
    );
    platGrad.addColorStop(0, "#0b2e52");
    platGrad.addColorStop(0.45, "#061b34");
    platGrad.addColorStop(1, "#020b18");
    context.fillStyle = platGrad;
    context.fill();

    // Glowing top reef rim
    context.strokeStyle = "rgba(36, 230, 255, 0.38)";
    context.lineWidth = 1.5;
    context.shadowColor = plat.accent;
    context.shadowBlur = 12;
    context.stroke();

    // Decorative coral polyps on each reef ledge
    context.shadowBlur = 8;
    for (let i = 0; i < 4; i += 1) {
      const cx = plat.x + 28 + i * ((plat.width - 56) / 3);
      const cy = plat.y - 4 - (i % 2) * 5;
      context.beginPath();
      context.arc(cx, plat.y + 4, 7 + (i % 2) * 3, Math.PI, 0);
      context.fillStyle =
        i % 2 === 0 ? "rgba(36, 230, 255, 0.28)" : "rgba(41, 121, 255, 0.32)";
      context.fill();

      context.beginPath();
      context.arc(cx, cy, 2.2, 0, Math.PI * 2);
      context.fillStyle = "rgba(140, 248, 255, 0.75)";
      context.fill();
    }
    context.restore();
  }
}

/**
 * Draws a translucent glass-like bridge section between reef platforms.
 */
function drawTransparentBridge(context, bridge, isHighlighted, isCompleted, isBlocked) {
  context.save();
  traceRoundedRect(context, bridge.x, bridge.y, bridge.width, bridge.height, 8);

  const lit = (isHighlighted || isCompleted) && !isBlocked;
  const glassGrad = context.createLinearGradient(
    bridge.x,
    bridge.y,
    bridge.x,
    bridge.y + bridge.height
  );
  glassGrad.addColorStop(
    0,
    isBlocked
      ? "rgba(180, 200, 220, 0.24)"
      : lit
        ? "rgba(140, 250, 255, 0.28)"
        : "rgba(120, 244, 255, 0.16)"
  );
  glassGrad.addColorStop(0.5, "rgba(36, 230, 255, 0.06)");
  glassGrad.addColorStop(
    1,
    isBlocked
      ? "rgba(120, 150, 180, 0.2)"
      : lit
        ? "rgba(36, 230, 255, 0.24)"
        : "rgba(41, 121, 255, 0.14)"
  );
  context.fillStyle = glassGrad;
  context.fill();

  context.strokeStyle = isBlocked
    ? "rgba(190, 220, 238, 0.55)"
    : lit
      ? "rgba(140, 250, 255, 0.85)"
      : "rgba(110, 242, 255, 0.42)";
  context.lineWidth = lit ? 1.8 : 1.2;
  context.shadowColor = isBlocked ? "#9ad8f0" : "#24e6ff";
  context.shadowBlur = lit ? 18 : 6;
  context.stroke();

  // Subtle vertical glass segment ribs
  context.shadowBlur = 0;
  context.strokeStyle = "rgba(155, 246, 255, 0.24)";
  context.lineWidth = 1;
  const step = bridge.width / bridge.segments;
  for (let i = 1; i < bridge.segments; i += 1) {
    const rx = bridge.x + step * i;
    context.beginPath();
    context.moveTo(rx, bridge.y + 3);
    context.lineTo(rx, bridge.y + bridge.height - 3);
    context.stroke();
  }
  context.restore();
}

/**
 * Draws stress-line paths across both transparent bridges.
 * Highlighted with bioluminescent glow only when both polariscopes are aligned.
 */
function drawStressLinePaths(context, timeSeconds, bothAligned) {
  const nodes = getActivePolariscopes();
  const startX = nodes[0].x;
  const endX = nodes[nodes.length - 1].x;
  const bridgeMidY = 369;

  if (!bothAligned) {
    // Unhighlighted baseline stress lines when alignment is incorrect
    const mutedFilaments = [
      { amp: 4.5, freq: 0.038, speed: 1.1, color: "rgba(96, 152, 206, 0.26)", width: 1.2 },
      { amp: 6.5, freq: 0.026, speed: -0.9, color: "rgba(74, 124, 178, 0.2)", width: 1 },
    ];

    for (const line of mutedFilaments) {
      context.save();
      context.beginPath();
      for (let x = startX; x <= endX; x += 8) {
        const y =
          bridgeMidY + Math.sin(x * line.freq + timeSeconds * line.speed) * line.amp;
        if (x === startX) {
          context.moveTo(x, y);
        } else {
          context.lineTo(x, y);
        }
      }
      context.strokeStyle = line.color;
      context.lineWidth = line.width;
      context.stroke();
      context.restore();
    }
    return;
  }

  // Highlighted glowing stress lines when both filters reach correct alignment
  const highlightedFilaments = [
    { amp: 4, freq: 0.038, speed: 2.8, color: "rgba(36, 230, 255, 0.95)", width: 3.2, blur: 22 },
    { amp: 6, freq: 0.026, speed: -2.0, color: "rgba(90, 178, 255, 0.85)", width: 2, blur: 16 },
    { amp: 2.5, freq: 0.052, speed: 3.4, color: "rgba(204, 253, 255, 0.9)", width: 1.4, blur: 12 },
  ];

  for (const line of highlightedFilaments) {
    context.save();
    context.beginPath();
    for (let x = startX; x <= endX; x += 8) {
      const y =
        bridgeMidY + Math.sin(x * line.freq + timeSeconds * line.speed) * line.amp;
      if (x === startX) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
    context.strokeStyle = line.color;
    context.lineWidth = line.width;
    context.shadowColor = "#24e6ff";
    context.shadowBlur = line.blur;
    context.stroke();
    context.restore();
  }

  // Bright traveling energy pulses along the highlighted stress lines
  for (let i = 0; i < 5; i += 1) {
    const t = (timeSeconds * 0.34 + i * 0.2) % 1;
    const px = startX + (endX - startX) * t;
    const py = bridgeMidY + Math.sin(px * 0.038 + timeSeconds * 2.8) * 4;

    context.save();
    context.beginPath();
    context.arc(px, py, 4, 0, Math.PI * 2);
    context.fillStyle = "#e0feff";
    context.shadowColor = "#24e6ff";
    context.shadowBlur = 18;
    context.fill();
    context.restore();
  }
}

/**
 * Draws a polariscope optical node and its rotatable filter mounted on the reef.
 */
function drawPolariscopeNode(context, node, index, isAligned, isBlocked) {
  const filter = level1Filters[index];
  const isSelected = level1Input.selectedFilterIndex === index;
  const isHovered = level1Input.hoveredFilterIndex === index;
  const isDragging = level1Input.draggingFilterIndex === index;

  context.save();

  // Mounting pedestal into the reef platform
  context.strokeStyle = isAligned
    ? "rgba(109, 242, 255, 0.78)"
    : "rgba(36, 230, 255, 0.45)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(node.x, node.y + node.radius);
  context.lineTo(node.x, node.baseY);
  context.stroke();

  // Outer ambient aura
  const aura = context.createRadialGradient(
    node.x,
    node.y,
    4,
    node.x,
    node.y,
    node.radius * 2
  );
  aura.addColorStop(
    0,
    isAligned
      ? "rgba(36, 230, 255, 0.56)"
      : isSelected || isHovered
        ? "rgba(36, 230, 255, 0.42)"
        : "rgba(36, 230, 255, 0.25)"
  );
  aura.addColorStop(1, "rgba(36, 230, 255, 0)");
  context.fillStyle = aura;
  context.beginPath();
  context.arc(node.x, node.y, node.radius * 2, 0, Math.PI * 2);
  context.fill();

  // Active / hover / aligned / blocked halo
  if (isBlocked || isSelected || isHovered || isDragging || isAligned) {
    context.beginPath();
    context.arc(node.x, node.y, node.radius + 7, 0, Math.PI * 2);
    context.strokeStyle = isBlocked
      ? "rgba(255, 138, 128, 0.85)"
      : isAligned
        ? "rgba(128, 255, 224, 0.85)"
        : isDragging
          ? "rgba(184, 251, 255, 0.85)"
          : isSelected
            ? "rgba(36, 230, 255, 0.65)"
            : "rgba(110, 242, 255, 0.45)";
    context.lineWidth = isBlocked || isAligned || isDragging ? 2 : 1.25;
    if (!isAligned && !isBlocked) context.setLineDash([5, 5]);
    context.stroke();
    context.setLineDash([]);
  }

  // Rotatable polariscope filter ring & polarizing slit lines
  context.translate(node.x, node.y);
  context.rotate(filter.angle);
  context.strokeStyle = isAligned
    ? "#9effeb"
    : isSelected || isHovered
      ? "#8ef6ff"
      : "#6df2ff";
  context.lineWidth = isSelected || isAligned ? 2.4 : 2;
  context.shadowColor = isAligned ? "#6df2ff" : "#24e6ff";
  context.shadowBlur = isAligned || isSelected || isHovered ? 18 : 12;

  for (let i = 0; i < 4; i += 1) {
    const startAngle = i * (Math.PI / 2) + 0.2;
    const endAngle = startAngle + Math.PI / 2 - 0.4;
    context.beginPath();
    context.arc(0, 0, node.radius, startAngle, endAngle);
    context.stroke();
  }

  // Parallel polarizing filter grid lines
  context.shadowBlur = 0;
  context.strokeStyle = isAligned
    ? "rgba(184, 255, 236, 0.72)"
    : "rgba(180, 250, 255, 0.48)";
  context.lineWidth = 1;
  for (let offset = -10; offset <= 10; offset += 5) {
    const halfSpan = Math.sqrt(
      Math.max(0, (node.radius - 5) ** 2 - offset ** 2)
    );
    context.beginPath();
    context.moveTo(-halfSpan, offset);
    context.lineTo(halfSpan, offset);
    context.stroke();
  }

  // Primary axis indicator tick
  context.beginPath();
  context.arc(node.radius, 0, 3.2, 0, Math.PI * 2);
  context.fillStyle = "#d9f6ff";
  context.fill();
  context.restore();

  // Glowing inner crystal core + label + angle/target readout
  const degrees = Math.round(((filter.angle * 180) / Math.PI) % 360);
  const normalizedDeg = ((degrees % 360) + 360) % 360;
  const compact = getActivePolariscopes().length >= 4;
  const statusSuffix = isBlocked
    ? "BLOCKED"
    : isAligned
      ? compact
        ? "✓"
        : "ALIGNED"
      : compact
        ? `→ ${filter.requiredDeg}°`
        : `TARGET ${filter.requiredDeg}°`;

  context.save();
  context.beginPath();
  context.arc(node.x, node.y, 6.5, 0, Math.PI * 2);
  context.fillStyle = isBlocked
    ? "#ffb0a8"
    : isAligned
      ? "#c7fff0"
      : "#b8fbff";
  context.shadowColor = isBlocked ? "#ff7a85" : "#24e6ff";
  context.shadowBlur = 16;
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = isBlocked
    ? "#ff9a9e"
    : isAligned
      ? "#9effeb"
      : isSelected
        ? "#6df2ff"
        : "rgba(217, 246, 255, 0.85)";
  context.font = "600 11px 'Segoe UI', system-ui, sans-serif";
  context.textAlign = "center";
  const labelText = compact
    ? `${node.label} • ${normalizedDeg}° ${statusSuffix}`
    : `${node.label} • ${normalizedDeg}° (${statusSuffix})`;
  context.fillText(labelText, node.x, node.y - node.radius - 16);
  context.restore();
}

/**
 * Draws optical interconnections between polariscope nodes and reveals hidden
 * stress lines when paired/multiple filters are aligned.
 */
function drawInterconnectedNetwork(context, timeSeconds, alignment, levelConfig) {
  if (!levelConfig.mechanism.revealHiddenStressLines) return;

  const nodes = getActivePolariscopes();
  if (nodes.length < 4) return;

  const links = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    links.push({
      from: nodes[i],
      to: nodes[i + 1],
      revealed: alignment.nodeAligned[i] && alignment.nodeAligned[i + 1],
    });
  }

  for (const link of links) {
    context.save();
    context.beginPath();
    if (!link.revealed) {
      // Hidden conduit outline until paired filters align
      context.setLineDash([6, 8]);
      context.moveTo(link.from.x, link.from.y);
      context.lineTo(link.to.x, link.to.y);
      context.strokeStyle = "rgba(96, 152, 206, 0.24)";
      context.lineWidth = 1.2;
      context.stroke();
      context.setLineDash([]);
    } else {
      // Revealed glowing hidden stress-line wave
      const dx = link.to.x - link.from.x;
      const dy = link.to.y - link.from.y;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len;
      const ny = dx / len;
      const steps = 24;

      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const wave = Math.sin(t * Math.PI * 3 + timeSeconds * 3.2) * 5;
        const px = link.from.x + dx * t + nx * wave;
        const py = link.from.y + dy * t + ny * wave;
        if (i === 0) {
          context.moveTo(px, py);
        } else {
          context.lineTo(px, py);
        }
      }
      context.strokeStyle = "rgba(110, 242, 255, 0.9)";
      context.lineWidth = 2.2;
      context.shadowColor = "#24e6ff";
      context.shadowBlur = 16;
      context.stroke();
    }
    context.restore();
  }
}

/**
 * Draws moving calcifying tide barriers across the bridge paths.
 */
function drawCalcifyingTideBarriers(context, timeSeconds) {
  for (const barrier of activeTideBarriers) {
    context.save();
    traceRoundedRect(
      context,
      barrier.x,
      barrier.y,
      barrier.width,
      barrier.height,
      10
    );
    const wallGrad = context.createLinearGradient(
      barrier.x,
      barrier.y,
      barrier.x + barrier.width,
      barrier.y + barrier.height
    );
    wallGrad.addColorStop(0, "rgba(130, 198, 224, 0.34)");
    wallGrad.addColorStop(0.5, "rgba(48, 108, 156, 0.48)");
    wallGrad.addColorStop(1, "rgba(155, 224, 238, 0.3)");
    context.fillStyle = wallGrad;
    context.fill();

    context.strokeStyle = "rgba(182, 238, 252, 0.72)";
    context.lineWidth = 1.6;
    context.shadowColor = "#7ce8ff";
    context.shadowBlur = 12;
    context.stroke();

    // Calcified mineral lattice lines
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(212, 246, 255, 0.25)";
    context.lineWidth = 1;
    for (let y = barrier.y + 18; y < barrier.y + barrier.height - 12; y += 20) {
      const wave = Math.sin(timeSeconds * 2 + y * 0.08) * 3;
      context.beginPath();
      context.moveTo(barrier.x + 8, y + wave);
      context.lineTo(barrier.x + barrier.width - 8, y - wave);
      context.stroke();
    }

    context.fillStyle = "rgba(220, 248, 255, 0.8)";
    context.font = "600 9px 'Segoe UI', system-ui, sans-serif";
    context.textAlign = "center";
    context.fillText(
      "TIDE BARRIER",
      barrier.x + barrier.width * 0.5,
      barrier.y + barrier.height - 10
    );
    context.restore();
  }
}

/**
 * Draws the tilting balance beam and fragile glowing crystal payload on the center atoll.
 */
function drawTiltingBeamAndCrystals(context, timeSeconds) {
  const { pivotX, pivotY, baseY, halfLength, thickness, crystalMargin } =
    LEVEL1_BEAM;

  // Fulcrum pedestal anchored on the center coral platform
  context.save();
  context.strokeStyle = "rgba(36, 230, 255, 0.48)";
  context.lineWidth = 3.5;
  context.beginPath();
  context.moveTo(pivotX - 10, baseY);
  context.lineTo(pivotX, pivotY + 4);
  context.lineTo(pivotX + 10, baseY);
  context.stroke();

  context.beginPath();
  context.arc(pivotX, pivotY, 6, 0, Math.PI * 2);
  context.fillStyle = "#6df2ff";
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 12;
  context.fill();
  context.restore();

  // Tilting beam
  context.save();
  context.translate(pivotX, pivotY);
  context.rotate(level1Beam.angle);

  traceRoundedRect(
    context,
    -halfLength,
    -thickness * 0.5,
    halfLength * 2,
    thickness,
    5
  );
  const beamGrad = context.createLinearGradient(0, -thickness, 0, thickness);
  beamGrad.addColorStop(0, "rgba(130, 246, 255, 0.34)");
  beamGrad.addColorStop(1, "rgba(24, 96, 156, 0.42)");
  context.fillStyle = beamGrad;
  context.fill();

  context.strokeStyle = "rgba(110, 242, 255, 0.72)";
  context.lineWidth = 1.4;
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 12;
  context.stroke();

  // Subtle end-stop caps on the beam
  context.shadowBlur = 0;
  context.fillStyle = "rgba(140, 248, 255, 0.65)";
  context.fillRect(-halfLength + 4, -thickness * 0.5 - 3, 4, thickness + 6);
  context.fillRect(halfLength - 8, -thickness * 0.5 - 3, 4, thickness + 6);

  // Fragile glowing crystal payload stability assessment
  const maxOffset = halfLength - crystalMargin;
  const edgeRatio = Math.min(1, Math.abs(level1Crystals.offset) / maxOffset);
  const isDrifting = edgeRatio > 0.4 && edgeRatio <= 0.72;
  const isUnstable = edgeRatio > 0.72;
  const pulse = 0.8 + 0.2 * Math.sin(timeSeconds * (isUnstable ? 8.5 : 3.2));

  const primaryGlow = isUnstable
    ? "#ff5e6c"
    : isDrifting
      ? "#ffd166"
      : "#24e6ff";
  const crystalFill = isUnstable
    ? `rgba(255, 138, 148, ${0.9 * pulse})`
    : isDrifting
      ? `rgba(255, 224, 150, ${0.88 * pulse})`
      : `rgba(170, 250, 255, ${0.88 * pulse})`;
  const crystalEdge = isUnstable
    ? "#ffd2d6"
    : isDrifting
      ? "#fff0c2"
      : "#d9f6ff";

  // Center target balance zone marker on the beam
  context.save();
  context.strokeStyle =
    !isDrifting && !isUnstable
      ? "rgba(109, 242, 255, 0.7)"
      : "rgba(109, 242, 255, 0.28)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(-24, -thickness * 0.5 - 4);
  context.lineTo(-24, thickness * 0.5 + 4);
  context.moveTo(24, -thickness * 0.5 - 4);
  context.lineTo(24, thickness * 0.5 + 4);
  context.stroke();

  // Edge danger glow on the side the crystal is sliding toward
  if (isDrifting || isUnstable) {
    const dir = Math.sign(level1Crystals.offset) || 1;
    context.beginPath();
    context.arc(dir * (halfLength - 6), 0, isUnstable ? 12 : 8, 0, Math.PI * 2);
    context.fillStyle = isUnstable
      ? `rgba(255, 94, 108, ${0.35 + 0.25 * pulse})`
      : "rgba(255, 209, 102, 0.25)";
    context.fill();
  }
  context.restore();

  const jitterX = isUnstable ? Math.sin(timeSeconds * 42) * 1.4 : 0;
  context.translate(level1Crystals.offset + jitterX, -thickness * 0.5);
  context.rotate(level1Crystals.lean);

  // Unstable pulsing warning halo around the crystal payload
  if (isUnstable) {
    context.save();
    context.beginPath();
    context.arc(0, -14, 24 + 3 * pulse, 0, Math.PI * 2);
    context.strokeStyle = `rgba(255, 94, 108, ${0.45 + 0.4 * pulse})`;
    context.lineWidth = 1.8;
    context.setLineDash([4, 4]);
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }

  // Crystal cradle base
  traceRoundedRect(context, -16, -4, 32, 5, 2.5);
  context.fillStyle = isUnstable
    ? "rgba(255, 110, 124, 0.55)"
    : isDrifting
      ? "rgba(255, 209, 102, 0.45)"
      : "rgba(36, 230, 255, 0.45)";
  context.fill();

  // Three faceted fragile glowing crystals
  const shards = [
    { x: -9, w: 7, h: 19, tilt: -0.22 },
    { x: 0, w: 9, h: 28, tilt: 0 },
    { x: 9, w: 7, h: 17, tilt: 0.24 },
  ];

  for (const shard of shards) {
    context.save();
    context.translate(shard.x, -2);
    context.rotate(shard.tilt);

    context.beginPath();
    context.moveTo(0, -shard.h);
    context.lineTo(shard.w * 0.55, -shard.h * 0.35);
    context.lineTo(shard.w * 0.42, 0);
    context.lineTo(-shard.w * 0.42, 0);
    context.lineTo(-shard.w * 0.55, -shard.h * 0.35);
    context.closePath();

    context.fillStyle = crystalFill;
    context.shadowColor = primaryGlow;
    context.shadowBlur = isUnstable ? 22 : 16;
    context.fill();

    context.shadowBlur = 0;
    context.strokeStyle = crystalEdge;
    context.lineWidth = 1;
    context.stroke();

    // Inner facet highlight
    context.beginPath();
    context.moveTo(0, -shard.h + 3);
    context.lineTo(0, -2);
    context.strokeStyle = "rgba(255, 255, 255, 0.55)";
    context.lineWidth = 0.8;
    context.stroke();
    context.restore();
  }

  context.restore();

  // Crystal stability status label above the beam
  context.save();
  context.font = "600 11px 'Segoe UI', system-ui, sans-serif";
  context.textAlign = "center";
  context.fillStyle = isUnstable
    ? "#ff7a85"
    : isDrifting
      ? "#ffd166"
      : "rgba(158, 255, 235, 0.88)";
  const statusText = isUnstable
    ? "CRYSTAL: UNSTABLE!"
    : isDrifting
      ? "CRYSTAL: DRIFTING"
      : "CRYSTAL: CENTERED";
  context.fillText(statusText, pivotX, pivotY - 52);
  context.restore();
}

/**
 * Generates bridge section rectangles for the active level's bridgeCount (2, 3, or 4).
 */
function getActiveLevelBridges(bridgeCount) {
  const baseBridges =
    bridgeCount <= 2
      ? LEVEL1_SCENE.bridges
      : (() => {
          const startX = 232;
          const endX = 768;
          const gap = 14;
          const totalSpan = endX - startX - gap * (bridgeCount - 1);
          const width = totalSpan / bridgeCount;
          return Array.from({ length: bridgeCount }, (_, i) => ({
            x: startX + i * (width + gap),
            y: 358,
            width,
            height: 22,
            segments: bridgeCount >= 4 ? 3 : 4,
          }));
        })();

  const { mechanism } = getCurrentLevelConfig();
  if (!mechanism.movingBridges) {
    return baseBridges;
  }

  return baseBridges.map((bridge, i) => {
    const off = bridgeShiftState.offsets[i] || { x: 0, y: 0 };
    return {
      ...bridge,
      x: bridge.x + off.x,
      y: bridge.y + off.y,
    };
  });
}

/**
 * Computes contextual gameplay guidance and next interaction target across all 8 levels.
 */
function getContextualHint(levelConfig, alignment) {
  const { mechanism } = levelConfig;
  const stability = getCrystalStabilityRatio();
  const nodes = getActivePolariscopes();

  // 1. Prioritize crystal stability warning if payload is drifting toward edge
  if (mechanism.requireCrystalCentered && stability < 0.42) {
    return {
      text: "Crystal drifting! Tilt the beam with W/S (or drag beam) to re-center it.",
      highlightNodeIndex: null,
      highlightBeam: true,
      urgent: stability < 0.28,
    };
  }

  // Pick next unaligned & unblocked polariscope node
  const nextUnalignedUnblocked = nodes.findIndex(
    (_, idx) => !alignment.nodeAligned[idx] && !isNodeBlockedByBarrier(idx)
  );
  const firstUnaligned = alignment.nodeAligned.findIndex((aligned) => !aligned);

  // 2. Selected node is blocked by a calcifying tide barrier
  if (isNodeBlockedByBarrier(level1Input.selectedFilterIndex)) {
    return {
      text:
        nextUnalignedUnblocked !== -1
          ? "Tide barrier blocking active node — wait or switch to the highlighted node."
          : "Tide barrier blocking node — wait for it to pass before rotating.",
      highlightNodeIndex:
        nextUnalignedUnblocked !== -1 ? nextUnalignedUnblocked : null,
      highlightBeam: false,
      urgent: false,
    };
  }

  // 3. Level-specific mechanism guidance while unaligned
  if (firstUnaligned !== -1) {
    const targetNodeIndex =
      nextUnalignedUnblocked !== -1 ? nextUnalignedUnblocked : firstUnaligned;

    if (mechanism.movingBridges) {
      return {
        text:
          bridgeShiftState.phase > 0
            ? "Bridges shifted! Realign the highlighted polariscope to its new target."
            : "Bridges shift periodically — align the highlighted polariscope.",
        highlightNodeIndex: targetNodeIndex,
        highlightBeam: false,
        urgent: false,
      };
    }

    if (mechanism.bridgeRequiredNodes) {
      const nextBridge = level1Progress.bridgeCompleted.findIndex((d) => !d);
      const reqNodes =
        nextBridge !== -1 ? mechanism.bridgeRequiredNodes[nextBridge] : [];
      const bridgeNodeIdx = reqNodes.find((idx) => !alignment.nodeAligned[idx]);
      if (bridgeNodeIdx !== undefined) {
        return {
          text: `Align ${nodes[bridgeNodeIdx].label} to power Bridge ${nextBridge + 1} (${nodes.length} interconnected nodes).`,
          highlightNodeIndex: bridgeNodeIdx,
          highlightBeam: false,
          urgent: false,
        };
      }
    }

    if (mechanism.revealHiddenStressLines) {
      return {
        text: "Align the highlighted polariscope to reveal connected hidden stress lines.",
        highlightNodeIndex: targetNodeIndex,
        highlightBeam: false,
        urgent: false,
      };
    }

    if (mechanism.tideBarriers && mechanism.tideBarriers.length > 0) {
      return {
        text: "Time your rotation between moving tide barriers on the highlighted node.",
        highlightNodeIndex: targetNodeIndex,
        highlightBeam: false,
        urgent: false,
      };
    }

    if (mechanism.requireCrystalCentered) {
      return {
        text: "Keep the crystal centered while rotating the highlighted polariscope.",
        highlightNodeIndex: targetNodeIndex,
        highlightBeam: false,
        urgent: false,
      };
    }

    return {
      text: `Rotate ${nodes[targetNodeIndex].label} (Drag, Scroll, or A/D) to match ${level1Filters[targetNodeIndex].requiredDeg}°.`,
      highlightNodeIndex: targetNodeIndex,
      highlightBeam: false,
      urgent: false,
    };
  }

  // 4. All required nodes aligned — charging bridges
  return {
    text: "Filters aligned! Hold steady while the bridge stress lines charge.",
    highlightNodeIndex: null,
    highlightBeam: false,
    urgent: false,
  };
}

/**
 * Draws a subtle pulsing guidance highlight on the next interaction target.
 */
function drawGuidanceHighlights(context, timeSeconds, hint) {
  const pulse = 0.5 + 0.5 * Math.sin(timeSeconds * 4.5);

  if (hint.highlightNodeIndex !== null) {
    const node = getActivePolariscopes()[hint.highlightNodeIndex];
    if (node) {
      context.save();
      context.beginPath();
      context.arc(node.x, node.y, node.radius + 12 + pulse * 3, 0, Math.PI * 2);
      context.strokeStyle = `rgba(158, 255, 235, ${0.35 + pulse * 0.45})`;
      context.lineWidth = 1.6;
      context.stroke();

      // Small floating pointer chevron above the label
      const bobY = node.y - node.radius - 32 - pulse * 4;
      context.fillStyle = `rgba(158, 255, 235, ${0.65 + pulse * 0.35})`;
      context.beginPath();
      context.moveTo(node.x, bobY + 6);
      context.lineTo(node.x - 5, bobY);
      context.lineTo(node.x + 5, bobY);
      context.closePath();
      context.fill();
      context.restore();
    }
  }

  if (hint.highlightBeam) {
    context.save();
    traceRoundedRect(
      context,
      LEVEL1_BEAM.pivotX - LEVEL1_BEAM.halfLength - 8,
      LEVEL1_BEAM.pivotY - 22,
      LEVEL1_BEAM.halfLength * 2 + 16,
      44,
      10
    );
    context.strokeStyle = hint.urgent
      ? `rgba(255, 110, 124, ${0.45 + pulse * 0.4})`
      : `rgba(255, 209, 102, ${0.4 + pulse * 0.35})`;
    context.lineWidth = 1.5;
    context.setLineDash([6, 6]);
    context.stroke();
    context.setLineDash([]);
    context.restore();
  }
}

/**
 * Draws a non-intrusive contextual hint pill below the HUD bar.
 */
function drawContextualHintBanner(context, hint) {
  context.save();
  context.font = "500 12px 'Segoe UI', system-ui, sans-serif";
  const textWidth = context.measureText(hint.text).width;
  const pillWidth = Math.min(CANVAS_WIDTH - 48, textWidth + 34);
  const pillHeight = 28;
  const pillX = (CANVAS_WIDTH - pillWidth) * 0.5;
  const pillY = 74;

  traceRoundedRect(context, pillX, pillY, pillWidth, pillHeight, 14);
  context.fillStyle = "rgba(4, 18, 38, 0.72)";
  context.fill();
  context.strokeStyle = hint.urgent
    ? "rgba(255, 110, 124, 0.6)"
    : "rgba(36, 230, 255, 0.32)";
  context.lineWidth = 1;
  context.stroke();

  context.fillStyle = hint.urgent ? "#ffb8bf" : "rgba(217, 246, 255, 0.92)";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(hint.text, CANVAS_WIDTH * 0.5, pillY + pillHeight * 0.5);
  context.restore();
}

function updateVfx(dt, timeSeconds) {
  const { nodeAligned } = getLevel1AlignmentState();
  const nodes = getActivePolariscopes();

  nodeAligned.forEach((aligned, idx) => {
    const wasAligned = vfxState.prevNodeAligned[idx];
    if (aligned && !wasAligned && nodes[idx]) {
      playAlignChime();
      vfxState.alignBursts.push({
        x: nodes[idx].x,
        y: nodes[idx].y,
        progress: 0,
      });
    }
    vfxState.prevNodeAligned[idx] = aligned;
  });

  for (let i = vfxState.alignBursts.length - 1; i >= 0; i -= 1) {
    vfxState.alignBursts[i].progress += dt * 1.65;
    if (vfxState.alignBursts[i].progress >= 1) {
      vfxState.alignBursts.splice(i, 1);
    }
  }

  // Instability sparks when crystal is drifting into the danger zone
  const stability = getCrystalStabilityRatio();
  if (stability < 0.38) {
    playCrystalWarningSfx(timeSeconds);
    if (Math.random() < 0.45) {
      const crystal = getCrystalWorldBounds();
      vfxState.instabilitySparks.push({
        x: crystal.x + (Math.random() - 0.5) * 16,
        y: crystal.y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 32,
        vy: -24 - Math.random() * 28,
        life: 1,
      });
    }
  }

  for (let i = vfxState.instabilitySparks.length - 1; i >= 0; i -= 1) {
    const s = vfxState.instabilitySparks[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt * 1.8;
    if (s.life <= 0) {
      vfxState.instabilitySparks.splice(i, 1);
    }
  }
}

function drawGameplayVfx(context) {
  // Glowing alignment burst rings + sparkles
  for (const burst of vfxState.alignBursts) {
    const p = burst.progress;
    const alpha = 1 - p;
    const radius = 22 + p * 34;

    context.save();
    context.beginPath();
    context.arc(burst.x, burst.y, radius, 0, Math.PI * 2);
    context.strokeStyle = `rgba(158, 255, 235, ${alpha * 0.85})`;
    context.lineWidth = 2.5 * (1 - p * 0.5);
    context.shadowColor = "#24e6ff";
    context.shadowBlur = 16;
    context.stroke();

    for (let i = 0; i < 6; i += 1) {
      const ang = (i * Math.PI) / 3 + p * 0.6;
      const sx = burst.x + Math.cos(ang) * (18 + p * 30);
      const sy = burst.y + Math.sin(ang) * (18 + p * 30);
      context.beginPath();
      context.arc(sx, sy, 2.4 * (1 - p * 0.6), 0, Math.PI * 2);
      context.fillStyle = `rgba(217, 255, 248, ${alpha})`;
      context.fill();
    }
    context.restore();
  }

  // Crystal instability sparks
  for (const spark of vfxState.instabilitySparks) {
    context.save();
    context.beginPath();
    context.arc(spark.x, spark.y, 2.2 * spark.life, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 110, 124, ${spark.life * 0.9})`;
    context.shadowColor = "#ff5e6c";
    context.shadowBlur = 10;
    context.fill();
    context.restore();
  }
}

function drawCollisionVfx(context, dt) {
  if (vfxState.collisionShockwave) {
    const sw = vfxState.collisionShockwave;
    sw.progress = Math.min(1, sw.progress + dt * 1.4);
    if (sw.progress < 1) {
      context.save();
      context.beginPath();
      context.arc(sw.x, sw.y, 16 + sw.progress * 110, 0, Math.PI * 2);
      context.strokeStyle = `rgba(255, 110, 124, ${(1 - sw.progress) * 0.85})`;
      context.lineWidth = 3;
      context.shadowColor = "#ff5e6c";
      context.shadowBlur = 18;
      context.stroke();
      context.restore();
    }
  }

  for (let i = vfxState.collisionParticles.length - 1; i >= 0; i -= 1) {
    const p = vfxState.collisionParticles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt * 0.95;
    if (p.life <= 0) {
      vfxState.collisionParticles.splice(i, 1);
      continue;
    }
    context.save();
    context.beginPath();
    context.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 150, 158, ${p.life * 0.9})`;
    context.shadowColor = "#ff5e6c";
    context.shadowBlur = 12;
    context.fill();
    context.restore();
  }
}

/**
 * Renders the complete single-screen reef environment for the active level.
 */
function drawLevel1ReefEnvironment(context, timeSeconds, alignment, levelConfig) {
  const bridges = getActiveLevelBridges(levelConfig.mechanism.bridgeCount);
  drawLevel1ReefPlatforms(context, timeSeconds);
  bridges.forEach((bridge, index) => {
    drawTransparentBridge(
      context,
      bridge,
      alignment.bothAligned,
      level1Progress.bridgeCompleted[index],
      isBridgeBlockedByBarrier(bridge)
    );
  });
  drawStressLinePaths(
    context,
    timeSeconds,
    alignment.bothAligned ||
      level1Progress.completedCount === levelConfig.mechanism.bridgeCount
  );
  drawInterconnectedNetwork(context, timeSeconds, alignment, levelConfig);
  drawTiltingBeamAndCrystals(context, timeSeconds);
  getActivePolariscopes().forEach((node, index) => {
    drawPolariscopeNode(
      context,
      node,
      index,
      alignment.nodeAligned[index],
      isNodeBlockedByBarrier(index)
    );
  });
  drawCalcifyingTideBarriers(context, timeSeconds);
  drawGameplayVfx(context);

  const hint = getContextualHint(levelConfig, alignment);
  drawGuidanceHighlights(context, timeSeconds, hint);
  drawContextualHintBanner(context, hint);

  // Subtle filter & beam control hint
  context.save();
  context.fillStyle = "rgba(184, 232, 255, 0.72)";
  context.font = "500 12px 'Segoe UI', system-ui, sans-serif";
  context.textAlign = "center";
  const stabilityHint = levelConfig.mechanism.requireCrystalCentered
    ? " • Keep Crystal Stable!"
    : "";
  const shiftHint = levelConfig.mechanism.movingBridges
    ? ` • Bridge Shift: ${Math.max(0, levelConfig.mechanism.shiftInterval - bridgeShiftState.timer).toFixed(1)}s`
    : "";
  const nodeCount = getActivePolariscopes().length;
  const nodeSwitchHint =
    nodeCount > 2 ? `1-${nodeCount}/Tab Switch` : "1/2 Switch";
  context.fillText(
    `Drag/Scroll Filter or Beam • A/D Rotate • ${nodeSwitchHint} • W/S or ↑/↓ Tilt Beam${stabilityHint}${shiftHint}`,
    CANVAS_WIDTH * 0.5,
    476
  );
  context.restore();
}

function getCrystalStabilityRatio() {
  const maxOffset = LEVEL1_BEAM.halfLength - LEVEL1_BEAM.crystalMargin;
  return Math.max(0, 1 - Math.min(1, Math.abs(level1Crystals.offset) / maxOffset));
}

function getLevelObjectiveText(levelConfig) {
  const { mechanism } = levelConfig;
  const nodeCount = getActivePolariscopes().length;
  const bridgeCount = mechanism.bridgeCount;

  if (mechanism.movingBridges) {
    return `OBJECTIVE: Align ${nodeCount} polariscopes after each shift & charge ${bridgeCount} bridges`;
  }
  if (mechanism.bridgeRequiredNodes) {
    return `OBJECTIVE: Coordinate ${nodeCount} nodes for each bridge & keep crystal balanced`;
  }
  if (mechanism.requireCrystalCentered) {
    return `OBJECTIVE: Align all ${nodeCount} polariscopes, charge ${bridgeCount} bridges & keep crystal balanced`;
  }
  return `OBJECTIVE: Align all ${nodeCount} polariscopes to charge ${bridgeCount} bridges`;
}

/**
 * Renders the PLAYING state canvas screen.
 */
function renderPlayingScreen(context, timeSeconds) {
  drawOceanBackdrop(context);

  // Subtle flowing bioluminescent current ribbons
  context.save();
  for (let i = 0; i < 3; i += 1) {
    const baseY = 140 + i * 115;
    context.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 25) {
      const wave =
        Math.sin(x * 0.008 + timeSeconds * (1.2 + i * 0.2) + i) * 16;
      if (x === 0) {
        context.moveTo(x, baseY + wave);
      } else {
        context.lineTo(x, baseY + wave);
      }
    }
    context.strokeStyle =
      i % 2 === 0 ? "rgba(36, 230, 255, 0.14)" : "rgba(41, 121, 255, 0.14)";
    context.lineWidth = 2;
    context.shadowColor = "#24e6ff";
    context.shadowBlur = 12;
    context.stroke();
  }
  context.restore();

  drawAmbientMotes(context, timeSeconds);

  const levelConfig = getCurrentLevelConfig();
  const levelAlignment = getLevel1AlignmentState();
  drawLevel1ReefEnvironment(context, timeSeconds, levelAlignment, levelConfig);

  // Polished 2-row Top HUD bar
  context.save();
  context.fillStyle = "rgba(4, 18, 38, 0.8)";
  context.fillRect(0, 0, CANVAS_WIDTH, 64);
  context.strokeStyle = "rgba(36, 230, 255, 0.25)";
  context.beginPath();
  context.moveTo(0, 64);
  context.lineTo(CANVAS_WIDTH, 64);
  context.stroke();

  // Row 1: Level Number, Progress Bar, Crystal Stability, Alignment & Difficulty
  context.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  context.fillStyle = "#24e6ff";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(
    `LEVEL ${String(levelConfig.id).padStart(2, "0")}/${String(TOTAL_LEVELS).padStart(2, "0")} — ${levelConfig.name.toUpperCase()}`,
    18,
    20
  );

  const requiredBridges = levelConfig.mechanism.bridgeCount;
  const barWidth = 104;
  const barHeight = 8;
  const barX = 342;
  const barY = 16;

  context.textAlign = "right";
  context.fillStyle =
    level1Progress.completedCount === requiredBridges ? "#9effeb" : "#d9f6ff";
  context.fillText(
    `PROGRESS: ${level1Progress.completedCount}/${requiredBridges}`,
    barX - 10,
    20
  );

  traceRoundedRect(context, barX, barY, barWidth, barHeight, 4);
  context.fillStyle = "rgba(36, 230, 255, 0.14)";
  context.fill();
  context.strokeStyle = "rgba(36, 230, 255, 0.35)";
  context.lineWidth = 1;
  context.stroke();

  const fillWidth = Math.max(0, barWidth * level1Progress.totalProgress);
  if (fillWidth > 0) {
    traceRoundedRect(context, barX, barY, fillWidth, barHeight, 4);
    context.fillStyle = "#24e6ff";
    context.shadowColor = "#24e6ff";
    context.shadowBlur = 10;
    context.fill();
    context.shadowBlur = 0;
  }

  const stability = getCrystalStabilityRatio();
  const stabilityPct = Math.round(stability * 100);
  const stabBarX = 566;
  const stabBarWidth = 100;
  const stabColor =
    stability < 0.28 ? "#ff5e6c" : stability < 0.6 ? "#ffd166" : "#9effeb";

  context.textAlign = "right";
  context.fillStyle = stabColor;
  context.fillText(`STABILITY: ${stabilityPct}%`, stabBarX - 10, 20);

  traceRoundedRect(context, stabBarX, barY, stabBarWidth, barHeight, 4);
  context.fillStyle = "rgba(36, 230, 255, 0.12)";
  context.fill();
  context.strokeStyle = "rgba(36, 230, 255, 0.32)";
  context.lineWidth = 1;
  context.stroke();

  const stabFillWidth = Math.max(0, stabBarWidth * stability);
  if (stabFillWidth > 0) {
    traceRoundedRect(context, stabBarX, barY, stabFillWidth, barHeight, 4);
    context.fillStyle = stabColor;
    context.shadowColor = stabColor;
    context.shadowBlur = 8;
    context.fill();
    context.shadowBlur = 0;
  }

  context.textAlign = "left";
  context.fillStyle = levelAlignment.bothAligned
    ? "#9effeb"
    : "rgba(176, 204, 232, 0.78)";
  context.fillText(
    levelAlignment.bothAligned ? "ALIGNED" : "UNALIGNED",
    stabBarX + stabBarWidth + 16,
    20
  );

  context.textAlign = "right";
  context.fillStyle = "rgba(217, 246, 255, 0.85)";
  context.fillText(levelConfig.difficulty.toUpperCase(), CANVAS_WIDTH - 18, 20);

  // Row 2: Objective & Quick Shortcuts
  context.font = "500 11.5px 'Segoe UI', system-ui, sans-serif";
  context.textAlign = "left";
  context.fillStyle = "rgba(196, 238, 255, 0.88)";
  context.fillText(getLevelObjectiveText(levelConfig), 18, 46);

  context.textAlign = "right";
  context.fillStyle = "rgba(160, 212, 242, 0.72)";
  context.fillText("P: Pause • R: Restart • V: Sound", CANVAS_WIDTH - 18, 46);
  context.restore();

  if (gameState.isPaused) {
    context.save();
    context.fillStyle = "rgba(2, 8, 20, 0.72)";
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    context.restore();

    drawCanvasCard(context, {
      kicker: `LEVEL ${String(levelConfig.id).padStart(2, "0")} • ${levelConfig.name.toUpperCase()}`,
      title: "PAUSED",
      subtitle: "Expedition suspended. Resume, restart, or return to menu.",
      accentColor: "#24e6ff",
    });
  }

  drawCanvasButtons(context, getActiveCanvasButtons());
}

/**
 * Draws the animated bioluminescent LEVEL-COMPLETE screen.
 */
function renderLevelCompleteScreen(context, timeSeconds) {
  drawOceanBackdrop(context);
  drawAmbientMotes(context, timeSeconds);

  const animT = Math.min(1, gameState.screenAnimTime / 0.55);
  const scale = 0.94 + 0.06 * (1 - (1 - animT) ** 3);
  const levelConfig = getCurrentLevelConfig();
  const isFinale = gameState.selectedLevelId === TOTAL_LEVELS;

  // Expanding bioluminescent completion ripples
  for (let i = 0; i < 3; i += 1) {
    const phase = (timeSeconds * 0.45 + i * 0.33) % 1;
    const radius = 60 + phase * 260;
    context.save();
    context.beginPath();
    context.arc(CANVAS_WIDTH * 0.5, 235, radius, 0, Math.PI * 2);
    context.strokeStyle = `rgba(36, 230, 255, ${(1 - phase) * 0.22})`;
    context.lineWidth = 1.5;
    context.stroke();
    context.restore();
  }

  // Card container with entrance scale
  const cardWidth = 640;
  const cardHeight = 356;
  const cardX = (CANVAS_WIDTH - cardWidth) * 0.5;
  const cardY = 122;

  context.save();
  context.translate(CANVAS_WIDTH * 0.5, cardY + cardHeight * 0.5);
  context.scale(scale, scale);
  context.translate(-CANVAS_WIDTH * 0.5, -(cardY + cardHeight * 0.5));

  traceRoundedRect(context, cardX, cardY, cardWidth, cardHeight, 18);
  const grad = context.createLinearGradient(cardX, cardY, cardX, cardY + cardHeight);
  grad.addColorStop(0, "rgba(8, 38, 72, 0.86)");
  grad.addColorStop(1, "rgba(3, 15, 34, 0.94)");
  context.fillStyle = grad;
  context.shadowColor = "rgba(36, 230, 255, 0.38)";
  context.shadowBlur = 32;
  context.fill();

  context.lineWidth = 1.5;
  context.strokeStyle = "rgba(110, 242, 255, 0.45)";
  context.stroke();
  context.shadowBlur = 0;

  // Rotating harmonic emblem + checkmark
  const emblemX = CANVAS_WIDTH * 0.5;
  const emblemY = cardY + 62;
  context.save();
  context.translate(emblemX, emblemY);
  context.rotate(timeSeconds * 0.65);
  context.strokeStyle = "#6df2ff";
  context.lineWidth = 2;
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 14;
  for (let i = 0; i < 4; i += 1) {
    const start = i * (Math.PI / 2) + 0.2;
    context.beginPath();
    context.arc(0, 0, 26, start, start + Math.PI / 2 - 0.4);
    context.stroke();
  }
  context.restore();

  context.save();
  context.strokeStyle = "#9effeb";
  context.lineWidth = 3;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.shadowColor = "#9effeb";
  context.shadowBlur = 12;
  context.beginPath();
  context.moveTo(emblemX - 10, emblemY + 1);
  context.lineTo(emblemX - 3, emblemY + 8);
  context.lineTo(emblemX + 11, emblemY - 7);
  context.stroke();
  context.restore();

  context.textAlign = "center";
  context.fillStyle = "#24e6ff";
  context.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    isFinale
      ? "ALL 8 SECTORS MASTERED • ATOLL HEART"
      : `SECTOR ${String(levelConfig.id).padStart(2, "0")} CLEARED • ${levelConfig.name.toUpperCase()}`,
    CANVAS_WIDTH * 0.5,
    cardY + 116
  );

  context.fillStyle = "#d9f6ff";
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 18;
  context.font = "700 32px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    isFinale ? "EXPEDITION COMPLETE" : "LEVEL COMPLETE",
    CANVAS_WIDTH * 0.5,
    cardY + 158
  );

  context.shadowBlur = 0;
  context.fillStyle = "rgba(201, 236, 255, 0.88)";
  context.font = "400 15px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    isFinale
      ? "All 8 reef sectors harmonized and the Atoll Heart shines!"
      : `All ${levelConfig.mechanism.bridgeCount} bridge stress lines harmonized. Level ${String(levelConfig.id + 1).padStart(2, "0")} unlocked!`,
    CANVAS_WIDTH * 0.5,
    cardY + 198
  );

  context.fillStyle = "rgba(158, 255, 235, 0.82)";
  context.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    `BRIDGES: ${levelConfig.mechanism.bridgeCount} / ${levelConfig.mechanism.bridgeCount} • DIFFICULTY: ${levelConfig.difficulty.toUpperCase()}`,
    CANVAS_WIDTH * 0.5,
    cardY + 232
  );
  context.restore();

  drawCanvasButtons(context, getActiveCanvasButtons());
}

/**
 * Renders the animated GAME OVER / failure screen.
 */
function renderGameScreen(context, timeSeconds, dt = 0.016) {
  drawOceanBackdrop(context);
  drawAmbientMotes(context, timeSeconds);

  const animT = Math.min(1, gameState.screenAnimTime / 0.5);
  const scale = 0.94 + 0.06 * (1 - (1 - animT) ** 3);
  const levelConfig = getCurrentLevelConfig();
  const pulse = 0.6 + 0.4 * Math.sin(timeSeconds * 4.2);

  // Subtle pulsing warning vignette
  const vignette = context.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.5,
    180,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.5,
    560
  );
  vignette.addColorStop(0, "rgba(255, 94, 108, 0)");
  vignette.addColorStop(1, `rgba(255, 72, 92, ${0.14 * pulse})`);
  context.fillStyle = vignette;
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const cardWidth = 600;
  const cardHeight = 356;
  const cardX = (CANVAS_WIDTH - cardWidth) * 0.5;
  const cardY = 122;

  context.save();
  context.translate(CANVAS_WIDTH * 0.5, cardY + cardHeight * 0.5);
  context.scale(scale, scale);
  context.translate(-CANVAS_WIDTH * 0.5, -(cardY + cardHeight * 0.5));

  traceRoundedRect(context, cardX, cardY, cardWidth, cardHeight, 18);
  const grad = context.createLinearGradient(cardX, cardY, cardX, cardY + cardHeight);
  grad.addColorStop(0, "rgba(28, 18, 42, 0.88)");
  grad.addColorStop(1, "rgba(6, 12, 28, 0.95)");
  context.fillStyle = grad;
  context.shadowColor = `rgba(255, 94, 108, ${0.32 * pulse})`;
  context.shadowBlur = 28;
  context.fill();

  context.lineWidth = 1.5;
  context.strokeStyle = `rgba(255, 118, 130, ${0.35 + 0.2 * pulse})`;
  context.stroke();
  context.shadowBlur = 0;

  // Pulsing warning emblem with X
  const emblemX = CANVAS_WIDTH * 0.5;
  const emblemY = cardY + 62;
  context.save();
  context.beginPath();
  context.arc(emblemX, emblemY, 26, 0, Math.PI * 2);
  context.strokeStyle = `rgba(255, 110, 124, ${0.55 + 0.35 * pulse})`;
  context.lineWidth = 2;
  context.setLineDash([6, 5]);
  context.stroke();
  context.setLineDash([]);

  context.strokeStyle = "#ff8590";
  context.lineWidth = 3;
  context.lineCap = "round";
  context.shadowColor = "#ff5e6c";
  context.shadowBlur = 12;
  context.beginPath();
  context.moveTo(emblemX - 9, emblemY - 9);
  context.lineTo(emblemX + 9, emblemY + 9);
  context.moveTo(emblemX + 9, emblemY - 9);
  context.lineTo(emblemX - 9, emblemY + 9);
  context.stroke();
  context.restore();

  context.textAlign = "center";
  context.fillStyle = "#ff8a95";
  context.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    `SECTOR ${String(levelConfig.id).padStart(2, "0")} • ${levelConfig.name.toUpperCase()}`,
    CANVAS_WIDTH * 0.5,
    cardY + 116
  );

  context.fillStyle = "#ffe6e8";
  context.shadowColor = "#ff5e6c";
  context.shadowBlur = 16;
  context.font = "700 32px 'Segoe UI', system-ui, sans-serif";
  context.fillText("GAME OVER", CANVAS_WIDTH * 0.5, cardY + 158);

  context.shadowBlur = 0;
  context.fillStyle = "rgba(255, 224, 228, 0.88)";
  context.font = "400 15px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    gameState.failureReason ||
      "The expedition ended before all bridge stress lines aligned.",
    CANVAS_WIDTH * 0.5,
    cardY + 202
  );

  context.fillStyle = "rgba(184, 214, 240, 0.72)";
  context.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  context.fillText(
    `BRIDGES COMPLETED: ${level1Progress.completedCount} / ${levelConfig.mechanism.bridgeCount}`,
    CANVAS_WIDTH * 0.5,
    cardY + 234
  );
  context.restore();

  drawCanvasButtons(context, getActiveCanvasButtons());
  drawCollisionVfx(context, dt);
}

/**
 * Updates polariscope filter target angles from keyboard input and smoothly eases rotation.
 */
function updateLevel1Filters(dt, timeSeconds) {
  if (gameState.current !== GAME_STATES.PLAYING || gameState.isPaused) {
    return;
  }

  updateActiveTideBarriers(timeSeconds);

  let direction = 0;
  if (
    level1Input.keysDown.has("a") ||
    level1Input.keysDown.has("arrowleft") ||
    level1Input.keysDown.has("q")
  ) {
    direction -= 1;
  }
  if (
    level1Input.keysDown.has("d") ||
    level1Input.keysDown.has("arrowright") ||
    level1Input.keysDown.has("e")
  ) {
    direction += 1;
  }

  if (
    direction !== 0 &&
    !isNodeBlockedByBarrier(level1Input.selectedFilterIndex)
  ) {
    const activeFilter = level1Filters[level1Input.selectedFilterIndex];
    activeFilter.targetAngle += direction * LEVEL1_FILTER_ROTATION_SPEED * dt;
  }

  const smoothing = 1 - Math.exp(-16 * dt);
  for (const filter of level1Filters) {
    filter.angle += (filter.targetAngle - filter.angle) * smoothing;
  }

  updateTiltingBeamAndCrystals(dt, timeSeconds);
  updateBridgeShifts(dt);
  updateVfx(dt, timeSeconds);
  if (checkLevelCollisions()) {
    return;
  }
  updateLevel1Progress(dt);
}

function getCrystalWorldBounds() {
  const localX = level1Crystals.offset;
  const localY = -(LEVEL1_BEAM.thickness * 0.5 + 14);
  const cos = Math.cos(level1Beam.angle);
  const sin = Math.sin(level1Beam.angle);
  return {
    x: LEVEL1_BEAM.pivotX + localX * cos - localY * sin,
    y: LEVEL1_BEAM.pivotY + localX * sin + localY * cos,
    radius: 14,
  };
}

function circleIntersectsRect(cx, cy, radius, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

function triggerLevelFailure(reason) {
  const crystal = getCrystalWorldBounds();
  vfxState.collisionShockwave = { x: crystal.x, y: crystal.y, progress: 0 };
  vfxState.collisionParticles = Array.from({ length: 24 }, (_, i) => {
    const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.25;
    const speed = 70 + Math.random() * 140;
    return {
      x: crystal.x,
      y: crystal.y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 40,
      size: 2.5 + Math.random() * 2.5,
      life: 1,
    };
  });
  playCollisionSfx();
  gameState.failureReason = reason;
  transitionToState(GAME_STATES.GAME, { force: true });
}

/**
 * Checks collisions between the crystal payload, beam boundaries, and tide barriers
 * consistently across all 8 levels.
 */
function checkLevelCollisions() {
  const fallThreshold = LEVEL1_BEAM.halfLength - 8;
  if (Math.abs(level1Crystals.offset) > fallThreshold) {
    triggerLevelFailure("The fragile crystal payload slipped off the tilting beam.");
    return true;
  }

  const crystal = getCrystalWorldBounds();
  for (const barrier of activeTideBarriers) {
    if (circleIntersectsRect(crystal.x, crystal.y, crystal.radius, barrier)) {
      triggerLevelFailure("The crystal payload struck a calcifying tide barrier.");
      return true;
    }
  }

  return false;
}

/**
 * Periodically shifts moving bridge positions and updates required polariscope targets.
 */
function updateBridgeShifts(dt) {
  const { mechanism } = getCurrentLevelConfig();
  if (!mechanism.movingBridges || !mechanism.shiftTargetSetsDeg) {
    return;
  }

  bridgeShiftState.timer += dt;
  if (bridgeShiftState.timer >= mechanism.shiftInterval) {
    bridgeShiftState.timer = 0;
    bridgeShiftState.phase =
      (bridgeShiftState.phase + 1) % mechanism.shiftTargetSetsDeg.length;

    const nextTargets = mechanism.shiftTargetSetsDeg[bridgeShiftState.phase];
    nextTargets.forEach((deg, index) => {
      if (level1Filters[index]) {
        level1Filters[index].requiredDeg = deg;
        level1Filters[index].requiredAngle = (deg * Math.PI) / 180;
      }
    });
  }

  const targetLayouts = [
    [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ],
    [
      { x: -10, y: -16 },
      { x: 0, y: 14 },
      { x: 10, y: -16 },
    ],
    [
      { x: 10, y: 16 },
      { x: 0, y: -14 },
      { x: -10, y: 16 },
    ],
  ];

  const desired = targetLayouts[bridgeShiftState.phase % targetLayouts.length];
  const ease = 1 - Math.exp(-5.5 * dt);
  bridgeShiftState.offsets.forEach((off, i) => {
    const target = desired[i] || { x: 0, y: 0 };
    off.x += (target.x - off.x) * ease;
    off.y += (target.y - off.y) * ease;
  });
}

/**
 * Updates the tilting beam and fragile crystal payload physics.
 * Remains completely stable initially until the beam is tilted or current swells act.
 */
function updateTiltingBeamAndCrystals(dt, timeSeconds) {
  const { mechanism } = getCurrentLevelConfig();

  let tiltInput = 0;
  if (level1Input.keysDown.has("w") || level1Input.keysDown.has("arrowup")) {
    tiltInput -= 1;
  }
  if (level1Input.keysDown.has("s") || level1Input.keysDown.has("arrowdown")) {
    tiltInput += 1;
  }

  const tiltSpeed = mechanism.beamTiltSpeed || 0.9;
  if (tiltInput !== 0) {
    level1Beam.targetAngle = Math.max(
      -mechanism.beamTiltMax,
      Math.min(mechanism.beamTiltMax, level1Beam.targetAngle + tiltInput * tiltSpeed * dt)
    );
  } else if (mechanism.currentTorque > 0 && !level1Input.draggingBeam) {
    const swell = Math.sin(timeSeconds * 1.35) * mechanism.currentTorque;
    level1Beam.targetAngle = Math.max(
      -mechanism.beamTiltMax,
      Math.min(mechanism.beamTiltMax, level1Beam.targetAngle + swell * dt)
    );
  }

  // Smooth spring-damped rotational response on the beam
  const springForce = (level1Beam.targetAngle - level1Beam.angle) * 28;
  level1Beam.angularVelocity =
    (level1Beam.angularVelocity + springForce * dt) * Math.exp(-7.5 * dt);
  level1Beam.angle += level1Beam.angularVelocity * dt;

  // Crystal payload slides naturally along the beam slope under underwater gravity/drag
  const slideGravity = mechanism.crystalSlideGravity || 420;
  const crystalDrag = mechanism.crystalDrag || 2.8;
  const slopeAccel = slideGravity * Math.sin(level1Beam.angle);
  level1Crystals.velocity =
    (level1Crystals.velocity + slopeAccel * dt) * Math.exp(-crystalDrag * dt);
  level1Crystals.offset += level1Crystals.velocity * dt;

  // Subtle rocking lean in response to beam tilt and sliding inertia
  const targetLean =
    level1Beam.angle * 0.45 + level1Crystals.velocity * 0.0014;
  level1Crystals.lean +=
    (targetLean - level1Crystals.lean) * (1 - Math.exp(-12 * dt));
}

/**
 * Tracks highlighted bridge stress lines and triggers LEVEL-COMPLETE when all are highlighted.
 */
function updateLevel1Progress(dt) {
  const { mechanism } = getCurrentLevelConfig();
  const requiredBridges = mechanism.bridgeCount;
  const { bothAligned, nodeAligned } = getLevel1AlignmentState();

  const maxOffset = LEVEL1_BEAM.halfLength - LEVEL1_BEAM.crystalMargin;
  const stabilityLimit = mechanism.stabilityThreshold || 0.72;
  const crystalStable =
    !mechanism.requireCrystalCentered ||
    Math.abs(level1Crystals.offset) / maxOffset <= stabilityLimit;

  const bridges = getActiveLevelBridges(requiredBridges);
  if (mechanism.bridgeRequiredNodes) {
    for (let i = 0; i < requiredBridges; i += 1) {
      if (level1Progress.bridgeCompleted[i]) continue;
      const reqIndices = mechanism.bridgeRequiredNodes[i] || [];
      const reqAligned = reqIndices.every((idx) => nodeAligned[idx]);
      if (reqAligned && crystalStable && !isBridgeBlockedByBarrier(bridges[i])) {
        level1Progress.bridgeCharge[i] = Math.min(
          1,
          level1Progress.bridgeCharge[i] + mechanism.chargeRate * dt
        );
        if (level1Progress.bridgeCharge[i] >= 1) {
          level1Progress.bridgeCompleted[i] = true;
          playBridgeCompleteSfx();
        }
      } else {
        level1Progress.bridgeCharge[i] = Math.max(
          0,
          level1Progress.bridgeCharge[i] - 2.0 * dt
        );
      }
    }
  } else if (bothAligned && crystalStable) {
    const nextIndex = level1Progress.bridgeCompleted.findIndex((done) => !done);
    if (nextIndex !== -1 && !isBridgeBlockedByBarrier(bridges[nextIndex])) {
      level1Progress.bridgeCharge[nextIndex] = Math.min(
        1,
        level1Progress.bridgeCharge[nextIndex] + mechanism.chargeRate * dt
      );
      if (level1Progress.bridgeCharge[nextIndex] >= 1) {
        level1Progress.bridgeCompleted[nextIndex] = true;
        playBridgeCompleteSfx();
      }
    }
  } else {
    for (let i = 0; i < requiredBridges; i += 1) {
      if (!level1Progress.bridgeCompleted[i]) {
        level1Progress.bridgeCharge[i] = Math.max(
          0,
          level1Progress.bridgeCharge[i] - 2.0 * dt
        );
      }
    }
  }

  level1Progress.completedCount =
    level1Progress.bridgeCompleted.filter(Boolean).length;
  const chargeSum = level1Progress.bridgeCharge.reduce((sum, val) => sum + val, 0);
  level1Progress.totalProgress = chargeSum / requiredBridges;

  if (level1Progress.completedCount === requiredBridges) {
    level1Progress.completionDelayTimer += dt;
    if (level1Progress.completionDelayTimer >= 0.35) {
      transitionToState(GAME_STATES.LEVEL_COMPLETE);
    }
  }
}

/**
 * Main render loop dispatching to the active game state renderer.
 */
function render(timestamp = 0) {
  const timeSeconds = timestamp * 0.001;
  const dt = level1Input.lastTimestamp
    ? Math.min(0.05, (timestamp - level1Input.lastTimestamp) * 0.001)
    : 0.016;
  level1Input.lastTimestamp = timestamp;
  gameState.screenAnimTime += dt;

  updateLevel1Filters(dt, timeSeconds);

  switch (gameState.current) {
    case GAME_STATES.PLAYING:
      renderPlayingScreen(ctx, timeSeconds);
      break;
    case GAME_STATES.LEVEL_COMPLETE:
      renderLevelCompleteScreen(ctx, timeSeconds);
      break;
    case GAME_STATES.GAME:
      renderGameScreen(ctx, timeSeconds, dt);
      break;
    case GAME_STATES.MENU:
    default:
      renderMenuScreen(ctx, timeSeconds);
      break;
  }

  // Smooth fade-in overlay on state transitions
  if (gameState.transitionAlpha > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(2, 8, 20, ${gameState.transitionAlpha * 0.65})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
    gameState.transitionAlpha = Math.max(0, gameState.transitionAlpha - 0.06);
  }

  requestAnimationFrame(render);
}

/**
 * Maps mouse event coordinates to the 1000x600 logical canvas space.
 */
function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function findButtonAtPoint(point) {
  const buttons = getActiveCanvasButtons();
  return buttons.find(
    (btn) =>
      point.x >= btn.x &&
      point.x <= btn.x + btn.width &&
      point.y >= btn.y &&
      point.y <= btn.y + btn.height
  );
}

function findPolariscopeAtPoint(point) {
  if (gameState.current !== GAME_STATES.PLAYING) {
    return -1;
  }
  return getActivePolariscopes().findIndex((node) => {
    const dx = point.x - node.x;
    const dy = point.y - node.y;
    return Math.hypot(dx, dy) <= LEVEL1_FILTER_HIT_RADIUS;
  });
}

function normalizeAngleDelta(delta) {
  let wrapped = delta;
  while (wrapped > Math.PI) wrapped -= Math.PI * 2;
  while (wrapped < -Math.PI) wrapped += Math.PI * 2;
  return wrapped;
}

function isPointOnTiltingBeam(point) {
  if (gameState.current !== GAME_STATES.PLAYING) {
    return false;
  }
  const dx = point.x - LEVEL1_BEAM.pivotX;
  const dy = point.y - LEVEL1_BEAM.pivotY;
  const cos = Math.cos(-level1Beam.angle);
  const sin = Math.sin(-level1Beam.angle);
  const localX = dx * cos - dy * sin;
  const localY = dx * sin + dy * cos;
  return (
    Math.abs(localX) <= LEVEL1_BEAM.halfLength + 16 &&
    Math.abs(localY) <= 32
  );
}

function setBeamTargetFromPoint(point) {
  const { mechanism } = getCurrentLevelConfig();
  const dx = point.x - LEVEL1_BEAM.pivotX;
  const dy = point.y - LEVEL1_BEAM.pivotY;
  const sideSign = dx >= 0 ? 1 : -1;
  const rawAngle = Math.atan2(dy, Math.max(30, Math.abs(dx))) * sideSign;
  level1Beam.targetAngle = Math.max(
    -mechanism.beamTiltMax,
    Math.min(mechanism.beamTiltMax, rawAngle)
  );
}

/**
 * Initializes Main Menu UI, canvas interactions, and keyboard state shortcuts.
 */
function initGameUI() {
  const btnPlay = document.getElementById("btnPlay");
  const btnLevels = document.getElementById("btnLevels");
  const btnHowToPlay = document.getElementById("btnHowToPlay");
  const btnStartLevel1 = document.getElementById("btnStartLevel1");
  const btnSkipTutorial = document.getElementById("btnSkipTutorial");
  const btnMusicToggle = document.getElementById("btnMusicToggle");
  const backButtons = document.querySelectorAll("[data-back]");

  renderLevelGrid();

  btnPlay.addEventListener("click", () => {
    launchLevelWithTutorialCheck(gameState.selectedLevelId);
  });

  btnLevels.addEventListener("click", () => {
    menuStatus.textContent = "";
    showMenuSubPanel(levelsPanel);
  });

  btnHowToPlay.addEventListener("click", () => {
    menuStatus.textContent = "";
    openHowToPlay(false);
  });

  if (btnStartLevel1) {
    btnStartLevel1.addEventListener("click", () => {
      gameState.tutorialCompleted = true;
      transitionToState(GAME_STATES.PLAYING, { levelId: 1 });
    });
  }

  if (btnSkipTutorial) {
    btnSkipTutorial.addEventListener("click", () => {
      gameState.tutorialCompleted = true;
      transitionToState(GAME_STATES.PLAYING, { levelId: 1 });
    });
  }

  if (btnMusicToggle) {
    btnMusicToggle.addEventListener("click", () => {
      toggleAmbientMusic(btnMusicToggle);
    });
  }

  backButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showMenuSubPanel(mainPanel);
    });
  });

  canvas.addEventListener("mousedown", (event) => {
    if (gameState.current !== GAME_STATES.PLAYING || gameState.isPaused) {
      return;
    }
    const point = getCanvasPoint(event);
    const filterIndex = findPolariscopeAtPoint(point);
    if (filterIndex !== -1) {
      level1Input.selectedFilterIndex = filterIndex;
      if (isNodeBlockedByBarrier(filterIndex)) {
        canvas.style.cursor = "not-allowed";
        return;
      }
      const node = getActivePolariscopes()[filterIndex];
      level1Input.draggingFilterIndex = filterIndex;
      level1Input.dragLastPointerAngle = Math.atan2(
        point.y - node.y,
        point.x - node.x
      );
      canvas.style.cursor = "grabbing";
    } else if (isPointOnTiltingBeam(point)) {
      level1Input.draggingBeam = true;
      setBeamTargetFromPoint(point);
      canvas.style.cursor = "grabbing";
    }
  });

  canvas.addEventListener("mousemove", (event) => {
    if (gameState.current === GAME_STATES.MENU) return;
    const point = getCanvasPoint(event);

    if (level1Input.draggingFilterIndex !== null) {
      const idx = level1Input.draggingFilterIndex;
      if (isNodeBlockedByBarrier(idx)) {
        level1Input.draggingFilterIndex = null;
        canvas.style.cursor = "not-allowed";
        return;
      }
      const node = getActivePolariscopes()[idx];
      const pointerAngle = Math.atan2(point.y - node.y, point.x - node.x);
      const delta = normalizeAngleDelta(
        pointerAngle - level1Input.dragLastPointerAngle
      );
      level1Filters[idx].targetAngle += delta;
      level1Input.dragLastPointerAngle = pointerAngle;
      canvas.style.cursor = "grabbing";
      return;
    }

    if (level1Input.draggingBeam) {
      setBeamTargetFromPoint(point);
      canvas.style.cursor = "grabbing";
      return;
    }

    const filterIndex = gameState.isPaused ? -1 : findPolariscopeAtPoint(point);
    level1Input.hoveredFilterIndex = filterIndex !== -1 ? filterIndex : null;
    level1Input.hoveredBeam =
      !gameState.isPaused && filterIndex === -1 && isPointOnTiltingBeam(point);

    const hit = findButtonAtPoint(point);
    gameState.hoveredButtonId = hit ? hit.id : null;

    if (filterIndex !== -1) {
      canvas.style.cursor = isNodeBlockedByBarrier(filterIndex)
        ? "not-allowed"
        : "grab";
    } else if (level1Input.hoveredBeam) {
      canvas.style.cursor = "grab";
    } else if (hit) {
      canvas.style.cursor = "pointer";
    } else {
      canvas.style.cursor = "default";
    }
  });

  window.addEventListener("mouseup", () => {
    if (level1Input.draggingFilterIndex !== null || level1Input.draggingBeam) {
      level1Input.draggingFilterIndex = null;
      level1Input.draggingBeam = false;
      canvas.style.cursor =
        level1Input.hoveredFilterIndex !== null || level1Input.hoveredBeam
          ? "grab"
          : "default";
    }
  });

  canvas.addEventListener("mouseleave", () => {
    gameState.hoveredButtonId = null;
    level1Input.hoveredFilterIndex = null;
    level1Input.hoveredBeam = false;
    if (level1Input.draggingFilterIndex === null && !level1Input.draggingBeam) {
      canvas.style.cursor = "default";
    }
  });

  canvas.addEventListener(
    "wheel",
    (event) => {
      if (gameState.current !== GAME_STATES.PLAYING || gameState.isPaused) {
        return;
      }
      event.preventDefault();
      const point = getCanvasPoint(event);
      if (isPointOnTiltingBeam(point)) {
        const tiltStep = Math.sign(event.deltaY) * 0.045;
        level1Beam.targetAngle = Math.max(
          -LEVEL1_BEAM.maxTilt,
          Math.min(LEVEL1_BEAM.maxTilt, level1Beam.targetAngle + tiltStep)
        );
        return;
      }

      const hoveredIndex = findPolariscopeAtPoint(point);
      const targetIndex =
        hoveredIndex !== -1 ? hoveredIndex : level1Input.selectedFilterIndex;

      if (hoveredIndex !== -1) {
        level1Input.selectedFilterIndex = hoveredIndex;
      }

      if (isNodeBlockedByBarrier(targetIndex)) {
        return;
      }

      const step = Math.sign(event.deltaY) * 0.18;
      level1Filters[targetIndex].targetAngle += step;
    },
    { passive: false }
  );

  canvas.addEventListener("click", (event) => {
    if (gameState.current === GAME_STATES.MENU) return;
    const hit = findButtonAtPoint(getCanvasPoint(event));
    if (hit) {
      hit.onClick();
    }
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (gameState.current === GAME_STATES.MENU) {
      if (event.key === "Escape" && mainPanel.hidden) {
        showMenuSubPanel(mainPanel);
      }
      return;
    }

    if (event.key === "Escape" || key === "m") {
      transitionToState(GAME_STATES.MENU);
      return;
    }

    if (key === "v") {
      toggleAmbientMusic();
      return;
    }

    if (gameState.current === GAME_STATES.PLAYING) {
      if (key === "p") {
        togglePause();
        return;
      }
      if (key === "r") {
        restartCurrentLevel();
        return;
      }
      if (gameState.isPaused) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          togglePause();
        }
        return;
      }
      if (/^[1-6]$/.test(key)) {
        const idx = Number(key) - 1;
        if (idx < getActivePolariscopes().length) {
          level1Input.selectedFilterIndex = idx;
        }
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const count = getActivePolariscopes().length;
        level1Input.selectedFilterIndex =
          (level1Input.selectedFilterIndex + 1) % count;
        return;
      }
      if (
        key === "a" ||
        key === "d" ||
        key === "q" ||
        key === "e" ||
        key === "w" ||
        key === "s" ||
        key === "arrowleft" ||
        key === "arrowright" ||
        key === "arrowup" ||
        key === "arrowdown"
      ) {
        event.preventDefault();
        level1Input.keysDown.add(key);
        return;
      }

      if (key === "c") transitionToState(GAME_STATES.LEVEL_COMPLETE);
      if (key === "g") transitionToState(GAME_STATES.GAME);
    } else if (
      gameState.current === GAME_STATES.LEVEL_COMPLETE ||
      gameState.current === GAME_STATES.GAME
    ) {
      const nextLevelId = gameState.selectedLevelId + 1;
      if (
        key === "n" &&
        gameState.current === GAME_STATES.LEVEL_COMPLETE &&
        nextLevelId <= TOTAL_LEVELS &&
        isLevelUnlocked(nextLevelId)
      ) {
        transitionToState(GAME_STATES.PLAYING, { levelId: nextLevelId });
        return;
      }
      if (key === "r" || event.key === "Enter") {
        transitionToState(GAME_STATES.PLAYING);
      }
    }
  });

  document.addEventListener("keyup", (event) => {
    level1Input.keysDown.delete(event.key.toLowerCase());
  });

  window.addEventListener("blur", () => {
    level1Input.keysDown.clear();
    level1Input.draggingFilterIndex = null;
    level1Input.draggingBeam = false;
  });
}

// Initialize UI and start render loop in MENU state
transitionToState(GAME_STATES.MENU, { force: true });
initGameUI();
requestAnimationFrame(render);
