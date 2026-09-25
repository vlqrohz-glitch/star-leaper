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

    Write-Output "=== TEST 1: Advance by clicking 'NEXT SECTOR' button on Canvas ==="
    # Start GameScene in Sublevel 1
    $evalStart = @"
(() => {
    const sm = window.game.scene;
    sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
    sm.start('GameScene', { levelIndex: 1, subLevel: 1, characterId: 'NOVA', skipTitle: true });
})()
"@
    Send-Cmd "Runtime.evaluate" @{ expression = $evalStart } | Out-Null
    Start-Sleep -Seconds 1

    # Reach goal at end of level (scrolled camera)
    $evalReachGoal = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.cameras.main.scrollX = gs.goal.x - 400;
    gs.handleGoalReached();
    return {
        levelComplete: gs.levelCompletionSystem.isLevelComplete(),
        uiActive: gs.uiSystem.isLevelCompleteActive(),
        camScrollX: gs.cameras.main.scrollX
    };
})()
"@
    $resGoal = Send-Cmd "Runtime.evaluate" @{ expression = $evalReachGoal; returnByValue = $true }
    Write-Output "Goal reached: $resGoal"

    # Click Next Sector Button via browser mouse click
    $canvasRect = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const canvas = document.querySelector('#game-container canvas');
    const r = canvas.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
})()
"@; returnByValue = $true }
    $rect = ($canvasRect | ConvertFrom-Json).result.result.value
    # Button is at container (400, 225) + offset (-130, 88) = (270, 313) in 800x450 canvas
    $clickX = $rect.left + (270 * ($rect.width / 800))
    $clickY = $rect.top + (313 * ($rect.height / 450))

    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mousePressed"; x = $clickX; y = $clickY; button = "left"; clickCount = 1 } | Out-Null
    Start-Sleep -Milliseconds 100
    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mouseReleased"; x = $clickX; y = $clickY; button = "left"; clickCount = 1 } | Out-Null

    Start-Sleep -Seconds 1

    $stateAfterClick = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs.subLevel,
        levelIndex: gs.levelIndex,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState,
        overlayVisible: gs.uiSystem.levelCompleteContainer.visible
    };
})()
"@; returnByValue = $true }
    Write-Output "State after Next button click: $stateAfterClick"

    Write-Output "=== TEST 2: Advance by tapping anywhere on screen (scrim tap) ==="
    # Sublevel is now 2. Trigger goal reach again
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.cameras.main.scrollX = gs.goal.x - 400;
    gs.handleGoalReached();
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 600

    # Tap on canvas at (100, 100) - outside any buttons
    $tapX = $rect.left + (100 * ($rect.width / 800))
    $tapY = $rect.top + (100 * ($rect.height / 450))
    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mousePressed"; x = $tapX; y = $tapY; button = "left"; clickCount = 1 } | Out-Null
    Start-Sleep -Milliseconds 100
    Send-Cmd "Input.dispatchMouseEvent" @{ type = "mouseReleased"; x = $tapX; y = $tapY; button = "left"; clickCount = 1 } | Out-Null

    Start-Sleep -Seconds 1

    $stateAfterTap = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs.subLevel,
        levelIndex: gs.levelIndex,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState,
        overlayVisible: gs.uiSystem.levelCompleteContainer.visible
    };
})()
"@; returnByValue = $true }
    Write-Output "State after screen tap: $stateAfterTap"

    Write-Output "=== TEST 3: Advance by pressing ENTER key ==="
    # Sublevel is now 3. Trigger goal reach again
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.cameras.main.scrollX = gs.goal.x - 400;
    gs.handleGoalReached();
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 600

    # Simulate ENTER key press
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.startKeyEnter.emit('down');
})()
"@ } | Out-Null

    Start-Sleep -Seconds 1

    $stateAfterEnter = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs.subLevel,
        levelIndex: gs.levelIndex,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState
    };
})()
"@; returnByValue = $true }
    Write-Output "State after ENTER key: $stateAfterEnter"

    Write-Output "=== TEST 4: Advance by pressing SPACE key ==="
    # Sublevel is now 4. Trigger goal reach again
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.cameras.main.scrollX = gs.goal.x - 400;
    gs.handleGoalReached();
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 600

    # Simulate SPACE key press
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.startKeySpace.emit('down');
})()
"@ } | Out-Null

    Start-Sleep -Seconds 1

    $stateAfterSpace = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs.subLevel,
        levelIndex: gs.levelIndex,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState
    };
})()
"@; returnByValue = $true }
    Write-Output "State after SPACE key: $stateAfterSpace"

    Write-Output "=== TEST 5: Boss Level 10 Completion -> Advance to Sector 2 ==="
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.scene.restart({ levelIndex: 1, subLevel: 10, characterId: 'NOVA', skipTitle: true });
})()
"@ } | Out-Null
    Start-Sleep -Seconds 2

    # Defeat boss
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    if (gs.boss) {
        gs.boss.defeat();
    }
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 400

    # Reach goal (which is now activated)
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(gs.goal.x, gs.goal.y);
    gs.handleGoalReached();
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 600

    # Advance to next sector via handleStartInput (as Enter or Next Sector button does)
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.handleStartInput();
})()
"@ } | Out-Null
    Start-Sleep -Seconds 2

    $stateAfterBoss = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        levelIndex: gs.levelIndex,
        subLevel: gs.subLevel,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState,
        overlayVisible: gs.uiSystem.levelCompleteContainer.visible
    };
})()
"@; returnByValue = $true }
    Write-Output "State after Boss Clear advance: $stateAfterBoss"

    # Take screenshot of clean gameplay after advance
    $ss = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson = $ss | ConvertFrom-Json
    if ($ssJson.result -and $ssJson.result.data) {
        [IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\finish_menu_verification.png", [Convert]::FromBase64String($ssJson.result.data))
        Write-Output "SAVED finish_menu_verification.png"
    }

} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
