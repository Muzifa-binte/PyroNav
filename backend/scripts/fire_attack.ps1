param([string]$Attack = "spoof")
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$body = @{ attack = $Attack } | ConvertTo-Json -Compress
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body $body -Uri "http://localhost:8000/api/v1/system/simulate/attack" | ConvertTo-Json
