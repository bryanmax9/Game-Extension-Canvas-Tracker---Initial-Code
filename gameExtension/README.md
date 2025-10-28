# Game Extension

A browser extension that injects a Phaser 3 game into Twitter/X pages.

## Features

- 🎮 Play a full-featured Phaser game on Twitter/X
- 🖼️ Beautiful game overlay with modern UI
- ⌨️ Full keyboard controls (arrow keys for movement)
- 🎵 Background music support
- 🎨 Smooth animations and transitions

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select the `gameExtension` folder
5. The extension is now installed!

## Usage

1. Navigate to any Twitter/X page (`https://twitter.com` or `https://x.com`)
2. Click the extension icon in your browser toolbar
3. Click the **"🎮 Launch Game"** button
4. The game will launch in a full-screen overlay
5. Click "Close" to exit the game

## Game Controls

- **Arrow Keys**: Move the character (up, down, left, right)
- **Mouse**: Click the "START" button to begin playing
- **Close Button**: Click the red "Close" button to exit the game

## How It Works

The extension consists of:

- **manifest.json**: Extension configuration and permissions
- **content.js**: Injects the game overlay into Twitter/X pages
- **gameInit.js**: Initializes the Phaser game with proper asset loading
- **assets/**: Game assets (sprites, music, images)
- **popup.html/js**: Extension popup UI
- **eventPage.js**: Background script for handling messages

## File Structure

```
gameExtension/
├── manifest.json          # Extension manifest
├── content.js             # Content script that injects the game
├── content.css            # Styles for content script
├── gameInit.js            # Phaser game initialization
├── game.js                # Bundled Phaser game (from Web-VideoGame)
├── popup.html             # Extension popup UI
├── popup.js               # Popup script
├── eventPage.js           # Background script
└── assets/                # Game assets
    ├── intro.mp3          # Background music
    ├── title.jpg          # Title screen image
    ├── map.png            # Game map
    └── linkCharacter.png  # Character sprite sheet
```

## Development

To modify the game:

1. Edit game logic in `gameInit.js`
2. Modify assets in the `assets/` directory
3. Reload the extension in `chrome://extensions/`
4. Refresh the Twitter/X page

## Notes

- The game uses Phaser 3 via CDN (loaded dynamically)
- All assets are loaded using `chrome.runtime.getURL()` for proper extension context
- The game runs in a full-screen overlay and doesn't interfere with the Twitter/X page underneath
- The extension only works on Twitter/X domains (defined in manifest.json)
