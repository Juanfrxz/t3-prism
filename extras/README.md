# Prism Desktop Extras (Optional · Experimental)

The core **Prism** theme in `theme/` is **100% pure CSS**, requires **zero patches**, and survives every T3 Code update. It also supports **animated `.webp` wallpapers natively** via T3 Code's built-in theme loader.

This `extras/` folder contains the optional in-app desktop integration (`center-live.min.js`) that adds:

- **In-app Customization Center** (`Settings → Personalización`) with live preview and sliders for blur, glass opacity, brightness, color intensity, and animations.
- **MP4 / WebM live video wallpapers** (up to **500 MB**, streamed from IndexedDB with automatic pause when hidden/minimized and hardware decoder cleanup) and **GIF / animated WebP** (up to **64 MB**).
- **Real-time adaptive 3-color extraction** directly from uploaded images, GIFs, or video frames.

## Important Caveats

- Installing extras patches your local T3 Code Desktop `server.asar` bundle (validated against T3 Code `0.1.16` chunk layout).
- **Automatic backup & rollback:** `install-extras.mjs` backs up `server.asar` to `~/.t3/backups/prism-extras/` before writing, verifies SHA-256 hashes on disk, and aborts safely without modifying anything if your T3 Code version is incompatible.
- **T3 Code updates** may overwrite `server.asar` and restore stock behavior (your theme `prism.json` remains intact).
- Restart T3 Code once after installing or uninstalling extras.

## Usage

```bash
# Install optional in-app Customization Center & live video wallpapers (with backup)
node extras/install-extras.mjs

# Restore original server.asar from backup
node extras/uninstall-extras.mjs
```
