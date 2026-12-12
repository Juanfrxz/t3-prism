#!/usr/bin/env bash
# Prism Theme Uninstaller for T3 Code (macOS / Linux)
set -euo pipefail

THEMES_DIR="${T3_THEMES_DIR:-$HOME/.t3/userdata/themes}"
REMOVED=0

for f in prism.json prism.jpg prism.jpeg prism.png prism.webp; do
  if [ -f "$THEMES_DIR/$f" ]; then
    rm -f "$THEMES_DIR/$f"
    printf '  Removed %s/%s\n' "$THEMES_DIR" "$f"
    REMOVED=$((REMOVED + 1))
  fi
done

if [ "$REMOVED" -eq 0 ]; then
  printf '  Prism theme was not found in %s\n' "$THEMES_DIR"
else
  printf '  Prism theme uninstalled. Select another theme in T3 Code -> Settings -> Appearance.\n'
fi
