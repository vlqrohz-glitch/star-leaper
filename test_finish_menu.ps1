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
    Send-Cmd "Console.enable" @{} | Out-Null
    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    # Start GameScene
    Send-Cmd "Runtime.evaluate" @{ expression = "window.openGameTab('mission');" } | Out-Null
    Start-Sleep -Seconds 1

    # Trigger goal reach to open Finish Menu
    $finishRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const gs = window.game.scene.getScene('GameScene');
            if (!gs) return 'NO_GAMESCENE';
            gs.handleGoalReached();
            return {
                isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
                isOverlayActive: gs.uiSystem.isLevelCompleteActive(),
                containerVisible: gs.uiSystem.levelCompleteContainer.visible,
                currentState: gs.uiSystem.currentState
            };
        })()
"@; returnByValue = $true }
    Write-Output "FINISH MENU OPENED: $finishRes"

    Start-Sleep -Seconds 1

    # Capture screenshot of the Finish Menu
    $ss1 = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson1 = $ss1 | ConvertFrom-Json
    if ($ssJson1.result -and $ssJson1.result.data) {
        [IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\finish_menu_open.png", [Convert]::FromBase64String($ssJson1.result.data))
        Write-Output "SAVED finish_menu_open.png"
    }

    # Now attempt to advance by simulating Enter key / handleStartInput
    $advanceRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            try {
                const gs = window.game.scene.getScene('GameScene');
                if (!gs) return 'NO_GAMESCENE';
                
                // Try calling handleStartInput as ENTER or clicking next button does
                gs.handleStartInput();
                return {
                    status: 'advance_called',
                    newSubLevel: gs.subLevel,
                    newLevelIndex: gs.levelIndex
                };
            } catch (err) {
                return { error: err.message, stack: err.stack };
            }
        })()
"@; returnByValue = $true }
    Write-Output "ADVANCE RESULT: $advanceRes"

    Start-Sleep -Seconds 2

    # Check state after advance
    $afterRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const sm = window.game.scene;
            const activeScenes = sm.getScenes(true).map(s => s.scene.key);
            const gs = sm.getScene('GameScene');
            return {
                activeScenes: activeScenes,
                gsExists: !!gs,
                subLevel: gs ? gs.subLevel : null,
                levelIndex: gs ? gs.levelIndex : null,
                isLevelComplete: gs && gs.levelCompletionSystem ? gs.levelCompletionSystem.isLevelComplete() : null,
                isOverlayActive: gs && gs.uiSystem ? gs.uiSystem.isLevelCompleteActive() : null,
                currentState: gs && gs.uiSystem ? gs.uiSystem.currentState : null,
                titleVisible: gs && gs.uiSystem && gs.uiSystem.titleContainer ? gs.uiSystem.titleContainer.visible : null
            };
        })()
"@; returnByValue = $true }
    Write-Output "AFTER ADVANCE STATE: $afterRes"

    # Capture screenshot after advance
    $ss2 = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson2 = $ss2 | ConvertFrom-Json
    if ($ssJson2.result -and $ssJson2.result.data) {
        [IO.File]::WriteAllBytes("c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\finish_menu_after_advance.png", [Convert]::FromBase64String($ssJson2.result.data))
        Write-Output "SAVED finish_menu_after_advance.png"
    }

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
