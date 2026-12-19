# Shows what the genre guess heard (app.js logMusic): per song, bass/mid/high shares, its feel (bass punch, highs punch,
# kicks a second; older rows: tempo) and the kind it picked.
# Read only: copies the installed app's WebView localStorage first, like veri-bak.ps1. Output also goes to muzik-log.txt here.
$src = Join-Path $env:LOCALAPPDATA 'local.calisma-arkadasi\EBWebView\Default\Local Storage\leveldb'
$tmp = Join-Path $PSScriptRoot 'veri-kopya'
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
Copy-Item -Recurse $src $tmp
$rows = Get-ChildItem $tmp -File | ForEach-Object {
  $b = [IO.File]::ReadAllBytes($_.FullName)
  $t = [System.Text.Encoding]::Unicode.GetString($b) + [System.Text.Encoding]::UTF8.GetString($b)
  [regex]::Matches($t, '\{"t":"[^"]*","s":\[[^\]]*\],[^{}]*?"k":"\w+"\}') | ForEach-Object { $_.Value }
} | Select-Object -Unique
Remove-Item -Recurse -Force $tmp
$out = Join-Path $PSScriptRoot 'muzik-log.txt'
$rows | Set-Content -Encoding utf8 $out
"$($rows.Count) kayit -> $out"
