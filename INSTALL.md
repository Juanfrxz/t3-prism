# AI Agent Installation Playbook — Prism for T3 Code

> This file is designed for AI assistants running inside **T3 Code** (Claude, Codex, Gemini / Antigravity, etc.).
> When a user asks you to install **Prism** from `https://github.com/Juanfrxz/t3-prism`, follow these exact steps.

## Standard Installation (Zero-Patch, Update-Safe — Default)

Do **not** modify `server.asar` or any T3 Code application binaries during standard installation.

1. **Locate the user's `themesDir`:**
   - Call `t3_theme_read` (via T3 Code's theme tool) and inspect the returned `themesDir` path (for example `~/.t3/userdata/themes` on macOS/Linux or `%USERPROFILE%\.t3\userdata\themes` on Windows).
   - If `t3_theme_read` is unavailable, default to `~/.t3/userdata/themes`.

2. **Install the theme files:**
   - Back up any existing `<themesDir>/prism.json` if present.
   - Download (or copy from this repo):
     - `https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/theme/prism.json` → `<themesDir>/prism.json`
     - `https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/theme/prism.jpg` → `<themesDir>/prism.jpg`
   - Remove any conflicting `<themesDir>/prism.png` or `<themesDir>/prism.webp` if installing the default `.jpg`.
   - Always read/write `prism.json` as **UTF-8** and keep `css.length` strictly under **100,000 characters** (T3 Code ignores themes that exceed 100,000 CSS characters).

3. **Activate and verify:**
   - Call `t3_theme_set({ themeId: "prism" })`.
   - Call `t3_theme_read()` and confirm `"current": "prism"` and that `"prism"` appears in `published` with `"hasCss": true` and `"hasBackground": true`.
   - Tell the user Prism is active right away (no restart required).

## Optional Follow-Ups (Only When the User Asks)

### Swap the Wallpaper (Static or Animated WebP)
T3 Code natively serves `<themesDir>/prism.jpg`, `prism.png`, or `prism.webp` (including **animated `.webp`** loops!) up to **16 MB** with zero patches:
1. Remove any previous `<themesDir>/prism.{jpg,jpeg,png,webp}`.
2. Copy the user's image or animated `.webp` to `<themesDir>/prism.<ext>`.
3. Match Prism's adaptive palette (`--pc-a`, `--pc-b`, `--pc-c`) to the new wallpaper using `scripts/set-palette.mjs`:
   ```bash
   node scripts/set-palette.mjs --a "R G B" --b "R G B" --c "R G B" --blur 12 --glass 36
   ```
4. Re-activate with `t3_theme_set({ themeId: "prism" })`.

### Tune Blur, Transparency, Brightness, or Animations
Use `scripts/set-palette.mjs`:
- `--blur 0` disables full-screen backdrop blur passes completely for maximum speed.
- `--glass 10..65` controls panel transparency.
- `--brightness 55..125` adjusts wallpaper brightness (`100` uses zero GPU filter overhead).
- `--motion off` disables decorative animations.
- `--reset` restores Prism defaults.

### Optional Desktop Extras (MP4 / WebM Live Wallpapers up to 500 MB)
- **Never** run `extras/install-extras.mjs` without explicit user confirmation, because it patches the local T3 Code Desktop `server.asar` bundle (with automatic backup + SHA-256 verification) and requires restarting T3 Code.
- If the user explicitly asks for MP4/WebM live video wallpaper support, verify compatibility first with `node extras/install-extras.mjs --dry-run` before installing.

## Uninstalling
1. Switch back to the default theme with `t3_theme_set({ themeId: "t3-code" })`.
2. Delete `<themesDir>/prism.json` and `<themesDir>/prism.{jpg,jpeg,png,webp}`.
3. If desktop extras were installed, close T3 Code and run `node extras/uninstall-extras.mjs`.
