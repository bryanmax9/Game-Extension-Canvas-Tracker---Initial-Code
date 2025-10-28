# Installing the Extension in Firefox

## Steps to Load the Extension

1. **Remove the old extension** (if loaded):

   - Go to `about:debugging#/runtime/this-firefox`
   - Find "Game Extension" in the list
   - Click "Remove" button
   - Close Firefox completely and reopen it

2. **Load the extension fresh**:

   - Open Firefox
   - Go to `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on..." button
   - Navigate to the `gameExtension` folder
   - **Select `manifest.json`** (not any other file)
   - Click "Open"

3. **Check for errors**:
   - If you see an error about NS_ERROR_FILE_NOT_FOUND, try:
     - Closing Firefox completely
     - Reopening Firefox
     - Loading the extension again

## Troubleshooting

If you still see errors:

1. **Check that all files exist**:

   ```
   gameExtension/
   ├── manifest.json ✓
   ├── eventPage.js ✓
   ├── content.js ✓
   ├── content.css ✓
   ├── popup.html ✓
   ├── popup.js ✓
   ├── gameInit.js ✓
   ├── game.js ✓
   └── assets/ (with all game files) ✓
   ```

2. **Try moving the extension to a different location**:

   - OneDrive folders sometimes cause issues
   - Try copying to `C:\Users\brill\Desktop\gameExtension`
   - Then load from there

3. **Check browser console for detailed errors**:
   - Press F12 to open Developer Tools
   - Check the Console tab for error messages

## Testing

Once loaded successfully:

1. Navigate to https://x.com or https://twitter.com
2. Click the extension icon in the toolbar
3. Click "🎮 Launch Game" button
4. The game should launch in a full-screen overlay
