$port = 9222
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1280,720",
    "about:blank"
) -PassThru

Start-Sleep -Milliseconds 800

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json"
    $targetTab = $tabs | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
    $wsUrl = $targetTab.webSocketDebuggerUrl

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $ct = New-Object System.Threading.CancellationToken
    $ws.ConnectAsync([uri]$wsUrl, $ct).Wait()

    $msgId = 0
    function Send-Cmd($method, $params) {
        $script:msgId++
        $payload = @{ id = $script:msgId; method = $method; params = $params } | ConvertTo-Json -Depth 10 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
        $segment = New-Object System.ArraySegment[byte] -ArgumentList @(,$bytes)
        $ws.SendAsync($segment, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait()

        $ms = New-Object System.IO.MemoryStream
        $buffer = New-Object byte[] 65536
        $rcvSegment = New-Object System.ArraySegment[byte] -ArgumentList @(,$buffer)

        do {
            $t = $ws.ReceiveAsync($rcvSegment, $ct)
            $t.Wait()
            $ms.Write($buffer, 0, $t.Result.Count)
        } while (-not $t.Result.EndOfMessage)

        return [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
    }

    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null
    
    # Wait for window.game to exist
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "typeof window.game !== 'undefined' && window.game !== null" }
        if ($check -match '"value":true') {
            $ready = $true
            break
        }
    }
    Write-Output "GAME READY: $ready"

    $evalScript1 = "(() => { try { const el = document.getElementById('game-loading-indicator'); if (el) el.remove(); const game = window.game; if (!game) return 'NO_GAME_INSTANCE'; const active = game.scene.getScenes(true).map(s => s.scene.key); game.scene.start('GameScene', { levelIndex: 6, subLevel: 10, characterId: 'NOVA' }); return JSON.stringify({ activeBefore: active, status: 'started' }); } catch (err) { return 'ERROR: ' + err.message + '\n' + err.stack; } })()"
    $evalRes = Send-Cmd "Runtime.evaluate" @{ expression = $evalScript1 }
    Write-Output "EVAL RESULT: $evalRes"

    Start-Sleep -Seconds 2

    $evalScript2 = "(() => { try { const gs = window.game.scene.getScene('GameScene'); if (!gs) return 'NO_GAMESCENE'; return JSON.stringify({ active: gs.scene.isActive(), bossActive: !!gs.boss, bossName: gs.boss ? gs.boss.bossName : null, bossHealth: gs.boss ? gs.boss.health : null, bossMaxHealth: gs.boss ? gs.boss.maxHealth : null, playerActive: !!gs.player, platformsCount: gs.platforms ? gs.platforms.getChildren().length : 0 }); } catch (err) { return 'ERROR2: ' + err.message + '\n' + err.stack; } })()"
    $evalRes2 = Send-Cmd "Runtime.evaluate" @{ expression = $evalScript2 }
    Write-Output "GAMESCENE STATUS: $evalRes2"

    # Also capture screenshot
    $ssRes = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson = $ssRes | ConvertFrom-Json
    if ($ssJson.result -and $ssJson.result.data) {
        $outFile = "c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\boss_3000hp_battle_verified.png"
        [IO.File]::WriteAllBytes($outFile, [Convert]::FromBase64String($ssJson.result.data))
        Write-Output "SCREENSHOT SAVED: $outFile"
    }

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
