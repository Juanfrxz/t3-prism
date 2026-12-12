# Prism Theme Uninstaller for T3 Code (Windows)
param(
    [string]$ThemesDir = (Join-Path $env:USERPROFILE ".t3\userdata\themes")
)

$ErrorActionPreference = "Stop"
$removed = 0

foreach ($name in @("prism.json", "prism.jpg", "prism.jpeg", "prism.png", "prism.webp")) {
    $p = Join-Path $ThemesDir $name
    if (Test-Path $p) {
        Remove-Item -Path $p -Force
        Write-Host "  Removed $p" -ForegroundColor Yellow
        $removed++
    }
}

if ($removed -eq 0) {
    Write-Host "  Prism theme was not found in $ThemesDir" -ForegroundColor DarkGray
} else {
    Write-Host "  Prism theme uninstalled. Select another theme in T3 Code -> Settings -> Appearance." -ForegroundColor Green
}
