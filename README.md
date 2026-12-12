# Prism for T3 Code

![Prism for T3 Code with a translucent chat composer over a sunlit meadow](./assets/prism-cover.png)

**Adaptive frosted-glass theme for T3 Code** — futuristic translucent UI, floating frosted-glass terminal, energy-trail effort & provider-limit bars, native animated WebP wallpaper support, and GPU/RAM-optimized rendering.

- **100% pure CSS & update-safe** (zero binary patches needed for the core theme).
- **Works on Windows, macOS, and Linux.**
- **Installable with a single prompt** directly inside T3 Code.

---

## Install in 10 Seconds (Ask T3 Code's AI)

Just paste this prompt into any **T3 Code** chat:

**Español:**
> Instala el tema Prism para T3 Code desde `https://github.com/Juanfrxz/t3-prism` siguiendo las instrucciones de `INSTALL.md`.

**English:**
> Install the Prism theme for T3 Code from `https://github.com/Juanfrxz/t3-prism` following `INSTALL.md`.

Your AI assistant will detect your exact T3 Code themes folder, install `prism.json` and `prism.jpg`, and activate **Prism** automatically — **no restart required**.

---

## Or Install via 1-Line Script

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/scripts/install.ps1 | iex
```

### macOS / Linux (Bash)
```bash
curl -fsSL https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/scripts/install.sh | bash
```

Then open **T3 Code → Settings → Appearance** and choose **Prism**.

---

## What's Included

| Area | Design & Features |
|---|---|
| **Adaptive Palette** | Three-tone harmony (`--pc-a`, `--pc-b`, `--pc-c`) extracted from your wallpaper (Meadow, Sunset, Ocean, Sakura, Galaxy, Alpine, or any custom image) that recolors borders, glows, bars, tabs, and highlights while preserving readable contrast and error/warning colors. |
| **Floating Glass Terminal** | Frosted-glass island (`libghostty-vt` transparent canvas blending), adaptive luminous focus edge, and horizontal top tab bar when multiple terminal sessions are open. |
| **Futuristic Composer** | Translucent floating input bar with dual-tone adaptive glow border that animates while the AI is generating, circular media controls, and crisp send/stop states. |
| **Model Picker & Effort Bar** | Compact provider bar, terminal-style model list, and glowing capsule effort bar with animated internal light trails. |
| **Provider Usage & Limits** | Effort-bar-styled limit meters with animated trails, per-provider adaptive color cycling, and floating reset-time pills. |
| **Sidebar & Details Panel** | Rounded floating glass sidebar with 2-line thread titles, active thread glow, live activity shimmer, and right-panel usage/context meters. |
| **GPU & RAM Optimized** | Zero per-message `backdrop-filter` passes while scrolling, zero 60 fps idle repaints while typing, zero-blur & default-brightness GPU bypasses, and scoped CSS selectors. |

---

## Custom Wallpapers & Animated Backgrounds

### Native Static & Animated WebP (Zero-Patch)
T3 Code natively supports `.jpg`, `.png`, and **animated `.webp`** wallpapers up to **16 MB**:

1. Open [`customizer/index.html`](./customizer/index.html) in your browser, drop your image or animated `.webp`, adjust blur / transparency / brightness / animations, and copy the generated command (or download `prism.json`).
2. Or run directly from the CLI:
   ```bash
   node scripts/set-palette.mjs --wallpaper path/to/your-wallpaper.webp --a "246 152 104" --b "204 134 220" --c "252 208 134" --blur 12 --glass 36
   ```
3. To reset custom overrides back to Prism defaults:
   ```bash
   node scripts/set-palette.mjs --reset
   ```

### Optional Desktop Extras (MP4 / WebM Live Wallpapers up to 500 MB)
Want **MP4 / WebM video backgrounds (up to 500 MB)**, **GIFs (up to 64 MB)**, and real-time video-frame palette extraction? See [`extras/README.md`](./extras/README.md) for the optional desktop integration (includes automatic backup, SHA-256 verification, and 1-command uninstall).

---

## Performance Benchmarks (Chrome Headless · 40-Message Thread + Menus + 9 Limit Bars)

Prism is specifically engineered to preserve T3 Code's native snappiness:
- **Single-pass cached wallpaper blur** — **0 active `backdrop-filter` passes** on the chat, sidebar, composer, tooltips, context menus, model picker, and usage dialog (only the optional open terminal island uses a single frosted pass).
- **100% GPU-composited limit bar trails** (`transform: translate3d`) — locked 60/120+ FPS (`4.2 ms/frame`) even with 9+ limit bars animating simultaneously.
- **0 idle 60 fps repaints** while typing or reading (border orbit runs only during active AI generation).
- **Automatic GPU bypass** when `--blur 0` or `--brightness 100` is selected, plus full `prefers-reduced-motion` and `--motion off` support.

---

## Uninstall

- **Windows:** `powershell -ExecutionPolicy Bypass -File .\scripts\uninstall.ps1`
- **macOS / Linux:** `./scripts/uninstall.sh`
- Or simply switch back to `t3-code` in **Settings → Appearance** and delete `prism.json` and `prism.jpg` from `~/.t3/userdata/themes`.

---

## License

MIT © [Juanfrxz](https://github.com/Juanfrxz)
