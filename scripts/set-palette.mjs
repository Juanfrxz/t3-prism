#!/usr/bin/env node
/**
 * Prism Theme — Zero-Patch Customizer CLI
 * Updates wallpaper (JPG/PNG/WebP/animated WebP) and/or adaptive palette, blur,
 * glass opacity, brightness, and animations directly in prism.json.
 *
 * Examples:
 *   node scripts/set-palette.mjs --a "142 206 164" --b "142 186 218" --c "228 198 134"
 *   node scripts/set-palette.mjs --wallpaper ./sunset.webp --a "245 148 92" --b "196 126 218" --c "250 206 128" --blur 10
 *   node scripts/set-palette.mjs --blur 0 --glass 30 --brightness 100 --motion on
 *   node scripts/set-palette.mjs --reset
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const args = process.argv.slice(2);
const opts = {};
for (let i = 0; i < args.length; i++) {
  const k = args[i];
  if (k === "--reset" || k === "--help" || k === "-h") {
    opts[k.replace(/^-+/, "")] = true;
  } else if (k.startsWith("--")) {
    opts[k.slice(2)] = args[++i];
  }
}

if (opts.help || opts.h) {
  console.log(`Prism Theme Customizer CLI (Zero-Patch)

Options:
  --themes-dir <path>   T3 Code themes directory (default: ~/.t3/userdata/themes)
  --wallpaper <file>    Copy .jpg, .png, or .webp (including animated .webp, <=16 MB)
  --a "R G B"           Primary adaptive color (e.g. "124 202 152")
  --b "R G B"           Secondary adaptive color (e.g. "134 184 218")
  --c "R G B"           Tertiary warm accent (e.g. "232 198 128")
  --blur <0-24>         Backdrop blur in px (0 disables full-screen blur pass)
  --glass <10-65>       Glass transparency percentage (default: 36)
  --brightness <55-125> Wallpaper brightness percentage (default: 100)
  --color <0-140>       Adaptive color saturation percentage (default: 100)
  --motion <on|off>     Enable or disable animations (default: on)
  --reset               Remove custom inline overrides and restore Prism defaults
`);
  process.exit(0);
}

const themesDir = opts["themes-dir"] || path.join(os.homedir(), ".t3", "userdata", "themes");
const themePath = path.join(themesDir, "prism.json");

if (!fs.existsSync(themePath)) {
  console.error(`Error: ${themePath} not found. Run scripts/install first.`);
  process.exit(1);
}

const theme = JSON.parse(fs.readFileSync(themePath, "utf8"));
const MARK_START = "/*PRISM_OVERRIDES_START*/";
const MARK_END = "/*PRISM_OVERRIDES_END*/";

function stripOverrides(css) {
  const s = css.indexOf(MARK_START);
  const e = css.indexOf(MARK_END);
  if (s !== -1 && e !== -1 && e > s) {
    return (css.slice(0, s) + css.slice(e + MARK_END.length)).trim();
  }
  return css;
}

function parseRgb(val, name) {
  if (!val) return null;
  const hex = val.trim().match(/^#?([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
  }
  const nums = val.trim().split(/[\s,]+/).map(Number);
  if (nums.length === 3 && nums.every((v) => Number.isFinite(v) && v >= 0 && v <= 255)) {
    return nums.map((v) => Math.round(v)).join(" ");
  }
  throw new Error(`Invalid color for --${name}: "${val}". Use "R G B" or "#RRGGBB".`);
}

// Optional wallpaper swap
if (opts.wallpaper) {
  const src = path.resolve(opts.wallpaper);
  if (!fs.existsSync(src)) throw new Error(`Wallpaper not found: ${src}`);
  const stat = fs.statSync(src);
  if (stat.size > 16 * 1024 * 1024) {
    throw new Error(`Wallpaper exceeds T3 Code's native 16 MB background limit (${(stat.size / 1048576).toFixed(1)} MB).`);
  }
  let ext = path.extname(src).slice(1).toLowerCase();
  if (ext === "jpeg") ext = "jpg";
  if (!["jpg", "png", "webp"].includes(ext)) {
    throw new Error(`Unsupported wallpaper format ".${ext}". Use .jpg, .png, or .webp (animated .webp supported).`);
  }
  for (const e of ["jpg", "jpeg", "png", "webp"]) {
    const old = path.join(themesDir, `prism.${e}`);
    if (fs.existsSync(old)) fs.unlinkSync(old);
  }
  const dest = path.join(themesDir, `prism.${ext}`);
  fs.copyFileSync(src, dest);
  console.log(`Updated wallpaper -> ${dest}`);
}

let baseCss = stripOverrides(theme.css || "");

if (!opts.reset) {
  const decls = [];
  const a = parseRgb(opts.a, "a");
  const b = parseRgb(opts.b, "b");
  const c = parseRgb(opts.c, "c");
  if (a) decls.push(`--pc-a:${a}`);
  if (b) decls.push(`--pc-b:${b}`);
  if (c) decls.push(`--pc-c:${c}`);

  const bl = opts.blur !== undefined ? Math.max(0, Math.min(24, Number(opts.blur))) : null;
  const li = opts.brightness !== undefined ? Math.max(55, Math.min(125, Number(opts.brightness))) : null;
  if (bl !== null) {
    decls.push(`--pc-blur:${bl}px`);
    decls.push(`--pc-bf-sm:${bl > 0 ? `blur(${Math.round(bl * 0.833)}px)` : "none"}`);
  }
  if (li !== null) {
    decls.push(`--pc-light:${(li / 100).toFixed(2)}`);
    decls.push(`--pc-flt:${li === 100 ? "none" : `brightness(${(li / 100).toFixed(2)})`}`);
  }
  if (bl !== null || li !== null) {
    const effBl = bl ?? 12;
    const effLi = li ?? 100;
    const fl = effLi === 100 ? "" : `brightness(${(effLi / 100).toFixed(2)})`;
    const bgBlur = effBl > 0 ? `${fl ? fl + " " : ""}blur(${effBl}px) saturate(.9)` : (fl || "none");
    decls.push(`--pc-bg-blur:${bgBlur}`);
  }
  if (opts.glass !== undefined) {
    const gl = Math.max(10, Math.min(65, Number(opts.glass)));
    decls.push(`--pc-opacity:${((100 - gl) / 100).toFixed(2)}`);
  }
  if (opts.color !== undefined) {
    const co = Math.max(0, Math.min(140, Number(opts.color)));
    decls.push(`--pc-color:${(co / 100).toFixed(2)}`);
  }
  if (opts.motion !== undefined) {
    const off = /^(off|false|0|no)$/i.test(String(opts.motion));
    decls.push(`--pc-stop:${off ? "none" : "initial"}`);
  }

  if (decls.length > 0) {
    const block = `${MARK_START}:root[data-theme-id="prism"]{${decls.join(";")}}${MARK_END}`;
    baseCss = `${baseCss}\n${block}`;
  }
}

if (baseCss.length >= 99500) {
  throw new Error(`Resulting CSS (${baseCss.length} chars) approaches T3 Code's 100,000-char limit.`);
}

theme.css = baseCss;
const tmp = themePath + ".tmp";
fs.writeFileSync(tmp, JSON.stringify(theme, null, 2) + "\n", "utf8");
fs.renameSync(tmp, themePath);
console.log(`Saved ${themePath} (${baseCss.length} CSS chars).`);
