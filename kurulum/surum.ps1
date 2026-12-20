# Which version is installed, which copies are running, and the last build (read only).
$exe = Join-Path $env:LOCALAPPDATA 'Calisma Arkadasi\calisma-arkadasi.exe'
$i = Get-Item $exe
"Kurulu:   $($i.VersionInfo.ProductVersion)  ($($i.LastWriteTime), $($i.Length) bayt)"
$b = Get-Item (Join-Path $env:TEMP 'ca-target\release\calisma-arkadasi.exe') -ErrorAction SilentlyContinue
if ($b) { "Son derleme: $($b.VersionInfo.ProductVersion)  ($($b.LastWriteTime), $($b.Length) bayt)" }
Get-Process calisma-arkadasi -ErrorAction SilentlyContinue | ForEach-Object { "Calisan: pid $($_.Id)  $($_.Path)  basladi $($_.StartTime)" }
