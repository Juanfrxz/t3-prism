#!/usr/bin/env bash
# Prism Theme Installer for T3 Code (macOS / Linux)
# Usage (1-liner): curl -fsSL https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/scripts/install.sh | bash
# Usage (local):   ./scripts/install.sh [optional_wallpaper_path]

set -euo pipefail

THEMES_DIR="${T3_THEMES_DIR:-$HOME/.t3/userdata/themes}"
WALLPAPER="${1:-}"
REPO_RAW="${PRISM_REPO_RAW:-https://raw.githubusercontent.com/Juanfrxz/t3-prism/main}"

printf '\n  Prism Theme for T3 Code\n  -----------------------\n'
mkdir -p "$THEMES_DIR"

DEST_JSON="$THEMES_DIR/prism.json"
DEST_IMG="$THEMES_DIR/prism.jpg"

if [ -f "$DEST_JSON" ]; then
  STAMP="$(date +%Y%m%d-%H%M%S)"
  cp "$DEST_JSON" "$THEMES_DIR/prism.json.bak-$STAMP"
  printf '  Backed up previous prism.json -> prism.json.bak-%s\n' "$STAMP"
fi

SCRIPT_DIR=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/../theme/prism.json" ]; then
  cp "$SCRIPT_DIR/../theme/prism.json" "$DEST_JSON"
  printf '  Installed prism.json (local)\n'
else
  printf '  Downloading prism.json...\n'
  curl -fsSL "$REPO_RAW/theme/prism.json" -o "$DEST_JSON"
  printf '  Installed prism.json\n'
fi

rm -f "$THEMES_DIR"/prism.jpg "$THEMES_DIR"/prism.jpeg "$THEMES_DIR"/prism.png "$THEMES_DIR"/prism.webp

if [ -n "$WALLPAPER" ] && [ -f "$WALLPAPER" ]; then
  EXT="${WALLPAPER##*.}"
  EXT="$(printf '%s' "$EXT" | tr '[:upper:]' '[:lower:]')"
  [ "$EXT" = "jpeg" ] && EXT="jpg"
  case "$EXT" in
    jpg|png|webp)
      cp "$WALLPAPER" "$THEMES_DIR/prism.$EXT"
      printf '  Installed custom wallpaper -> %s/prism.%s\n' "$THEMES_DIR" "$EXT"
      ;;
    *)
      printf '  Error: unsupported format .%s (use .jpg, .png, or .webp)\n' "$EXT" >&2
      exit 1
      ;;
  esac
elif [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/../theme/prism.jpg" ]; then
  cp "$SCRIPT_DIR/../theme/prism.jpg" "$DEST_IMG"
  printf '  Installed default wallpaper (local)\n'
else
  printf '  Downloading default wallpaper...\n'
  curl -fsSL "$REPO_RAW/theme/prism.jpg" -o "$DEST_IMG"
  printf '  Installed default wallpaper\n'
fi

printf '\n  Done! Open T3 Code -> Settings -> Appearance and select "Prism".\n'
printf '  Themes folder: %s\n\n' "$THEMES_DIR"
