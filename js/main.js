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

const LEVELS = Object.freeze({
  1: { id: 1, name: "Sunlit Lagoon" },
  2: { id: 2, name: "Abyssal Trench" },
});

const gameState = {
  current: GAME_STATES.MENU,
  selectedLevelId: 1,
  selectedLevel: LEVELS[1].name,
  completedLevels: new Set(),
  transitionAlpha: 0,
  hoveredButtonId: null,
};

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
    levelsHint.textContent = isLevelUnlocked(2)
      ? "All reef sectors unlocked."
      : "Complete Level 01 to unlock Level 02.";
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

/**
 * Centralized state transition handler between MENU, PLAYING, LEVEL-COMPLETE, and GAME.
 */
function transitionToState(nextState, options = {}) {
  const validStates = Object.values(GAME_STATES);
  if (!validStates.includes(nextState)) {
    throw new Error(`Invalid game state: ${nextState}`);
  }

  if (options.levelId !== undefined) {
    const level = LEVELS[options.levelId];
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

  if (nextState === GAME_STATES.LEVEL_COMPLETE) {
    gameState.completedLevels.add(gameState.selectedLevelId);
    syncLevelCards();
  }

  gameState.current = nextState;
  gameState.transitionAlpha = 1;
  gameState.hoveredButtonId = null;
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
    const color = mote.isCyan
      ? `rgba(36, 230, 255, ${pulse * 0.65})`
      : `rgba(74, 158, 255, ${pulse * 0.6})`;

    context.save();
    context.beginPath();
    context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
    context.fillStyle = color;
    context.shadowColor = mote.isCyan ? "#24e6ff" : "#2979ff";
    context.shadowBlur = 10;
    context.fill();
    context.restore();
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

/**
 * Returns interactive canvas buttons for the active non-MENU state.
 */
function getActiveCanvasButtons() {
  switch (gameState.current) {
    case GAME_STATES.PLAYING:
      return [
        {
          id: "toLevelComplete",
          label: "Complete Level (C)",
          x: 205,
          y: 500,
          width: 190,
          height: 44,
          primary: true,
          onClick: () => transitionToState(GAME_STATES.LEVEL_COMPLETE),
        },
        {
          id: "toGame",
          label: "Game Screen (G)",
          x: 415,
          y: 500,
          width: 170,
          height: 44,
          primary: false,
          onClick: () => transitionToState(GAME_STATES.GAME),
        },
        {
          id: "toMenu",
          label: "Main Menu (Esc)",
          x: 605,
          y: 500,
          width: 190,
          height: 44,
          primary: false,
          onClick: () => transitionToState(GAME_STATES.MENU),
        },
      ];

    case GAME_STATES.LEVEL_COMPLETE: {
      const hasNextLevel =
        gameState.selectedLevelId === 1 && isLevelUnlocked(2);
      return [
        hasNextLevel
          ? {
              id: "nextLevel",
              label: "Next Level (N)",
              x: 295,
              y: 390,
              width: 195,
              height: 48,
              primary: true,
              onClick: () =>
                transitionToState(GAME_STATES.PLAYING, { levelId: 2 }),
            }
          : {
              id: "replayPlaying",
              label: "Play Again (R)",
              x: 295,
              y: 390,
              width: 195,
              height: 48,
              primary: true,
              onClick: () => transitionToState(GAME_STATES.PLAYING),
            },
        {
          id: "toMenu",
          label: "Main Menu (M)",
          x: 510,
          y: 390,
          width: 195,
          height: 48,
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
          y: 390,
          width: 195,
          height: 48,
          primary: true,
          onClick: () => transitionToState(GAME_STATES.PLAYING),
        },
        {
          id: "toMenu",
          label: "Main Menu (M)",
          x: 510,
          y: 390,
          width: 195,
          height: 48,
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
function drawTransparentBridge(context, bridge) {
  context.save();
  traceRoundedRect(context, bridge.x, bridge.y, bridge.width, bridge.height, 8);

  const glassGrad = context.createLinearGradient(
    bridge.x,
    bridge.y,
    bridge.x,
    bridge.y + bridge.height
  );
  glassGrad.addColorStop(0, "rgba(120, 244, 255, 0.22)");
  glassGrad.addColorStop(0.5, "rgba(36, 230, 255, 0.08)");
  glassGrad.addColorStop(1, "rgba(41, 121, 255, 0.18)");
  context.fillStyle = glassGrad;
  context.fill();

  context.strokeStyle = "rgba(110, 242, 255, 0.62)";
  context.lineWidth = 1.4;
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 12;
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
 * Draws glowing optical stress-line paths spanning across both transparent bridges.
 */
function drawStressLinePaths(context, timeSeconds) {
  const startX = LEVEL1_SCENE.polariscopes[0].x;
  const endX = LEVEL1_SCENE.polariscopes[1].x;
  const bridgeMidY = 369;

  // Dual harmonic stress-line filaments across the bridges
  const filaments = [
    { amp: 4.5, freq: 0.038, speed: 2.2, color: "rgba(36, 230, 255, 0.85)", width: 2.2 },
    { amp: 6.5, freq: 0.026, speed: -1.6, color: "rgba(74, 158, 255, 0.72)", width: 1.5 },
  ];

  for (const line of filaments) {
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
    context.shadowBlur = 14;
    context.stroke();
    context.restore();
  }

  // Traveling bioluminescent stress pulses along the bridge span
  for (let i = 0; i < 4; i += 1) {
    const t = (timeSeconds * 0.22 + i * 0.25) % 1;
    const px = startX + (endX - startX) * t;
    const py = bridgeMidY + Math.sin(px * 0.038 + timeSeconds * 2.2) * 4.5;

    context.save();
    context.beginPath();
    context.arc(px, py, 3.4, 0, Math.PI * 2);
    context.fillStyle = "#b8fbff";
    context.shadowColor = "#24e6ff";
    context.shadowBlur = 14;
    context.fill();
    context.restore();
  }
}

/**
 * Draws a polariscope optical node mounted on the reef.
 */
function drawPolariscopeNode(context, node, timeSeconds) {
  context.save();

  // Mounting pedestal into the reef platform
  context.strokeStyle = "rgba(36, 230, 255, 0.45)";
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
    node.radius * 1.9
  );
  aura.addColorStop(0, "rgba(36, 230, 255, 0.34)");
  aura.addColorStop(1, "rgba(36, 230, 255, 0)");
  context.fillStyle = aura;
  context.beginPath();
  context.arc(node.x, node.y, node.radius * 1.9, 0, Math.PI * 2);
  context.fill();

  // Rotating polarization ring
  const angle = timeSeconds * 0.7 + node.phase;
  context.translate(node.x, node.y);
  context.rotate(angle);
  context.strokeStyle = "#6df2ff";
  context.lineWidth = 2;
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 14;

  for (let i = 0; i < 4; i += 1) {
    const startAngle = i * (Math.PI / 2) + 0.2;
    const endAngle = startAngle + Math.PI / 2 - 0.4;
    context.beginPath();
    context.arc(0, 0, node.radius, startAngle, endAngle);
    context.stroke();
  }

  // Polarization crosshair
  context.strokeStyle = "rgba(180, 250, 255, 0.55)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(-node.radius + 5, 0);
  context.lineTo(node.radius - 5, 0);
  context.moveTo(0, -node.radius + 5);
  context.lineTo(0, node.radius - 5);
  context.stroke();
  context.restore();

  // Glowing inner crystal core + label
  context.save();
  context.beginPath();
  context.arc(node.x, node.y, 7.5, 0, Math.PI * 2);
  context.fillStyle = "#b8fbff";
  context.shadowColor = "#24e6ff";
  context.shadowBlur = 16;
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = "rgba(217, 246, 255, 0.85)";
  context.font = "600 11px 'Segoe UI', system-ui, sans-serif";
  context.textAlign = "center";
  context.fillText(node.label, node.x, node.y - node.radius - 12);
  context.restore();
}

/**
 * Renders the complete single-screen Level 1 reef environment.
 */
function drawLevel1ReefEnvironment(context, timeSeconds) {
  drawLevel1ReefPlatforms(context, timeSeconds);
  for (const bridge of LEVEL1_SCENE.bridges) {
    drawTransparentBridge(context, bridge);
  }
  drawStressLinePaths(context, timeSeconds);
  for (const node of LEVEL1_SCENE.polariscopes) {
    drawPolariscopeNode(context, node, timeSeconds);
  }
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

  if (gameState.selectedLevelId === 1) {
    drawLevel1ReefEnvironment(context, timeSeconds);
  } else {
    drawCanvasCard(context, {
      kicker: `ACTIVE SECTOR • ${gameState.selectedLevel.toUpperCase()}`,
      title: "PLAYING",
      subtitle: "Abyssal Trench environment ready for future expansion.",
      accentColor: "#24e6ff",
    });
  }

  // Top HUD bar
  context.save();
  context.fillStyle = "rgba(4, 18, 38, 0.72)";
  context.fillRect(0, 0, CANVAS_WIDTH, 52);
  context.strokeStyle = "rgba(36, 230, 255, 0.22)";
  context.beginPath();
  context.moveTo(0, 52);
  context.lineTo(CANVAS_WIDTH, 52);
  context.stroke();

  context.font = "600 13px 'Segoe UI', system-ui, sans-serif";
  context.fillStyle = "#24e6ff";
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.fillText(`SECTOR: ${gameState.selectedLevel.toUpperCase()}`, 26, 26);

  context.textAlign = "right";
  context.fillStyle = "rgba(217, 246, 255, 0.85)";
  context.fillText("STATE: PLAYING", CANVAS_WIDTH - 26, 26);
  context.restore();

  drawCanvasButtons(context, getActiveCanvasButtons());
}

/**
 * Renders the LEVEL-COMPLETE state canvas screen.
 */
function renderLevelCompleteScreen(context, timeSeconds) {
  drawOceanBackdrop(context);
  drawAmbientMotes(context, timeSeconds);

  drawCanvasCard(context, {
    kicker: `SECTOR CLEARED • ${gameState.selectedLevel.toUpperCase()}`,
    title: "LEVEL-COMPLETE",
    subtitle: "You navigated the bioluminescent reef current.",
    accentColor: "#24e6ff",
  });

  drawCanvasButtons(context, getActiveCanvasButtons());
}

/**
 * Renders the GAME state canvas screen.
 */
function renderGameScreen(context, timeSeconds) {
  drawOceanBackdrop(context);
  drawAmbientMotes(context, timeSeconds);

  drawCanvasCard(context, {
    kicker: `EXPEDITION STATUS • ${gameState.selectedLevel.toUpperCase()}`,
    title: "GAME",
    subtitle: "Current expedition concluded. Return or dive again.",
    accentColor: "#4a9eff",
  });

  drawCanvasButtons(context, getActiveCanvasButtons());
}

/**
 * Main render loop dispatching to the active game state renderer.
 */
function render(timestamp = 0) {
  const timeSeconds = timestamp * 0.001;

  switch (gameState.current) {
    case GAME_STATES.PLAYING:
      renderPlayingScreen(ctx, timeSeconds);
      break;
    case GAME_STATES.LEVEL_COMPLETE:
      renderLevelCompleteScreen(ctx, timeSeconds);
      break;
    case GAME_STATES.GAME:
      renderGameScreen(ctx, timeSeconds);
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

/**
 * Initializes Main Menu UI, canvas interactions, and keyboard state shortcuts.
 */
function initGameUI() {
  const btnPlay = document.getElementById("btnPlay");
  const btnLevels = document.getElementById("btnLevels");
  const btnHowToPlay = document.getElementById("btnHowToPlay");
  const backButtons = document.querySelectorAll("[data-back]");
  const levelCards = document.querySelectorAll(".level-card");

  btnPlay.addEventListener("click", () => {
    transitionToState(GAME_STATES.PLAYING);
  });

  btnLevels.addEventListener("click", () => {
    menuStatus.textContent = "";
    showMenuSubPanel(levelsPanel);
  });

  btnHowToPlay.addEventListener("click", () => {
    menuStatus.textContent = "";
    showMenuSubPanel(howToPlayPanel);
  });

  backButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showMenuSubPanel(mainPanel);
    });
  });

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const levelId = Number(card.dataset.levelId);
      if (!isLevelUnlocked(levelId)) {
        return;
      }
      transitionToState(GAME_STATES.PLAYING, { levelId });
    });
  });

  canvas.addEventListener("mousemove", (event) => {
    if (gameState.current === GAME_STATES.MENU) return;
    const hit = findButtonAtPoint(getCanvasPoint(event));
    gameState.hoveredButtonId = hit ? hit.id : null;
    canvas.style.cursor = hit ? "pointer" : "default";
  });

  canvas.addEventListener("mouseleave", () => {
    gameState.hoveredButtonId = null;
    canvas.style.cursor = "default";
  });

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

    if (gameState.current === GAME_STATES.PLAYING) {
      if (key === "c") transitionToState(GAME_STATES.LEVEL_COMPLETE);
      if (key === "g") transitionToState(GAME_STATES.GAME);
    } else if (
      gameState.current === GAME_STATES.LEVEL_COMPLETE ||
      gameState.current === GAME_STATES.GAME
    ) {
      if (
        key === "n" &&
        gameState.current === GAME_STATES.LEVEL_COMPLETE &&
        gameState.selectedLevelId === 1 &&
        isLevelUnlocked(2)
      ) {
        transitionToState(GAME_STATES.PLAYING, { levelId: 2 });
        return;
      }
      if (key === "r" || event.key === "Enter") {
        transitionToState(GAME_STATES.PLAYING);
      }
    }
  });
}

// Initialize UI and start render loop in MENU state
transitionToState(GAME_STATES.MENU, { force: true });
initGameUI();
requestAnimationFrame(render);
