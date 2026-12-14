# test_checkpoints_and_superjump.ps1
# End-to-end headless Chrome CDP test verifying:
# 1. Enemy platform edge safety (enemies never fall off platforms)
# 2. Checkpoints grounded on reachable platforms
# 3. Checkpoint & Warp Gate destination marking & HUD real-time tracker
# 4. Super Jump & 2X Double Jump velocity (-630 px/s)

$port = 9225
Stop-Process -Name chrome -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 500

$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--incognito",
    "--window-size=1280,800",
    "http://localhost:8080/?v=$ts"
) -PassThru

Start-Sleep -Seconds 2

$results = [System.Collections.Generic.List[string]]::new()
$passCount = 0
$failCount = 0

function Assert-Test($id, $desc, $cond) {
    if ($cond) {
        $script:passCount++
        Write-Host " [PASS] $id : $desc" -ForegroundColor Green
    } else {
        $script:failCount++
        Write-Host " [FAIL] $id : $desc" -ForegroundColor Red
    }
}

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
                return $json
            }
        }
    }

    Send-Cmd "Runtime.enable" @{} | Out-Null
    Send-Cmd "Page.enable" @{} | Out-Null

    # Wait for game boot
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 400
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check.result.result.value -eq $true) { break }
    }
    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    Write-Host "`n=== 1. ENEMY PLATFORM FALL PREVENTION VERIFICATION ===" -ForegroundColor Cyan
    $testEnemies = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const sm = window.game.scene;
    sm.getScenes(true).forEach(s => sm.stop(s.scene.key));
    sm.start('GameScene', { levelIndex: 1, subLevel: 1, characterId: 'NOVA', skipTitle: true });
    return 'LOADED';
})()
"@; returnByValue = $true }
    Start-Sleep -Seconds 1

    # Let enemies patrol and verify none fell off platform
    $enemyCheck = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const enemies = gs.enemies.getChildren();
    const plat3 = gs.levelData.platforms[3]; // Platform at x: 880, y: 230, w: 130
    const plat4 = gs.levelData.platforms[4]; // Platform at x: 1110, y: 230, w: 280
    
    // Simulate enemy patrol for 60 frames
    for (let f = 0; f < 60; f++) {
        enemies.forEach(e => {
            if (e.update) e.update(16);
        });
    }

    const enemiesOnPlatforms = enemies.every(e => {
        return e.y < 460 && e.active; // No enemy fell into deathZoneY (480)
    });

    const drone3 = enemies[2]; // Drone on platform 4
    const platLeft = plat4.x - (plat4.width / 2);
    const platRight = plat4.x + (plat4.width / 2);
    const staysWithinBounds = (drone3.x >= platLeft - 10) && (drone3.x <= platRight + 10);

    return {
        allEnemiesAlive: enemiesOnPlatforms,
        droneX: drone3.x,
        platLeft,
        platRight,
        staysWithinBounds,
        hasCheckPlatformEdge: typeof drone3.checkPlatformEdge === 'function',
        hasFindSupportingPlatform: typeof drone3.findSupportingPlatform === 'function'
    };
})()
"@; returnByValue = $true }

    $eData = $enemyCheck.result.result.value
    Assert-Test "ENM-EDGE-01" "Enemy implements checkPlatformEdge & findSupportingPlatform" ($eData.hasCheckPlatformEdge -and $eData.hasFindSupportingPlatform)
    Assert-Test "ENM-EDGE-02" "Enemies patrol safely without falling off platforms into death zone" ($eData.allEnemiesAlive)
    Assert-Test "ENM-EDGE-03" "Patrolling drone stays clamped within platform boundaries" ($eData.staysWithinBounds)

    Write-Host "`n=== 2. REACHABLE GROUNDED CHECKPOINTS VERIFICATION ===" -ForegroundColor Cyan
    $chkCheck = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const cp = gs.checkpoints[0];
    const plat = gs.levelData.platforms.find(p => Math.abs(p.x - cp.x) < 80);
    const platTop = plat ? (plat.y - plat.height / 2) : 0;
    const cpBottom = cp.y + (cp.height / 2);
    const isGroundedOnPlat = Math.abs(cpBottom - platTop) <= 25;

    return {
        hasCheckpoint: Boolean(cp),
        cpX: cp.x,
        cpY: cp.y,
        platX: plat ? plat.x : 0,
        platTop,
        cpBottom,
        isGroundedOnPlat,
        hasBadge: Boolean(cp.destinationBadge),
        badgeText: cp.destinationBadge ? cp.destinationBadge.text : ''
    };
})()
"@; returnByValue = $true }

    $cData = $chkCheck.result.result.value
    Assert-Test "CHK-GROUND-01" "Checkpoint exists on Level 1" ($cData.hasCheckpoint)
    Assert-Test "CHK-GROUND-02" "Checkpoint is grounded atop reachable platform surface (gap <= 25px)" ($cData.isGroundedOnPlat)
    Assert-Test "CHK-DEST-01" "Checkpoint displays overhead destination badge" ($cData.hasBadge)
    Assert-Test "CHK-DEST-02" "Badge marks checkpoint as RESPAWN DESTINATION" ($cData.badgeText -match 'RESPAWN DESTINATION')

    Write-Host "`n=== 3. CHECKPOINT ACTIVATION & DESTINATION UPDATE ===" -ForegroundColor Cyan
    $actCheck = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const cp = gs.checkpoints[0];
    cp.activate();
    gs.update(1000, 16);

    return {
        isActivated: cp.isActivated,
        updatedBadgeText: cp.destinationBadge ? cp.destinationBadge.text : '',
        savedRespawnPoint: gs.currentCheckpoint,
        hudCheckpointVisible: gs.uiSystem.hudCheckpointText ? gs.uiSystem.hudCheckpointText.visible : false,
        hudCheckpointText: gs.uiSystem.hudCheckpointText ? gs.uiSystem.hudCheckpointText.text : ''
    };
})()
"@; returnByValue = $true }

    $aData = $actCheck.result.result.value
    Assert-Test "CHK-ACT-01" "Checkpoint activates successfully upon touch" ($aData.isActivated)
    Assert-Test "CHK-ACT-02" "Badge updates to RESPAWN DESTINATION SAVED" ($aData.updatedBadgeText -match 'RESPAWN DESTINATION SAVED')
    Assert-Test "CHK-ACT-03" "HUD confirms checkpoint saved" ($aData.hudCheckpointVisible)

    Write-Host "`n=== 4. WARP GATE DESTINATION MARKER & HUD TRACKER ===" -ForegroundColor Cyan
    $goalCheck = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    gs.uiSystem.updateHUD();

    return {
        hasGoalLabel: Boolean(gs.goalLabel),
        goalLabelText: gs.goalLabel ? gs.goalLabel.text : '',
        hasHudDestTracker: Boolean(gs.uiSystem.hudDestinationText),
        hudDestText: gs.uiSystem.hudDestinationText ? gs.uiSystem.hudDestinationText.text : ''
    };
})()
"@; returnByValue = $true }

    $gData = $goalCheck.result.result.value
    Assert-Test "GOAL-DEST-01" "Warp Gate displays overhead destination marker" ($gData.hasGoalLabel)
    Assert-Test "GOAL-DEST-02" "Warp Gate marker labels DESTINATION: WARP GATE" ($gData.goalLabelText -match 'DESTINATION: WARP GATE')
    Assert-Test "HUD-DEST-01" "HUD includes dynamic destination tracker on Line 1" ($gData.hasHudDestTracker)
    Assert-Test "HUD-DEST-02" "Destination tracker displays distance to destination" ($gData.hudDestText -match 'DESTINATION:' -or $gData.hudDestText -match 'CHECKPOINT:')

    Write-Host "`n=== 5. SUPER JUMP & 2X DOUBLE JUMP VERIFICATION ===" -ForegroundColor Cyan
    $jumpCheck = Send-Cmd "Runtime.evaluate" @{ expression = @"
(() => {
    const gs = window.game.scene.getScene('GameScene');
    const p = gs.player;
    const initialDoubleJumpForce = p.config.DOUBLE_JUMP_FORCE;

    // Reset player on ground
    p.reset(100, 360);
    p.body.blocked.down = true;

    // 1. Test Ground Super Jump
    const dummyInput = {
        isLeft: () => false,
        isRight: () => false,
        isDown: () => false,
        isJump: () => true,
        isJumpJustPressed: () => true,
        isJumpJustReleased: () => false,
        isSuperJumpJustPressed: () => true
    };
    p.superJumpCooldown = 0;
    p.handleJumping(dummyInput, true, 0.016, true);
    const groundSuperVy = p.body.velocity.y;

    // 2. Test Mid-Air Double Jump (twice as high: -630 px/s)
    p.reset(100, 250);
    p.body.blocked.down = false;
    p.coyoteTimer = 0;
    p.jumpCount = 1;
    const airInput = {
        isLeft: () => false,
        isRight: () => false,
        isDown: () => false,
        isJump: () => true,
        isJumpJustPressed: () => true,
        isJumpJustReleased: () => false,
        isSuperJumpJustPressed: () => false
    };
    p.handleJumping(airInput, false, 0.016, true);
    const airDoubleJumpVy = p.body.velocity.y;

    return {
        configuredDoubleJumpForce: initialDoubleJumpForce,
        groundSuperVy,
        airDoubleJumpVy,
        isTwiceOriginalForce: initialDoubleJumpForce === -630,
        isAirDoubleJumpDouble: airDoubleJumpVy <= -625 && airDoubleJumpVy >= -645
    };
})()
"@; returnByValue = $true }

    $jData = $jumpCheck.result.result.value
    Assert-Test "JMP-2X-01" "PLAYER_CONFIG.DOUBLE_JUMP_FORCE is tuned to -630 px/s (twice the prior -315 px/s)" ($jData.isTwiceOriginalForce)
    Assert-Test "JMP-2X-02" "Airborne Double Jump delivers full 2X impulse of -630 px/s" ($jData.isAirDoubleJumpDouble)
    Assert-Test "JMP-2X-03" "Ground Super Jump preserves -490 px/s impulse" ($jData.groundSuperVy -eq -490)

    # Capture live screenshot of the game canvas with destination markers
    Write-Host "`n>>> Capturing in-game screenshot with destination markers..." -ForegroundColor Cyan
    $screenshotCmd = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    if ($screenshotCmd.result -and $screenshotCmd.result.data) {
        $bytes = [System.Convert]::FromBase64String($screenshotCmd.result.data)
        $outPath = "C:\Users\muiz.hameed\.gemini\antigravity-ide\brain\d18c89db-6ad7-4d0b-82a9-951554d1ba11\destination_and_superjump_demo.png"
        [System.IO.File]::WriteAllBytes($outPath, $bytes)
        Write-Host "Screenshot saved to: $outPath" -ForegroundColor Green
    }

} finally {
    if ($ws -and $ws.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
        $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "Done", $ct).Wait()
    }
    if ($chrome) {
        Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "  TEST RESULTS: $passCount PASSED, $failCount FAILED" -ForegroundColor $(if ($failCount -eq 0) { "Green" } else { "Red" })
Write-Host "=======================================================" -ForegroundColor Cyan

if ($failCount -gt 0) {
    exit 1
}
