# The one way a change reaches the app: test, build the release, install it over the running copy (kur.ps1).
# No `tauri dev` copy on the side for real use: it opens the page from 127.0.0.1:1430, so it keeps its own
# localStorage (tasks, XP) apart from the installed one (tauri.localhost). Everything goes through here.
# no ErrorActionPreference Stop: PowerShell 5.1 then takes npm's and cargo's progress on stderr for a failure; exit codes are checked instead
$root = Split-Path $PSScriptRoot
Push-Location $root
try {
  npm test
  if ($LASTEXITCODE) { throw 'Testler gecmedi, kurulmadi.' }
  $env:CARGO_TARGET_DIR = Join-Path $env:TEMP 'ca-target' # the project path is too long for the linker (LNK1104)
  npx tauri build
  if ($LASTEXITCODE) { throw 'Derleme olmadi, kurulmadi.' }
  Copy-Item (Join-Path $env:CARGO_TARGET_DIR 'release\bundle\nsis\*-setup.exe') $PSScriptRoot -Force -ErrorAction Stop
} finally { Pop-Location }
& (Join-Path $PSScriptRoot 'kur.ps1') # closes every running copy (dev too: same exe name), installs, starts
