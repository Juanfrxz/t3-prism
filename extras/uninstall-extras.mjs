#!/usr/bin/env node
/**
 * Prism Desktop Extras Uninstaller
 * Restores the original server.asar from ~/.t3/backups/prism-extras/server.asar.
 * Close T3 Code completely before running this script.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const bkAsar = path.join(os.homedir(), ".t3", "backups", "prism-extras", "server.asar");
if (!fs.existsSync(bkAsar)) {
  console.error(`No backup found at ${bkAsar}.`);
  process.exit(1);
}

const custom = process.env.T3_SERVER_ASAR;
const candidates = [
  custom,
  process.platform === "win32" && path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "Programs", "t3code", "resources", "server.asar"),
  process.platform === "darwin" && "/Applications/T3 Code.app/Contents/Resources/server.asar",
  process.platform === "darwin" && "/Applications/T3 Code (Beta).app/Contents/Resources/server.asar",
  "/opt/T3 Code/resources/server.asar",
].filter(Boolean);

const target = candidates.find((p) => fs.existsSync(p));
if (!target) {
  console.error("Could not locate T3 Code server.asar. Set T3_SERVER_ASAR and retry.");
  process.exit(1);
}

try {
  fs.copyFileSync(bkAsar, target);
  console.log(`Restored original server.asar -> ${target}`);
} catch (err) {
  console.error("Failed to restore (make sure T3 Code is completely closed first):", err.message);
  process.exit(1);
}
