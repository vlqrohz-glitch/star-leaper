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

    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    # Wrap Phaser create and scene methods to log any exception
    $patch = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    window.__SCENE_ERRORS = [];
    const gs = window.game.scene.getScene('GameScene');
    const origCreate = gs.create.bind(gs);
    gs.create = function(...args) {
        try {
            return origCreate(...args);
        } catch (err) {
            window.__SCENE_ERRORS.push({ stage: 'create', message: err.message, stack: err.stack });
            throw err;
        }
    };
    const origInit = gs.init.bind(gs);
    gs.init = function(...args) {
        try {
            return origInit(...args);
        } catch (err) {
            window.__SCENE_ERRORS.push({ stage: 'init', message: err.message, stack: err.stack });
            throw err;
        }
    };
    return 'PATCHED';
})()
"@; returnByValue = $true }
    Write-Output "Patch: $patch"

    # Now restart to Sector 2 Sublevel 1
    $evalTest = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    try {
        const gs = window.game.scene.getScene('GameScene');
        gs.scene.restart({ levelIndex: 2, subLevel: 1, characterId: 'NOVA', skipTitle: true });
        return { queued: true };
    } catch (e) {
        return { error: e.message, stack: e.stack };
    }
})()
"@; returnByValue = $true }
    Write-Output "RESTART RESULT: $evalTest"

    Start-Sleep -Seconds 2

    $checkGs = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    try {
        const gs = window.game.scene.getScene('GameScene');
        return {
            levelIndex: gs.levelIndex,
            subLevel: gs.subLevel,
            active: gs.scene.isActive(),
            currentState: gs.uiSystem ? gs.uiSystem.currentState : null,
            errors: window.__SCENE_ERRORS || []
        };
    } catch (e) {
        return { error: e.message, stack: e.stack };
    }
})()
"@; returnByValue = $true }
    Write-Output "CHECK GS: $checkGs"

} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
