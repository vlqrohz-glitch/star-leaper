$port = 9222
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--window-size=1280,800",
    "http://localhost:8080/"
) -PassThru

Start-Sleep -Seconds 2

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

    Send-Cmd "Runtime.enable" @{} | Out-Null
    Send-Cmd "Page.enable" @{} | Out-Null

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }
    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 500

    # 1. Test Sector 1 Stage 7 (the exact level from user screenshot)
    Write-Host "`n>>> Starting Sector 1 Stage 7 (Elevator + High Platform)..." -ForegroundColor Cyan
    $startS7 = @"
(() => {
    const sm = window.game.scene;
    sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
    sm.start('GameScene', { levelIndex: 1, subLevel: 7, characterId: 'NOVA', skipTitle: true });
    return 'STARTED';
})()
"@
    Send-Cmd "Runtime.evaluate" @{ expression = $startS7; returnByValue = $true } | Out-Null
    Start-Sleep -Seconds 1

    # Check gravity zones in Stage 7
    $checkGz = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const gzList = gs.gravityZones ? gs.gravityZones.getChildren().map(g => ({
        x: g.x, y: g.y, width: g.width, height: g.height, gravityScale: g.gravityScale, hasLabel: Boolean(g.label), hasBorder: Boolean(g.border)
    })) : [];
    return {
        count: gzList.length,
        zones: gzList,
        playerPos: { x: gs.player.x, y: gs.player.y },
        targetPlatform: gs.levelData.platforms[2]
    };
})()
"@; returnByValue = $true }
    Write-Host "STAGE 7 GRAVITY ZONES: $checkGz"

    # Teleport player into the low gravity zone between platform 1 and platform 2 (x=670, y=360)
    $testJump = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(670, 370);
    gs.player.setVelocity(0, 0);
    return { x: gs.player.x, y: gs.player.y };
})()
"@; returnByValue = $true }
    Start-Sleep -Milliseconds 200

    # Verify player is detected in gravity zone
    $checkInZone = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        inGravityZone: gs.player.inGravityZone,
        gravityModifier: gs.player.gravityModifier,
        gravityY: gs.player.body.gravity.y
    };
})()
"@; returnByValue = $true }
    Write-Host "PLAYER IN GRAVITY ZONE: $checkInZone"

    # Now make player perform jump in low gravity zone!
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    // Simulate jump in gravity zone
    gs.player.jumpBufferTimer = 0.2;
    gs.player.coyoteTimer = 0.2;
    gs.player.isJumping = false;
    gs.player.handleJumping(gs.inputSystem, true, 0.016, true);
    return { vy: gs.player.body.velocity.y };
})()
"@; returnByValue = $true } | Out-Null

    # Wait 400ms for jump ascent in low gravity
    Start-Sleep -Milliseconds 450

    $checkPeak = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        x: Math.round(gs.player.x),
        y: Math.round(gs.player.y),
        vy: Math.round(gs.player.body.velocity.y),
        reachedUpperPlatformHeight: gs.player.y <= 215
    };
})()
"@; returnByValue = $true }
    Write-Host "JUMP ASCENT IN LOW GRAVITY: $checkPeak"

    # Teleport player onto upper platform (x=840, y=200) outside the gravity zone
    $landUpper = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.player.setPosition(840, 195);
    gs.player.setVelocity(0, 0);
    return 'LANDED';
})()
"@; returnByValue = $true }
    Start-Sleep -Milliseconds 200

    $checkAfterLand = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        x: Math.round(gs.player.x),
        y: Math.round(gs.player.y),
        inGravityZone: gs.player.inGravityZone,
        gravityModifier: gs.player.gravityModifier,
        canPickupWeapon: Boolean(gs.nearbyWeaponPickup)
    };
})()
"@; returnByValue = $true }
    Write-Host "STATE AFTER LANDING ON UPPER PLATFORM: $checkAfterLand"

    # Capture verified screenshot of the player in Stage 7 with the low gravity section and platform
    Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.cameras.main.scrollX = 350;
    gs.cameras.main.scrollY = 0;
})()
"@; returnByValue = $true } | Out-Null
    Start-Sleep -Milliseconds 300

    $ssRes = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson = $ssRes | ConvertFrom-Json
    if ($ssJson.result -and $ssJson.result.data) {
        $outFile = "c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\low_gravity_section_verified.png"
        [IO.File]::WriteAllBytes($outFile, [Convert]::FromBase64String($ssJson.result.data))
        Write-Host "SAVED_SCREENSHOT: $outFile" -ForegroundColor Green
    }

    # 2. Also verify Level 1 (Sector 1 Sublevel 1) has gravity zone
    Write-Host "`n>>> Checking Level 1 Low Gravity Section..." -ForegroundColor Cyan
    $startL1 = @"
(() => {
    const sm = window.game.scene;
    sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
    sm.start('GameScene', { levelIndex: 1, subLevel: 1, characterId: 'NOVA', skipTitle: true });
    return 'STARTED_L1';
})()
"@
    Send-Cmd "Runtime.evaluate" @{ expression = $startL1; returnByValue = $true } | Out-Null
    Start-Sleep -Seconds 1

    $checkL1Gz = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    return {
        hasGz: Boolean(gs.gravityZones && gs.gravityZones.getLength() > 0),
        count: gs.gravityZones ? gs.gravityZones.getLength() : 0,
        zone: gs.gravityZones && gs.gravityZones.getChildren()[0] ? {
            x: gs.gravityZones.getChildren()[0].x,
            y: gs.gravityZones.getChildren()[0].y,
            w: gs.gravityZones.getChildren()[0].width,
            h: gs.gravityZones.getChildren()[0].height
        } : null
    };
})()
"@; returnByValue = $true }
    Write-Host "LEVEL 1 GRAVITY ZONE: $checkL1Gz"

} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
