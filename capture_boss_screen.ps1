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

        $buffer = New-Object byte[] 2097152
        $rcvSegment = New-Object System.ArraySegment[byte] -ArgumentList @(,$buffer)
        $res = $ws.ReceiveAsync($rcvSegment, $ct)
        $res.Wait()
        return [System.Text.Encoding]::UTF8.GetString($buffer, 0, $res.Result.Count)
    }

    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null
    Start-Sleep -Seconds 2

    # Dismiss tips overlay if present
    Send-Cmd "Runtime.evaluate" @{ expression = "const b = document.getElementById('btn-dismiss-tips'); if (b) b.click();" } | Out-Null
    Start-Sleep -Milliseconds 500

    # Launch into Sector 6 Stage 10
    Send-Cmd "Runtime.evaluate" @{ expression = "window.game.scene.stop('TitleScene'); window.game.scene.stop('LevelSelectScene'); window.game.scene.start('GameScene', { sector: 6, level: 10, currentHealth: 100 });" } | Out-Null
    Start-Sleep -Seconds 2

    $ssRes = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson = $ssRes | ConvertFrom-Json
    if ($ssJson.result -and $ssJson.result.data) {
        $outFile = "c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\boss_3000hp_active_arena.png"
        [IO.File]::WriteAllBytes($outFile, [Convert]::FromBase64String($ssJson.result.data))
        Write-Output "SAVED_BOSS_SCREENSHOT: $outFile"
    }

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
