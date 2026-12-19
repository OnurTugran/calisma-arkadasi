# Shows what the installed app has saved: the XP-related numbers in its WebView localStorage (read only, copies first).
$src = Join-Path $env:LOCALAPPDATA 'local.calisma-arkadasi\EBWebView\Default\Local Storage\leveldb'
$tmp = Join-Path $PSScriptRoot 'veri-kopya'
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
Copy-Item -Recurse $src $tmp
Get-ChildItem $tmp -File | ForEach-Object {
  $t = [System.Text.Encoding]::Unicode.GetString([IO.File]::ReadAllBytes($_.FullName)) + [System.Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($_.FullName))
  [regex]::Matches($t, '"xp":\d+,"focusMin":\d+,"sessions":\d+|"patience":\d+,"focusSec":\d+|"block":\[[^\]]*\]|"allow":\[[^\]]*\]') | ForEach-Object { "$($_.Value)" }
} | Select-Object -Unique
Get-ChildItem $tmp -File | Select-Object Name, Length, LastWriteTime | Format-Table
Remove-Item -Recurse -Force $tmp
