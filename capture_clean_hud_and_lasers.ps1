# capture_clean_hud_and_lasers.ps1
$ErrorActionPreference = "Stop"

$root = $PSScriptRoot
if (-not $root) { $root = Get-Location }

$serverUrl = "http://127.0.0.1:8080/"
$debugPort = 9260
$tempDir = Join-Path $env:TEMP ("starleaper_laser_" + (Get-Random))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chromePath)) {
    $chromePath = (Get-Command chrome.exe -ErrorAction SilentlyContinue).Source
}

$chromeArgs = @(
    "--headless=new",
    "--remote-debugging-port=$debugPort",
    "--user-data-dir=$tempDir",
    "--window-size=1100,750",
    "--no-first-run",
    "--no-default-browser-check",
    $serverUrl
)

$chromeProc = Start-Process $chromePath -ArgumentList $chromeArgs -PassThru
Start-Sleep -Seconds 3

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$debugPort/json" -TimeoutSec 5
    $pageTab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    Write-Host "[OK] Connected to browser tab: $($pageTab.title)" -ForegroundColor Green

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(60000)
    $ws.ConnectAsync([System.Uri]$pageTab.webSocketDebuggerUrl, $cts.Token).Wait()

    $script:msgId = 0
    function Send-CDP($method, $params = @{}) {
        $script:msgId++
        $body = @{
            id = $script:msgId
            method = $method
            params = $params
        } | ConvertTo-Json -Compress -Depth 10
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
        $ws.SendAsync([System.ArraySegment[byte]]::new($bytes), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()

        $buffer = [byte[]]::new(2097152)
        while ($true) {
            $ms = New-Object System.IO.MemoryStream
            do {
                $res = $ws.ReceiveAsync([System.ArraySegment[byte]]::new($buffer), $cts.Token).Result
                $ms.Write($buffer, 0, $res.Count)
            } while (-not $res.EndOfMessage)
            $str = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
            $json = ConvertFrom-Json $str -ErrorAction SilentlyContinue
            if ($json -and $json.id -eq $script:msgId) {
                return $json
            }
        }
    }

    Send-CDP "Runtime.enable" | Out-Null
    Send-CDP "Page.enable" | Out-Null

    function Eval-JS($expr) {
        $res = Send-CDP "Runtime.evaluate" @{ expression = $expr; returnByValue = $true }
        if ($res.result.exceptionDetails) {
            Write-Warning "JS Error: $($res.result.exceptionDetails.exception.description)"
        }
        return $res.result.value
    }

    function Capture-Screenshot($path) {
        $res = Send-CDP "Page.captureScreenshot" @{ format = "png" }
        $bytes = [System.Convert]::FromBase64String($res.result.data)
        [System.IO.File]::WriteAllBytes($path, $bytes)
        Write-Host "[SAVED] Screenshot -> $path" -ForegroundColor Green
    }

    Start-Sleep -Seconds 2

    # Start gameplay and dismiss title screen
    Eval-JS @"
    (() => {
        const g = window.game;
        if (!g) return;
        const s = g.scene.getScene('GameScene');
        if (s) {
            s.scene.restart({ levelIndex: 1, subLevel: 1, characterId: 'orion' });
        }
    })();
"@
    Start-Sleep -Milliseconds 1600

    Eval-JS @"
    (() => {
        const g = window.game;
        if (!g) return;
        const s = g.scene.getScene('GameScene');
        if (s && s.uiSystem) {
            if (s.uiSystem.titleContainer) {
                s.uiSystem.titleContainer.setVisible(false);
                s.uiSystem.titleContainer.setAlpha(0);
            }
            s.uiSystem.currentState = 'GAMEPLAY';
            s.uiSystem.showGameplayHUD();
        }
    })();
"@
    Start-Sleep -Milliseconds 800

    $artDir = "C:\Users\muiz.hameed\.gemini\antigravity-ide\brain\7c3ac629-aa5b-4226-bf12-778eb035308f"

    # 1. Capture clean gameplay HUD (no debug overlay, crystals placed on platforms)
    $cleanHudShot = Join-Path $artDir "clean_gameplay_hud.png"
    Capture-Screenshot $cleanHudShot
    Copy-Item $cleanHudShot (Join-Path $root "clean_gameplay_hud.png") -Force

    # 2. Fire gun: capture brass shell casing ejection, starburst muzzle blast, and bullet tracer
    Eval-JS @"
    (() => {
        const g = window.game;
        if (!g) return;
        const s = g.scene.getScene('GameScene');
        if (s && s.player) {
            s.player.setWeapon('REVOLVER');
            s.player.attack();
        }
    })();
"@
    Start-Sleep -Milliseconds 45

    $gunShot = Join-Path $artDir "gun_combat_action.png"
    Capture-Screenshot $gunShot
    Copy-Item $gunShot (Join-Path $root "gun_combat_action.png") -Force

    $laserShot = Join-Path $artDir "horizontal_laser_combat.png"
    Capture-Screenshot $laserShot
    Copy-Item $laserShot (Join-Path $root "horizontal_laser_combat.png") -Force

} finally {
    if ($chromeProc -and -not $chromeProc.HasExited) {
        Stop-Process -Id $chromeProc.Id -Force -ErrorAction SilentlyContinue
    }
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
