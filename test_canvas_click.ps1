$port = 9222
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1280,800",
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
        $body = @{ id = $script:msgId; method = $method; params = $params } | ConvertTo-Json -Depth 10 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
        $segment = New-Object System.ArraySegment[byte] -ArgumentList @(,$bytes)
        $ws.SendAsync($segment, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait()

        $buffer = New-Object byte[] 65536
        while ($true) {
            $ms = New-Object System.IO.MemoryStream
            do {
                $t = $ws.ReceiveAsync([System.ArraySegment[byte]]::new($buffer), $ct)
                $t.Wait()
                $ms.Write($buffer, 0, $t.Result.Count)
            } while (-not $t.Result.EndOfMessage)
            $str = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
            $json = ConvertFrom-Json $str -ErrorAction SilentlyContinue
            if ($json -and $json.id -eq $script:msgId) {
                return $str
            }
        }
    }

    Send-Cmd "Page.enable" @{} | Out-Null
    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null
    
    # Wait for game to be booted
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    # Dismiss loading screen if present
    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 500

    # Start ShopScene to test clicking category tabs
    Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const sm = window.game.scene;
            sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
            sm.start('ShopScene', { activeTab: 'OUTFITS' });
        })()
"@ } | Out-Null

    Start-Sleep -Seconds 1

    # Check active category before click
    $catBefore = Send-Cmd "Runtime.evaluate" @{ expression = "window.game.scene.getScene('ShopScene').currentCategory" }
    Write-Output "SHOP CATEGORY BEFORE: $catBefore"

    # Simulate mouse click on Tab 2 (WEAPONS) in ShopScene
    # In ShopScene: tabButtons[1] is WEAPONS. Let's see if pointerdown works or dispatching pointer event
    $clickRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const ss = window.game.scene.getScene('ShopScene');
            if (!ss) return 'NO_SHOPSCENE';
            const tabBtn = ss.tabButtons[1]; // WEAPONS tab
            if (!tabBtn) return 'NO_TAB_BTN';
            
            // Trigger pointerdown on the tab button
            tabBtn.bg.emit('pointerdown');
            return 'SWITCHED_TO: ' + ss.currentCategory;
        })()
"@ }
    Write-Output "CLICK TAB 2 RESULT: $clickRes"

    # Also test actual mouse click on canvas via Input.dispatchMouseEvent at tab 2 coordinates
    $canvasBox = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const canvas = document.querySelector('#game-container canvas');
            if (!canvas) return null;
            const r = canvas.getBoundingClientRect();
            // In ShopScene: tab 2 is at center-ish top (x: approx 335, y: 74 in 800x450 coords)
            const ss = window.game.scene.getScene('ShopScene');
            const tb = ss.tabButtons[2]; // PERKS tab
            const screenX = r.left + (tb.bg.x / 800) * r.width;
            const screenY = r.top + (tb.bg.y / 450) * r.height;
            return { x: screenX, y: screenY, width: r.width, height: r.height };
        })()
"@; returnByValue = $true }
    Write-Output "CANVAS BOX: $canvasBox"

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
