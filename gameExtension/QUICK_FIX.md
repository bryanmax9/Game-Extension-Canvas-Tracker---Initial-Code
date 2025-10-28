# Quick Fix for NS_ERROR_FILE_NOT_FOUND

## Problem

The extension fails to load in Firefox with error: `NS_ERROR_FILE_NOT_FOUND`

## Root Cause

OneDrive folders can cause file access issues when Firefox tries to load extension files.

## Solution

I've copied the extension to a local directory: `C:\temp\gameExtension`

## Steps to Fix:

1. **Remove the current extension** (if loaded):

   - Open Firefox
   - Go to `about:debugging#/runtime/this-firefox`
   - Click "Remove" next to "Game Extension"

2. **Load from the new location**:

   - Still on `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on..."
   - Navigate to `C:\temp\gameExtension`
   - Select `manifest.json`
   - Click "Open"

3. **Verify it loaded**:
   - You should see "Game Extension" listed
   - NO red error box at the bottom
   - Background script should show "Running" (not "Stopped")

## Alternative: Move to Desktop

If C:\temp doesn't work, copy the folder to your Desktop:

```
gameExtension → C:\Users\brill\Desktop\gameExtension
```

Then load from there.

## Why This Works

OneDrive folders can:

- Have files locked for sync
- Cause path resolution issues
- Have temporary unavailability during sync

Local folders (`C:\temp`, `Desktop`) don't have these issues.
