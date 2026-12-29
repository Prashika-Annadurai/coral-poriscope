/**
 * ATOLL CURRENT — Main Entry Point
 * Basic canvas initialization and ambient bioluminescent reef backdrop.
 * Gameplay mechanics are intentionally not implemented yet.
 */

const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 600;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Ensure logical canvas dimensions match 1000x600
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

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
 * Main render loop for the ambient canvas backdrop.
 */
function render(timestamp = 0) {
  const timeSeconds = timestamp * 0.001;

  drawOceanBackdrop(ctx);
  drawAmbientMotes(ctx, timeSeconds);

  requestAnimationFrame(render);
}

/**
 * Initializes Main Menu UI navigation (no gameplay mechanics yet).
 */
function initMainMenu() {
  const mainPanel = document.querySelector(".menu-panel");
  const levelsPanel = document.getElementById("levelsPanel");
  const howToPlayPanel = document.getElementById("howToPlayPanel");
  const menuStatus = document.getElementById("menuStatus");

  const btnPlay = document.getElementById("btnPlay");
  const btnLevels = document.getElementById("btnLevels");
  const btnHowToPlay = document.getElementById("btnHowToPlay");
  const backButtons = document.querySelectorAll("[data-back]");
  const levelCards = document.querySelectorAll(".level-card");

  function showPanel(panelToShow) {
    mainPanel.hidden = panelToShow !== mainPanel;
    levelsPanel.hidden = panelToShow !== levelsPanel;
    howToPlayPanel.hidden = panelToShow !== howToPlayPanel;
  }

  btnPlay.addEventListener("click", () => {
    menuStatus.textContent = "Expedition ready — gameplay coming soon.";
  });

  btnLevels.addEventListener("click", () => {
    menuStatus.textContent = "";
    showPanel(levelsPanel);
  });

  btnHowToPlay.addEventListener("click", () => {
    menuStatus.textContent = "";
    showPanel(howToPlayPanel);
  });

  backButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showPanel(mainPanel);
    });
  });

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const levelName = card.dataset.level;
      showPanel(mainPanel);
      menuStatus.textContent = `Selected: ${levelName} (gameplay coming soon)`;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainPanel.hidden) {
      showPanel(mainPanel);
    }
  });
}

// Start ambient canvas rendering and initialize menu UI
requestAnimationFrame(render);
initMainMenu();
