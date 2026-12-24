Set-Location "C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara"
"START:$(Get-Date -Format o)" | Out-File "C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\agy-download.log"
Get-Content -Raw "C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\00-brief\PROMPT-APP-DOWNLOAD-AGY.txt" | & "C:\Users\soeadeboee\AppData\Local\agy\bin\agy.exe" --model gemini-4-hydrogen-high --dangerously-skip-permissions --effort high *>> "C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\agy-download.log"
"EXIT:$LASTEXITCODE $(Get-Date -Format o)" | Out-File -Append "C:\Users\soeadeboee\Projects\web3\2026-12-23\glancara\05-app\agy-download.log"
