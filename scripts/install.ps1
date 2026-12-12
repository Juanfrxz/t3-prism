# Prism Theme Installer for T3 Code (Windows)
# Usage (1-liner): irm https://raw.githubusercontent.com/Juanfrxz/t3-prism/main/scripts/install.ps1 | iex
# Usage (local):   powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1

param(
    [string]$ThemesDir = (Join-Path $env:USERPROFILE ".t3\userdata\themes"),
    [string]$Wallpaper = "",
    [string]$RepoRaw = "https://raw.githubusercontent.com/Juanfrxz/t3-prism/main"
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "  Prism Theme for T3 Code" -ForegroundColor Cyan
Write-Host "  -----------------------" -ForegroundColor DarkGray

if (-not (Test-Path $ThemesDir)) {
    New-Item -ItemType Directory -Path $ThemesDir -Force | Out-Null
}

$destJson = Join-Path $ThemesDir "prism.json"
$destImg  = Join-Path $ThemesDir "prism.jpg"

# Backup existing prism.json if present
if (Test-Path $destJson) {
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $bk = Join-Path $ThemesDir "prism.json.bak-$stamp"
    Copy-Item -Path $destJson -Destination $bk -Force
    Write-Host "  Backed up previous prism.json -> $bk" -ForegroundColor DarkGray
}

# Detect local repo vs remote execution (irm | iex)
$scriptDir = $PSScriptRoot
$localJson = if ($scriptDir) { Join-Path (Split-Path $scriptDir -Parent) "theme\prism.json" } else { "" }
$localImg  = if ($scriptDir) { Join-Path (Split-Path $scriptDir -Parent) "theme\prism.jpg" } else { "" }

if ($localJson -and (Test-Path $localJson)) {
    Copy-Item -Path $localJson -Destination $destJson -Force
    Write-Host "  Installed prism.json (local)" -ForegroundColor Green
} else {
    Write-Host "  Downloading prism.json..." -ForegroundColor Gray
    Invoke-WebRequest -Uri "$RepoRaw/theme/prism.json" -OutFile $destJson -UseBasicParsing
    Write-Host "  Installed prism.json" -ForegroundColor Green
}

# Remove conflicting prism.* background extensions before installing new wallpaper
foreach ($ext in @("jpg", "jpeg", "png", "webp")) {
    $old = Join-Path $ThemesDir "prism.$ext"
    if (Test-Path $old) { Remove-Item -Path $old -Force }
}

if ($Wallpaper -and (Test-Path $Wallpaper)) {
    $ext = ([System.IO.Path]::GetExtension($Wallpaper)).TrimStart(".").ToLowerInvariant()
    if ($ext -eq "jpeg") { $ext = "jpg" }
    if ($ext -notin @("jpg", "png", "webp")) {
        throw "Unsupported wallpaper format '.$ext'. Use .jpg, .png, or .webp (including animated .webp)."
    }
    $targetWall = Join-Path $ThemesDir "prism.$ext"
    Copy-Item -Path $Wallpaper -Destination $targetWall -Force
    Write-Host "  Installed custom wallpaper -> $targetWall" -ForegroundColor Green
} elseif ($localImg -and (Test-Path $localImg)) {
    Copy-Item -Path $localImg -Destination $destImg -Force
    Write-Host "  Installed default wallpaper (local)" -ForegroundColor Green
} else {
    Write-Host "  Downloading default wallpaper..." -ForegroundColor Gray
    Invoke-WebRequest -Uri "$RepoRaw/theme/prism.jpg" -OutFile $destImg -UseBasicParsing
    Write-Host "  Installed default wallpaper" -ForegroundColor Green
}

Write-Host ""
Write-Host "  Done! Open T3 Code -> Settings -> Appearance and select 'Prism'." -ForegroundColor Cyan
Write-Host "  Themes folder: $ThemesDir" -ForegroundColor DarkGray
Write-Host ""
