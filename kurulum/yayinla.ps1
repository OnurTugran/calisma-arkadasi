# Publishes the version in src-tauri/tauri.conf.json to GitHub Releases so friends' copies update themselves.
# Before: bump "version" (tauri.conf.json and Cargo.toml), commit and push. Then: .\kurulum\yayinla.ps1 "what is new"
# Signs the installer with the private key in ~/.tauri (never in the repo; asks for its password), writes latest.json
# (what the app's updater reads: releases/latest/download/latest.json) and creates release v<version> with the
# installer, its zip (some browsers keep an unsigned .exe as .crdownload) and latest.json. Then installs it here too.
param([string]$notes = "Yeni sürüm")
$root = Split-Path $PSScriptRoot
Push-Location $root
try {
  if (git status --porcelain) { throw 'Once degisiklikleri commit edip push et.' }
  $v = (Get-Content src-tauri\tauri.conf.json -Raw | ConvertFrom-Json).version
  $key = Join-Path $env:USERPROFILE '.tauri\calisma-arkadasi.key'
  if (-not (Test-Path $key)) { throw "Imza anahtari yok: $key" }
  $env:TAURI_SIGNING_PRIVATE_KEY = Get-Content $key -Raw
  $pw = Read-Host 'Anahtar sifresi' -AsSecureString
  $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($pw))
  npm test
  if ($LASTEXITCODE) { throw 'Testler gecmedi, yayinlanmadi.' }
  $env:CARGO_TARGET_DIR = Join-Path $env:TEMP 'ca-target' # the project path is too long for the linker (LNK1104)
  npx tauri build --config '{\"bundle\":{\"createUpdaterArtifacts\":true}}'
  if ($LASTEXITCODE) { throw 'Derleme olmadi, yayinlanmadi.' }
  $nsis = Join-Path $env:CARGO_TARGET_DIR 'release\bundle\nsis'
  $exe = Join-Path $nsis "Calisma Arkadasi_${v}_x64-setup.exe"
  $out = Join-Path $PSScriptRoot 'yayin'
  Remove-Item -Recurse -Force $out -ErrorAction SilentlyContinue
  New-Item -ItemType Directory $out | Out-Null
  $name = "Calisma-Arkadasi_${v}_x64-setup.exe" # no space: GitHub would rename the asset and the url would break
  Copy-Item $exe (Join-Path $out $name)
  Copy-Item $exe (Join-Path $PSScriptRoot "Calisma Arkadasi_${v}_x64-setup.exe") -Force # for kur.ps1 below
  Compress-Archive (Join-Path $out $name) (Join-Path $out "Calisma-Arkadasi_${v}_x64-setup.zip")
  [ordered]@{
    version = $v; notes = $notes; pub_date = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    platforms = @{ 'windows-x86_64' = @{
      signature = (Get-Content "$exe.sig" -Raw).Trim()
      url = "https://github.com/OnurTugran/calisma-arkadasi/releases/download/v$v/$name" } }
  } | ConvertTo-Json -Depth 5 | Set-Content -Encoding ascii (Join-Path $out 'latest.json')
  gh release create "v$v" (Get-ChildItem $out).FullName --title "Çalışma arkadaşı $v" --notes $notes
  if ($LASTEXITCODE) { throw 'GitHub Release olusmadi.' }
  "Yayinlandi: v$v"
} finally {
  Remove-Item Env:TAURI_SIGNING_PRIVATE_KEY, Env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD -ErrorAction SilentlyContinue
  Pop-Location
}
& (Join-Path $PSScriptRoot 'kur.ps1')
