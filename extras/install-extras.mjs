#!/usr/bin/env node
/**
 * Prism Desktop Extras Installer (Optional · Experimental)
 * Injects the in-app Customization Center & 500 MB MP4/WebM live wallpaper engine
 * into T3 Code Desktop's local server.asar with automatic backup and SHA-256 verification.
 *
 * Refuses safely without modifying anything if your T3 Code version is incompatible.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

function findServerAsar() {
  const custom = process.env.T3_SERVER_ASAR;
  if (custom && fs.existsSync(custom)) return custom;
  const candidates = [];
  if (process.platform === "win32") {
    const local = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    candidates.push(path.join(local, "Programs", "t3code", "resources", "server.asar"));
  } else if (process.platform === "darwin") {
    candidates.push("/Applications/T3 Code.app/Contents/Resources/server.asar");
    candidates.push("/Applications/T3 Code (Beta).app/Contents/Resources/server.asar");
  } else {
    candidates.push("/opt/T3 Code/resources/server.asar");
    candidates.push("/usr/lib/t3code/resources/server.asar");
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const asarPath = findServerAsar();
if (!asarPath) {
  console.error("Could not locate T3 Code server.asar automatically. Set T3_SERVER_ASAR=/path/to/server.asar and retry.");
  process.exit(1);
}

const centerCode = fs.readFileSync(path.join(__dirname, "center-live.min.js"), "utf8").replace(/\r?\n/g, "");
const asarBuf = fs.readFileSync(asarPath);
const headLen = asarBuf.readUInt32LE(12);
const headStr = asarBuf.toString("utf8", 16, 16 + headLen);
const header = JSON.parse(headStr);
const baseOff = 8 + asarBuf.readUInt32LE(4);

const assetsDir = header?.files?.apps?.files?.server?.files?.dist?.files?.client?.files?.assets?.files;
if (!assetsDir) {
  console.error("Incompatible T3 Code bundle layout (assets directory not found). No changes were made.");
  process.exit(1);
}

const mainName = Object.keys(assetsDir).find((k) => /^main-[A-Za-z0-9_-]+\.js$/.test(k));
if (!mainName) {
  console.error("Could not locate main-*.js chunk in server.asar. No changes were made.");
  process.exit(1);
}

const ent = assetsDir[mainName];
const pos = baseOff + Number(ent.offset);
const origSlice = Buffer.from(asarBuf.subarray(pos, pos + ent.size));
const oldHash = sha256(origSlice);

if (ent.integrity?.hash !== oldHash || !Array.isArray(ent.integrity?.blocks) || ent.integrity.blocks[0] !== oldHash) {
  console.error("ASAR integrity check failed before patching. Aborting without changes.");
  process.exit(1);
}

const oldCode = origSlice.toString("utf8").trimEnd();
const smIdx = oldCode.lastIndexOf("//# sourceMappingURL=");
if (smIdx === -1) {
  console.error("Incompatible main chunk format (missing sourceMappingURL marker). No changes were made.");
  process.exit(1);
}

const lit = "Symbol.for(`react.memo_cache_sentinel`)";
const alias = "$Pr";
let work = oldCode;

// Replace prior Prism injection if re-running, otherwise append before sourceMappingURL
const prevIdx = work.lastIndexOf("\n;(()=>{", smIdx);
if (prevIdx > 0 && work.slice(prevIdx, smIdx).includes("prism-open")) {
  work = work.slice(0, prevIdx) + "\n;" + centerCode + "\n" + work.slice(smIdx);
} else {
  if (!work.startsWith(`const ${alias}=${lit};`)) {
    work = `const ${alias}=${lit};` + work;
  }
  const newSm = work.lastIndexOf("//# sourceMappingURL=");
  work = work.slice(0, newSm) + "\n;" + centerCode + "\n" + work.slice(newSm);
}

const over = Buffer.byteLength(work, "utf8") - ent.size;
let finalStr = work;
if (over > 0) {
  const step = lit.length - alias.length;
  const need = Math.ceil(over / step);
  let left = need;
  finalStr = work.replaceAll("===" + lit, () => (left > 0 ? (left--, "===" + alias) : "===" + lit));
  if (left > 0) {
    console.error(`This T3 Code version does not have enough inline headroom in ${mainName} (short by ${left} slots). No changes were made.`);
    process.exit(1);
  }
}

const pad = ent.size - Buffer.byteLength(finalStr, "utf8");
const payload = Buffer.from(finalStr + " ".repeat(pad), "utf8");
const newHash = sha256(payload);
const hashHits = [...headStr.matchAll(new RegExp(oldHash, "g"))].map((m) => 16 + Buffer.byteLength(headStr.slice(0, m.index), "utf8"));
if (hashHits.length !== 2) {
  console.error("Unexpected ASAR integrity header layout. No changes were made.");
  process.exit(1);
}

if (process.argv.includes("--dry-run")) {
  console.log(`[dry-run] Compatible with ${mainName}: center=${Buffer.byteLength(centerCode, "utf8")}B, pad=${pad}B. No files modified.`);
  process.exit(0);
}

// Create backup before writing
const backupDir = path.join(os.homedir(), ".t3", "backups", "prism-extras");
fs.mkdirSync(backupDir, { recursive: true });
const bkAsar = path.join(backupDir, "server.asar");
if (!fs.existsSync(bkAsar)) {
  fs.copyFileSync(asarPath, bkAsar);
  console.log(`Backed up original server.asar -> ${bkAsar}`);
}

const fd = fs.openSync(asarPath, "r+");
try {
  fs.writeSync(fd, payload, 0, payload.length, pos);
  const hashBuf = Buffer.from(newHash, "ascii");
  for (const hPos of hashHits) fs.writeSync(fd, hashBuf, 0, 64, hPos);
  fs.fsyncSync(fd);
  const verify = Buffer.alloc(ent.size);
  fs.readSync(fd, verify, 0, ent.size, pos);
  if (sha256(verify) !== newHash) throw new Error("Post-write SHA-256 verification failed");
  console.log(`Installed Prism live-wallpaper engine into ${mainName} (pad=${pad}B).`);
  console.log("Restart T3 Code once to activate. To open Customization Center from DevTools or shortcut, dispatch Event('prism-open').");
} catch (err) {
  console.error("Write verification failed — rolling back:", err.message);
  fs.writeSync(fd, origSlice, 0, origSlice.length, pos);
  const oldBuf = Buffer.from(oldHash, "ascii");
  for (const hPos of hashHits) fs.writeSync(fd, oldBuf, 0, 64, hPos);
  fs.fsyncSync(fd);
  process.exit(1);
} finally {
  fs.closeSync(fd);
}
