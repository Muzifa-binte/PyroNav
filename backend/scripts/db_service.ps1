Get-Service | Where-Object { $_.Name -like '*sql*' -or $_.Name -like '*pg*' } | Format-Table Name, Status, DisplayName -AutoSize
Write-Host '---'
Get-Process | Where-Object { $_.ProcessName -like '*postgres*' } | Format-Table Id, ProcessName -AutoSize
Write-Host '--- listening 5432 ---'
Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue | Format-Table LocalAddress, LocalPort, OwningProcess
