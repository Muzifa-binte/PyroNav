Start-Sleep 5
$data = Invoke-RestMethod 'http://localhost:8000/api/v1/rooms'
$data.rooms | Select-Object room_id, current_hazard_level | Format-Table -AutoSize
