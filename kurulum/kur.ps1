# Installs (or updates) Calisma Arkadasi for this user and starts it.
# The app adds itself to Windows startup when it runs (start_with_windows, main.rs).
# ilerleme.json beside this script: an older copy's progress, merged in once by the app (take_import, app.js).
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot

# 1. close the running copy, so the installer can replace it
Stop-Process -Name calisma-arkadasi -ErrorAction SilentlyContinue
Start-Sleep 1

# 2. the progress to bring in, only once (the app renames it to ilerleme.json.alindi when it has read it)
$data = Join-Path $env:LOCALAPPDATA 'local.calisma-arkadasi'
$old = Join-Path $here 'ilerleme.json'
if ((Test-Path $old) -and -not (Test-Path (Join-Path $data 'ilerleme.json.alindi'))) {
  New-Item -ItemType Directory -Force $data | Out-Null
  Copy-Item $old $data -Force
  'Ilerleme birakildi, uygulama acilinca alacak.'
}

# 3. a copy of the installer in Downloads, for a reinstall later
$setup = Get-ChildItem $here -Filter '*-setup.exe' | Sort-Object LastWriteTime -Descending | Select-Object -First 1 # the newest: by name 0.1.0 came first and was installed again
Copy-Item $setup.FullName (Join-Path $env:USERPROFILE 'Downloads') -Force

# 4. install silently for this user (no admin), then start it
Start-Process $setup.FullName -ArgumentList '/S' -Wait
$exe = Get-ChildItem (Join-Path $env:LOCALAPPDATA 'Calisma Arkadasi') -Filter '*.exe' | Where-Object { $_.Name -notlike 'uninstall*' } | Select-Object -First 1
$want = [regex]::Match($setup.Name, '_(\d+\.\d+\.\d+)_').Groups[1].Value
if ($exe.VersionInfo.ProductVersion -ne $want) { throw "Kurulamadi: kurulu surum $($exe.VersionInfo.ProductVersion), beklenen $want" }
"Kuruldu: $($exe.FullName) ($want)"
Start-Process $exe.FullName
Start-Sleep 4
'Baslangic kaydi: ' + (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name CalismaArkadasi -ErrorAction SilentlyContinue).CalismaArkadasi
if (Test-Path (Join-Path $data 'ilerleme.json.alindi')) { 'Ilerleme alindi.' }
