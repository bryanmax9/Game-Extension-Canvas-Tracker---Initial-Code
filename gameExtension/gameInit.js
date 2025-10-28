// Phaser 3 Starter Template for Canvas Game Extension
console.log("=== gameInit.js loaded ===");

// Use browser API for Firefox compatibility
const browserAPI = typeof browser !== "undefined" ? browser : chrome;

// Make startGame globally accessible
console.log("=== Defining window.startGame ===");
window.startGame = function startGame(container) {
  console.log("=== startGame called with container ===", container);

  // Clear any loading messages
  if (container) {
    container.innerHTML = "";
  }

  // Create a simple starter scene
  class StarterScene extends Phaser.Scene {
    constructor() {
      super({ key: "StarterScene" });
    }

    preload() {
      console.log("StarterScene: Preloading assets...");

      // Load the game.png image
      this.load.image("game", browserAPI.runtime.getURL("game.png"));

      console.log("✓ Assets loaded");
    }

    create() {
      console.log("=== StarterScene: Creating scene ===");

      // Set background color
      this.cameras.main.setBackgroundColor("#2c3e50");

      // First add simple text to confirm the game is running
      this.add
        .text(200, 100, "Phaser is Working!", {
          fontSize: "32px",
          fontFamily: "Arial",
          color: "#ecf0f1",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      // Try to display the game.png image in the center
      // If the image hasn't loaded yet, this will fail gracefully
      try {
        const gameImage = this.add.image(200, 200, "game");
        gameImage.setOrigin(0.5, 0.5);

        // Scale image to fit nicely in the 400x400 container (with some padding)
        const maxWidth = 350;
        const maxHeight = 350;
        const scaleX = maxWidth / gameImage.width;
        const scaleY = maxHeight / gameImage.height;
        const scale = Math.min(scaleX, scaleY);

        gameImage.setScale(scale);

        console.log("✓ game.png displayed successfully");
        console.log("Image scale:", scale);

        // Add loading confirmation text below the image
        this.add
          .text(200, 330, "✓ Game image loaded!", {
            fontSize: "14px",
            fontFamily: "Arial",
            color: "#2ecc71",
          })
          .setOrigin(0.5);
      } catch (error) {
        console.error("Error displaying game.png:", error);

        // Show error message on screen
        this.add
          .text(200, 250, "Image failed to load", {
            fontSize: "18px",
            fontFamily: "Arial",
            color: "#e74c3c",
          })
          .setOrigin(0.5);
      }
    }

    update() {
      // Add your game loop logic here
    }
  }

  // Game configuration
  const config = {
    type: Phaser.AUTO,
    width: 400,
    height: 400,
    parent: container,
    backgroundColor: "#2c3e50",
    pixelArt: false,
    antialias: true,
    scene: [StarterScene],
  };

  console.log("Starting Phaser game with config:", config);
  console.log("Parent container:", container);

  try {
    // Start the game
    window.gameInstance = new Phaser.Game(config);
    console.log("✅ Phaser game started successfully");
    console.log("✓ Ready to add your game logic!");
  } catch (error) {
    console.error("❌ Error creating Phaser game:", error);
    alert("❌ Phaser error: " + error.message);
    if (container) {
      container.innerHTML = `<div style="color: red; padding: 20px; font-family: monospace; text-align: center;">
        <div style="font-size: 18px; margin-bottom: 10px;">❌ Game Error</div>
        <div style="font-size: 12px; color: #ccc;">${error.message}</div>
        <div style="font-size: 11px; color: #999; margin-top: 10px;">Check console: Ctrl+Shift+K</div>
      </div>`;
    }
  }
};
