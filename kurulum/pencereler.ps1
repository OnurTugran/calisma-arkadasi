# The window titles the app classifies (process name and main window title), for checking the study and block lists.
Get-Process | Where-Object { $_.MainWindowTitle } | Select-Object ProcessName, MainWindowTitle | Format-Table -AutoSize -Wrap
