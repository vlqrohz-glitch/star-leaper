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
    Send-Cmd "Console.enable" @{} | Out-Null
    Send-Cmd "Runtime.enable" @{} | Out-Null
    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    window.__ERRORS = [];
    window.addEventListener('error', e => {
        window.__ERRORS.push({ message: e.message, filename: e.filename, lineno: e.lineno, stack: e.error ? e.error.stack : null });
    });
})()
"@ } | Out-Null
    Start-Sleep -Milliseconds 200

    # Switch GameScene to levelIndex: 1, subLevel: 10
    $startRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.scene.restart({ levelIndex: 1, subLevel: 10, characterId: 'NOVA', skipTitle: true });
    return 'RESTARTED_SUB10';
})()
"@; returnByValue = $true }
    Write-Output "Start Sublevel 10: $startRes"
    Start-Sleep -Seconds 2

    $checkSub10 = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        subLevel: gs.subLevel,
        hasBoss: !!gs.boss,
        bossHp: gs.boss ? gs.boss.currentHealth : null
    };
})()
"@; returnByValue = $true }
    Write-Output "Sublevel 10 state before defeat: $checkSub10"

    # Defeat boss, reach goal, then call handleStartInput
    $advRes = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    try {
        const gs = window.game.scene.getScene('GameScene');
        if (gs.boss) {
            gs.boss.defeat();
        }
        gs.player.setPosition(gs.goal.x, gs.goal.y);
        gs.handleGoalReached();
        
        const isComplete = gs.levelCompletionSystem.isLevelComplete();
        const subBefore = gs.subLevel;
        const lvlBefore = gs.levelIndex;
        
        gs.handleStartInput();
        
        return {
            isComplete: isComplete,
            subBefore: subBefore,
            lvlBefore: lvlBefore
        };
    } catch (e) {
        return { error: e.message, stack: e.stack };
    }
})()
"@; returnByValue = $true }
    Write-Output "Defeated and Advanced: $advRes"
    Start-Sleep -Seconds 3

    # Check state
    $checkState = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        levelIndex: gs.levelIndex,
        subLevel: gs.subLevel,
        isLevelComplete: gs.levelCompletionSystem.isLevelComplete(),
        currentState: gs.uiSystem.currentState,
        overlayVisible: gs.uiSystem.levelCompleteContainer.visible,
        errors: window.__ERRORS || []
    };
})()
"@; returnByValue = $true }
    Write-Output "State after boss advance: $checkState"

} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
