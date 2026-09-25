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

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    # Start GameScene with skipTitle: true so we are in GAMEPLAY state
    Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const sm = window.game.scene;
            sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
            sm.start('GameScene', { levelIndex: 1, subLevel: 1, characterId: 'NOVA', skipTitle: true });
        })()
"@ } | Out-Null

    Start-Sleep -Seconds 1

    # Now verify GameScene is in GAMEPLAY
    $state1 = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const gs = window.game.scene.getScene('GameScene');
            return {
                active: gs.scene.isActive(),
                currentState: gs.uiSystem.currentState,
                isTitleActive: gs.uiSystem.isTitleActive(),
                isGameOver: gs.isGameOver,
                playerLifeState: gs.player.lifeState
            };
        })()
"@; returnByValue = $true }
    Write-Output "GAME STATE: $state1"

    # Reach goal
    $goalRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const gs = window.game.scene.getScene('GameScene');
            gs.handleGoalReached();
            return {
                isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
                currentState: gs.uiSystem.currentState,
                levelCompleteContainerVisible: gs.uiSystem.levelCompleteContainer.visible,
                alpha: gs.uiSystem.levelCompleteContainer.alpha
            };
        })()
"@; returnByValue = $true }
    Write-Output "GOAL REACHED: $goalRes"

    Start-Sleep -Seconds 1

    # Now simulate pressing ENTER or calling handleStartInput to advance!
    $advanceRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            try {
                const gs = window.game.scene.getScene('GameScene');
                gs.handleStartInput();
                return { advanced: true };
            } catch (err) {
                return { error: err.message, stack: err.stack };
            }
        })()
"@; returnByValue = $true }
    Write-Output "ADVANCE CALLED: $advanceRes"

    # Wait for restart
    Start-Sleep -Seconds 2

    # Check state after restart
    $stateAfter = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            try {
                const sm = window.game.scene;
                const active = sm.getScenes(true).map(s => s.scene.key);
                const gs = sm.getScene('GameScene');
                return {
                    activeScenes: active,
                    levelIndex: gs ? gs.levelIndex : null,
                    subLevel: gs ? gs.subLevel : null,
                    currentState: gs && gs.uiSystem ? gs.uiSystem.currentState : null,
                    isLevelComplete: gs && gs.levelCompletionSystem ? gs.levelCompletionSystem.isLevelComplete() : null,
                    levelCompleteVisible: gs && gs.uiSystem && gs.uiSystem.levelCompleteContainer ? gs.uiSystem.levelCompleteContainer.visible : null,
                    titleVisible: gs && gs.uiSystem && gs.uiSystem.titleContainer ? gs.uiSystem.titleContainer.visible : null,
                    playerActive: !!(gs && gs.player && gs.player.active),
                    playerLifeState: gs && gs.player ? gs.player.lifeState : null
                };
            } catch (err) {
                return { error: err.message, stack: err.stack };
            }
        })()
"@; returnByValue = $true }
    Write-Output "AFTER RESTART: $stateAfter"

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
