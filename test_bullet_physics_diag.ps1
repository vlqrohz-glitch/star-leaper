# test_bullet_physics_diag.ps1
$ErrorActionPreference = "Stop"
$serverUrl = "http://127.0.0.1:8080/"
$debugPort = 9272
$tempDir = Join-Path $env:TEMP ("starleaper_diag2_" + (Get-Random))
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

    function Eval-JS($expr) {
        $res = Send-CDP "Runtime.evaluate" @{ expression = $expr; returnByValue = $true }
        if ($res.result.exceptionDetails) {
            Write-Warning "JS Error: $($res.result.exceptionDetails.exception.description)"
        }
        return $res.result.result.value
    }

    Start-Sleep -Seconds 2

    # Dismiss title screen and enter gameplay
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
    Start-Sleep -Milliseconds 600

    # 1. Test Facing Right + Shoot
    $resRight = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'right';
        p.setFlipX(false);
        p.attackCooldown = 0;
        p.attack();
        const bullets = s.playerProjectiles ? s.playerProjectiles.getChildren() : [];
        const b = bullets[bullets.length - 1];
        if (!b) return { error: 'no bullet' };
        return {
            playerX: p.x,
            playerY: p.y,
            facing: p.getFacing(),
            facingDir: p.getFacingDirection(),
            flipX: p.flipX,
            bulletX: b.x,
            bulletY: b.y,
            bulletDir: b.dir,
            vx: b.body.velocity.x,
            vy: b.body.velocity.y,
            allowGravity: b.body.allowGravity,
            bodyGravityY: b.body.gravity.y,
            worldGravityY: s.physics.world.gravity.y
        };
    })();
"@
    Write-Host "Facing Right Shoot Result: $(ConvertTo-Json $resRight)"

    # Wait 100ms
    Start-Sleep -Milliseconds 100

    $resRightAfter = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const bullets = s.playerProjectiles ? s.playerProjectiles.getChildren() : [];
        const b = bullets[bullets.length - 1];
        if (!b) return { destroyed: true };
        return {
            bulletX: b.x,
            bulletY: b.y,
            vx: b.body.velocity.x,
            vy: b.body.velocity.y
        };
    })();
"@
    Write-Host "Right Bullet After 100ms: $(ConvertTo-Json $resRightAfter)"

    # 2. Test Facing Left + Shoot
    $resLeft = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'left';
        p.setFlipX(true);
        p.attackCooldown = 0;
        p.attack();
        const bullets = s.playerProjectiles ? s.playerProjectiles.getChildren() : [];
        const b = bullets[bullets.length - 1];
        if (!b) return { error: 'no bullet' };
        return {
            playerX: p.x,
            playerY: p.y,
            facing: p.getFacing(),
            facingDir: p.getFacingDirection(),
            flipX: p.flipX,
            bulletX: b.x,
            bulletY: b.y,
            bulletDir: b.dir,
            vx: b.body.velocity.x,
            vy: b.body.velocity.y,
            allowGravity: b.body.allowGravity
        };
    })();
"@
    Write-Host "Facing Left Shoot Result: $(ConvertTo-Json $resLeft)"

    # Wait 100ms
    Start-Sleep -Milliseconds 100

    $resLeftAfter = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const bullets = s.playerProjectiles ? s.playerProjectiles.getChildren() : [];
        const b = bullets[bullets.length - 1];
        if (!b) return { destroyed: true };
        return {
            bulletX: b.x,
            bulletY: b.y,
            vx: b.body.velocity.x,
            vy: b.body.velocity.y
        };
    })();
"@
    Write-Host "Left Bullet After 100ms: $(ConvertTo-Json $resLeftAfter)"

} finally {
    if ($chromeProc) { Stop-Process -Id $chromeProc.Id -Force }
    if (Test-Path $tempDir) { Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
}
