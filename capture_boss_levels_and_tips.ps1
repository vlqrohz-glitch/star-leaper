# capture_boss_levels_and_tips.ps1
$port = Get-Random -Minimum 9400 -Maximum 9800
$tempDir = Join-Path $env:TEMP ("chrome_boss_" + (Get-Random))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$chromeArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--remote-debugging-port=$port",
    "--window-size=1280,720",
    "http://127.0.0.1:8080/"
)

$chrome = Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList $chromeArgs -PassThru
Start-Sleep -Milliseconds 1200

function Send-Cdp($ws, $cts, $id, $method, $params) {
    $req = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Compress -Depth 10
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($req)
    $ws.SendAsync([System.ArraySegment[byte]]::new($bytes), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()
    
    $buf = [byte[]]::new(4194304)
    $ms = New-Object System.IO.MemoryStream
    do {
        $r = $ws.ReceiveAsync([System.ArraySegment[byte]]::new($buf), $cts.Token).Result
        $ms.Write($buf, 0, $r.Count)
    } while (-not $r.EndOfMessage)
    
    return ConvertFrom-Json ([System.Text.Encoding]::UTF8.GetString($ms.ToArray()))
}

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json" -TimeoutSec 5
    $tab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    $wsUri = [System.Uri]$tab.webSocketDebuggerUrl
    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(15000)
    $ws.ConnectAsync($wsUri, $cts.Token).Wait()

    # 1. Capture Loading Screen with Tips
    Start-Sleep -Milliseconds 400
    $shot1 = Send-Cdp $ws $cts 1 "Page.captureScreenshot" @{ format = "png" }
    if ($shot1.result.data) {
        [System.IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\loading_screen_with_tips.png", [System.Convert]::FromBase64String($shot1.result.data))
        Write-Host "[SUCCESS] Captured loading_screen_with_tips.png"
    }

    # Dismiss loading screen if still present
    Send-Cdp $ws $cts 2 "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" }
    Start-Sleep -Milliseconds 600

    # 2. Open Level Select Scene and Capture
    Send-Cdp $ws $cts 3 "Runtime.evaluate" @{ expression = "if (window.game && window.game.scene) { window.game.scene.start('LevelSelectScene', { characterId: 'NOVA' }); }" }
    Start-Sleep -Milliseconds 800

    $shot2 = Send-Cdp $ws $cts 4 "Page.captureScreenshot" @{ format = "png" }
    if ($shot2.result.data) {
        [System.IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\level_select_all_stages.png", [System.Convert]::FromBase64String($shot2.result.data))
        Write-Host "[SUCCESS] Captured level_select_all_stages.png"
    }

    # 3. Launch Final Boss Arena (Sector 6 Stage 10: 3000 HP Final Boss)
    Send-Cdp $ws $cts 5 "Runtime.evaluate" @{ expression = "if (window.game && window.game.scene) { window.game.scene.start('GameScene', { levelIndex: 6, subLevel: 10, characterId: 'NOVA' }); }" }
    Start-Sleep -Milliseconds 600
    # Dismiss title screen in game scene
    Send-Cdp $ws $cts 6 "Runtime.evaluate" @{ expression = "const gs = window.game.scene.getScene('GameScene'); if (gs && gs.handleStartInput) gs.handleStartInput();" }
    Start-Sleep -Milliseconds 800

    # Fire a shot at the boss to verify 50-200 damage popup
    Send-Cdp $ws $cts 7 "Runtime.evaluate" @{ expression = "const gs = window.game.scene.getScene('GameScene'); if (gs && gs.boss) { gs.handlePlayerAttack(); }" }
    Start-Sleep -Milliseconds 400

    $shot3 = Send-Cdp $ws $cts 8 "Page.captureScreenshot" @{ format = "png" }
    if ($shot3.result.data) {
        [System.IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\final_boss_3000hp_arena.png", [System.Convert]::FromBase64String($shot3.result.data))
        Write-Host "[SUCCESS] Captured final_boss_3000hp_arena.png"
    }

    # Check boss health and damage in console
    $diag = Send-Cdp $ws $cts 9 "Runtime.evaluate" @{ expression = "const gs = window.game.scene.getScene('GameScene'); ({ isBossLevel: gs.levelData.isBossLevel, bossActive: Boolean(gs.boss), bossHp: gs.boss ? gs.boss.currentHealth : null, bossMaxHp: gs.boss ? gs.boss.maxHealth : null, bossName: gs.boss ? gs.boss.config.name : null });" ; returnByValue = $true }
    Write-Host "Diagnostic Output:" ($diag.result.value | ConvertTo-Json -Compress)

} finally {
    if ($chrome) { Stop-Process -Id $chrome.Id -Force }
    Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
