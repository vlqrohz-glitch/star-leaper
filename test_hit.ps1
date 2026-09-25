$port = 9222
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--window-size=1280,800",
    "about:blank"
) -PassThru

Start-Sleep -Milliseconds 800

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json"
    $wsUrl = ($tabs | Where-Object { $_.type -eq 'page' } | Select-Object -First 1).webSocketDebuggerUrl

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

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    # Start GameScene with skipTitle: true
    $evalStart = @"
(() => {
    const sm = window.game.scene;
    sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
    sm.start('GameScene', { levelIndex: 1, subLevel: 1, characterId: 'NOVA', skipTitle: true });
})()
"@
    Send-Cmd "Runtime.evaluate" @{ expression = $evalStart } | Out-Null

    Start-Sleep -Seconds 1

    # Teleport player to goal and scroll camera, then trigger goal reach
    $evalGoal = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.cameras.main.scrollX = gs.goal.x - 400;
    gs.handleGoalReached();
})()
"@
    Send-Cmd "Runtime.evaluate" @{ expression = $evalGoal } | Out-Null

    Start-Sleep -Milliseconds 800

    # Hit test check
    $evalHit = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const ui = gs.uiSystem;
    const container = ui.levelCompleteContainer;
    const cam = gs.cameras.main;
    
    // Set scrollFactor(0) on all container children
    container.list.forEach(c => {
        if (c.setScrollFactor) c.setScrollFactor(0);
    });

    const nextBtn = container.list.find(c => c.text && c.text.includes('NEXT SECTOR'));
    const nextBtnBg = container.list.find(c => c.type === 'Rectangle' && c.width === 230);
    
    // Test hit testing in Phaser InputManager
    // Screen coords of button center: (400 - 130, 225 + 88) = (270, 313)
    const hits = gs.input.manager.hitTest(
        { x: 270, y: 313 },
        container.list,
        cam
    );

    return {
        cameraScrollX: cam.scrollX,
        containerScrollFactorX: container.scrollFactorX,
        hitsCount: hits.length,
        hitDetails: hits.map(h => ({ type: h.type, text: h.text || null, x: h.x, y: h.y }))
    };
})()
"@
    $testHit = Send-Cmd "Runtime.evaluate" @{ expression = $evalHit; returnByValue = $true }
    Write-Output "HIT TEST WITH SCROLLFACTOR 0: $testHit"

    # Now simulate a real pointerdown on the canvas at (270, 313) using Input.dispatchMouseEvent
    # First find canvas bounding rect in browser
    $canvasRect = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const canvas = document.querySelector('#game-container canvas');
    const r = canvas.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
})()
"@; returnByValue = $true }
    Write-Output "CANVAS RECT: $canvasRect"

    $rect = ($canvasRect | ConvertFrom-Json).result.result.value
    $clickX = $rect.left + (270 * ($rect.width / 800))
    $clickY = $rect.top + (313 * ($rect.height / 450))

    Write-Output "Simulating mouse click at screen ($clickX, $clickY)..."
    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mousePressed"; x = $clickX; y = $clickY; button = "left"; clickCount = 1 } | Out-Null
    Start-Sleep -Milliseconds 100
    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mouseReleased"; x = $clickX; y = $clickY; button = "left"; clickCount = 1 } | Out-Null

    Start-Sleep -Seconds 1

    # Check if scene advanced!
    $checkAfter = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs ? gs.subLevel : null,
        levelIndex: gs ? gs.levelIndex : null,
        isLevelComplete: gs && gs.levelCompletionSystem ? gs.levelCompletionSystem.isLevelComplete() : null,
        currentState: gs && gs.uiSystem ? gs.uiSystem.currentState : null
    };
})()
"@; returnByValue = $true }
    Write-Output "STATE AFTER MOUSE CLICK: $checkAfter"

} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
