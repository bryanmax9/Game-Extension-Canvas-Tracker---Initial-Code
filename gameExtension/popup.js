// Popup script for Canvas Game Extension
// This script runs when the popup window opens and handles the game and courses display

console.log("🚀 POPUP.JS LOADED");
console.log("🚀 typeof Phaser:", typeof Phaser);

// Use browser API for Firefox compatibility
const browserAPI = typeof browser !== "undefined" ? browser : chrome;

// Wait for the DOM to be fully loaded before running any code
document.addEventListener("DOMContentLoaded", function () {
  console.log("=== POPUP OPENED ===");
  console.log("Popup opened - initializing game and courses...");

  const gameContainer = document.getElementById("game-container");

  // Add visible feedback that script is running
  if (gameContainer) {
    gameContainer.innerHTML =
      '<div style="color: white; padding: 20px; text-align: center;"><div style="font-size: 18px; margin-bottom: 10px;">Loading Phaser...</div><div style="font-size: 12px; color: #999;">Check console for details</div></div>';
  }

  // Display Canvas courses
  displayCourses();

  // Load the full game with menu and assets
  loadFullGame();

  // Setup refresh button
  setupRefreshButton();
});

// Load the full game from gameInit.js
function loadFullGame() {
  console.log("Loading full game with menu and assets...");

  // First, load Phaser from the bundled game.js
  loadPhaserFirst();
}

function loadPhaserFirst() {
  console.log("📦 loadPhaserFirst called");
  console.log("📦 typeof Phaser:", typeof Phaser);

  if (typeof Phaser !== "undefined") {
    console.log("✅ Phaser already loaded");
    initGameFromFile();
    return;
  }

  console.log("⏳ Loading Phaser from bundled game.js...");
  const script = document.createElement("script");
  script.src = browserAPI.runtime.getURL("game.js");
  console.log("📝 Script src:", script.src);

  script.onload = function () {
    console.log("✅ Phaser bundled library loaded");
    console.log("✅ typeof Phaser after load:", typeof Phaser);
    initGameFromFile();
  };

  script.onerror = function (error) {
    console.error("❌ Failed to load Phaser bundle:", error);
    const container = document.getElementById("game-container");
    if (container) {
      container.innerHTML =
        '<div style="color: red; padding: 20px; font-size: 14px;">❌ Failed to load Phaser library.<br>Check console: Ctrl+Shift+K</div>';
    }
    alert("❌ Failed to load Phaser! Check Browser Console (Ctrl+Shift+K)");
  };

  console.log("📝 Appending script to document.body");
  document.body.appendChild(script);
}

function initGameFromFile() {
  console.log("Initializing Phaser...");

  const gameContainer = document.getElementById("game-container");
  gameContainer.innerHTML = ""; // Clear loading message

  const config = {
    type: Phaser.AUTO,
    width: 400,
    height: 400,
    parent: gameContainer,
    backgroundColor: "#2c3e50",
    scene: {
      // ========================================
      // START: LOAD YOUR IMAGES HERE
      // ========================================
      preload: function () {
        console.log("📦 Preloading assets...");

        // We are using PHASER (not Canvas API directly)
        // Phaser uses Canvas API internally, but we don't write canvas code
        // This is like: const image = new Image(); image.src = "./assets/map.png"
        this.load.image("game", browserAPI.runtime.getURL("assets/map.png"));

        // Load more images here like this:
        // this.load.image("player", browserAPI.runtime.getURL("assets/player.png"));
        // this.load.image("enemy", browserAPI.runtime.getURL("assets/enemy.png"));
      },
      // ========================================

      // ========================================
      // START: CREATE YOUR GAME SCENE HERE
      // ========================================
      create: function () {
        console.log("🎮 Creating game scene...");

        // DRAW THE IMAGE using PHASER
        // In pure Canvas API you would write: c.drawImage(image, 200, 200)
        // But we use Phaser instead: this.add.image(200, 200, "game")
        // Phaser calls c.drawImage() internally for us
        const gameImage = this.add.image(200, 200, "game");

        // You can draw multiple images like this:
        // this.add.image(100, 100, "player");
        // this.add.image(300, 100, "enemy");
        // etc.

        // TODO: Add your game objects here:
        // - Sprites
        // - Text
        // - Backgrounds
        // - Input listeners
        // - Etc.
      },
      // ========================================

      // ========================================
      // START: GAME LOOP (optional)
      // ========================================
      update: function () {
        // This runs 60 times per second
        // TODO: Add your game logic here:
        // - Movement
        // - Collisions
        // - AI
        // - Etc.
      },
      // ========================================
    },
  };

  window.gameInstance = new Phaser.Game(config);
  console.log("Phaser started!");
}

// Setup refresh button
function setupRefreshButton() {
  const refreshBtn = document.getElementById("refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async function () {
      console.log("Refresh button clicked");
      refreshBtn.textContent = "Refreshing...";
      refreshBtn.disabled = true;

      // Send message to content script to refresh
      const tabs = await browserAPI.tabs.query({
        url: "https://*.instructure.com/*",
      });

      if (tabs.length > 0) {
        // Send message to refresh Canvas data
        browserAPI.tabs.sendMessage(tabs[0].id, {
          action: "refreshCanvasData",
        });
      }

      // Wait a bit and reload courses
      setTimeout(() => {
        displayCourses();
        refreshBtn.textContent = "Refresh";
        refreshBtn.disabled = false;
      }, 2000);
    });
  }
}

// Toggle assignments dropdown
window.toggleAssignments = function (index) {
  const assignmentsList = document.getElementById(`assignments-${index}`);
  const arrow = document.getElementById(`arrow-${index}`);

  if (assignmentsList.style.display === "none") {
    assignmentsList.style.display = "block";
    arrow.innerHTML = "&#8722;"; // HTML entity for minus sign when open
  } else {
    assignmentsList.style.display = "none";
    arrow.innerHTML = "&#43;"; // HTML entity for plus sign when closed
  }
};

// Check if assignment is due within 4 days and not submitted
function isUrgent(assignment) {
  if (!assignment.due_date) return false;

  const dueDate = new Date(assignment.due_date);
  const now = new Date();
  const diffTime = dueDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Check if submitted - if submission_date exists and score is null or graded is true
  const isSubmitted =
    assignment.submission_date ||
    assignment.status === "submitted" ||
    assignment.graded;

  // Return true if due within 4 days and not submitted
  return diffDays <= 4 && diffDays >= 0 && !isSubmitted;
}

// Display Canvas courses in the popup
async function displayCourses() {
  const coursesList = document.getElementById("courses-list");

  try {
    // Get Canvas data from storage
    console.log("=== Displaying courses ===");
    const result = await browserAPI.storage.local.get([
      "canvasLoggedIn",
      "courses",
    ]);

    console.log("Storage result:", result);
    console.log("canvasLoggedIn:", result.canvasLoggedIn);
    console.log("courses:", result.courses);
    console.log("courses length:", result.courses?.length);

    if (!result.canvasLoggedIn) {
      console.log("✗ canvasLoggedIn is false or undefined");
      coursesList.innerHTML =
        '<div class="status-message">Not signed in to Canvas.<br>Visit a Canvas page while signed in to load your courses.</div>';
      // Show refresh button
      const refreshBtn = document.getElementById("refresh-btn");
      if (refreshBtn) refreshBtn.style.display = "block";
      return;
    }

    console.log("✓ User is logged in according to storage");

    // Hide refresh button if logged in
    const refreshBtn = document.getElementById("refresh-btn");
    if (refreshBtn) refreshBtn.style.display = "none";

    const courses = result.courses || [];

    if (courses.length === 0) {
      coursesList.innerHTML =
        '<div class="status-message">No courses found.</div>';
      return;
    }

    // Display courses
    let html = "";
    courses.forEach((course, index) => {
      const courseName = course.course_code || course.name;
      const gradeText =
        course.current_score !== null
          ? `Grade: ${course.current_score}%`
          : course.current_grade || "No grade yet";

      let assignments = course.assignments || [];

      // Sort assignments by due date (closest first)
      assignments = assignments.sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      });

      const assignmentCount = assignments.length;

      html += `
        <div class="course-item">
          <div class="course-header" data-index="${index}">
            <div class="course-info">
              <div class="course-name">${courseName}</div>
              <div class="course-grade">${gradeText}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 5px;">
              <span style="font-size: 10px; color: #999;">${assignmentCount} assignments</span>
              <div class="course-arrow" id="arrow-${index}">&#43;</div>
            </div>
          </div>
          <div class="assignments-list" id="assignments-${index}" style="display: none;">
            ${
              assignments.length > 0
                ? assignments
                    .map((assignment) => {
                      const urgent = isUrgent(assignment);
                      return `
              <div class="assignment-item ${urgent ? "urgent" : ""}">
                <div class="assignment-name">${assignment.name}</div>
                <div class="assignment-details">
                  <div class="assignment-due">${
                    assignment.due_date
                      ? new Date(assignment.due_date).toLocaleDateString()
                      : "No due date"
                  }</div>
                  <div class="assignment-score">${
                    assignment.score !== null && assignment.points_possible
                      ? `${assignment.score}/${assignment.points_possible}`
                      : assignment.graded
                      ? "Graded"
                      : "-"
                  }</div>
                </div>
              </div>
            `;
                    })
                    .join("")
                : '<div class="no-assignments">No assignments available</div>'
            }
          </div>
        </div>
      `;
    });

    coursesList.innerHTML = html;

    // Attach event listeners after HTML is inserted
    coursesList.querySelectorAll(".course-header").forEach((header) => {
      header.addEventListener("click", function () {
        const index = parseInt(this.getAttribute("data-index"));
        toggleAssignments(index);
      });
    });
  } catch (error) {
    console.error("Error displaying courses:", error);
    coursesList.innerHTML =
      '<div class="status-message">Error loading courses.</div>';
  }
}
