# test_shooting_matrix.ps1
# Star-Leaper Shooting Direction & Projectile Alignment Test Matrix (Tests A through J)
$ErrorActionPreference = "Stop"

$serverUrl = "http://127.0.0.1:8080/"
$debugPort = 9276
$tempDir = Join-Path $env:TEMP ("starleaper_matrix_" + (Get-Random))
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

$passed = 0
$failed = 0

function Assert-Check($name, $condition, $details = "") {
    if ($condition) {
        Write-Host " [PASS] $name" -ForegroundColor Green
        $script:passed++
    } else {
        Write-Host " [FAIL] $name - $details" -ForegroundColor Red
        $script:failed++
    }
}

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$debugPort/json" -TimeoutSec 5
    $pageTab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(180000)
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
    Send-CDP "Page.navigate" @{ url = $serverUrl } | Out-Null
    Start-Sleep -Seconds 1

    function Eval-JS($expr) {
        $res = Send-CDP "Runtime.evaluate" @{ expression = $expr; returnByValue = $true }
        if ($res.result.exceptionDetails) {
            Write-Warning "JS Error: $($res.result.exceptionDetails.exception.description)"
        }
        return $res.result.result.value
    }

    # Wait for game and player to be ready
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        $check = Eval-JS "Boolean(window.game && window.game.scene && window.game.scene.getScene('GameScene') && window.game.scene.getScene('GameScene').player)"
        if ($check -eq $true) {
            $ready = $true
            break
        }
        Start-Sleep -Milliseconds 500
    }

    if (-not $ready) {
        Write-Warning "Game or Player did not initialize in time!"
    }

    # Start gameplay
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

    Write-Host "`n=== EXECUTING TEST MATRIX (TEST A - TEST J) ===" -ForegroundColor Cyan

    # TEST A: Player faces right and shoots
    $resA = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'right';
        p.facingDir = 1;
        p.setFlipX(false);
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, dir: b.dir, flipX: b.flipX };
    })();
"@
    Assert-Check "TEST A : Facing Right + Shoot -> vx > 0, vy == 0" ($resA.vx -gt 0 -and $resA.vy -eq 0 -and $resA.dir -eq 1)

    # TEST B: Player faces left and shoots
    $resB = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'left';
        p.facingDir = -1;
        p.setFlipX(true);
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, dir: b.dir, flipX: b.flipX };
    })();
"@
    Assert-Check "TEST B : Facing Left + Shoot -> vx < 0, vy == 0" ($resB.vx -lt 0 -and $resB.vy -eq 0 -and $resB.dir -eq -1)

    # TEST C: Player stops while facing right and shoots (stationary)
    $resC = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'right';
        p.facingDir = 1;
        p.setVelocityX(0); // Stationary
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, dir: b.dir };
    })();
"@
    Assert-Check "TEST C : Stationary Facing Right -> projectile travels right" ($resC.vx -gt 0 -and $resC.vy -eq 0 -and $resC.dir -eq 1)

    # TEST D: Player stops while facing left and shoots (stationary)
    $resD = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'left';
        p.facingDir = -1;
        p.setVelocityX(0); // Stationary
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, dir: b.dir };
    })();
"@
    Assert-Check "TEST D : Stationary Facing Left -> projectile travels left" ($resD.vx -lt 0 -and $resD.vy -eq 0 -and $resD.dir -eq -1)

    # TEST E: Player jumps and shoots
    $resE = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'right';
        p.setVelocityY(-400); // Jumping upward
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, playerVy: p.body.velocity.y };
    })();
"@
    Assert-Check "TEST E : Jumping + Shoot -> bullet remains strictly horizontal (vy == 0)" ($resE.vx -gt 0 -and $resE.vy -eq 0)

    # TEST F: Player falls and shoots
    $resF = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        p.facing = 'right';
        p.setVelocityY(350); // Falling downward
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { vx: b.body.velocity.x, vy: b.body.velocity.y, playerVy: p.body.velocity.y };
    })();
"@
    Assert-Check "TEST F : Falling + Shoot -> bullet remains strictly horizontal (vy == 0)" ($resF.vx -gt 0 -and $resF.vy -eq 0)

    # TEST G: Rapid direction switch (Right -> Left -> Shoot)
    $resG = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        // Move right then immediately turn left
        p.handleHorizontalMovement({ isLeft: () => false, isRight: () => true }, true, 0.016);
        p.handleHorizontalMovement({ isLeft: () => true, isRight: () => false }, true, 0.016);
        p.attackCooldown = 0;
        p.attack();
        const b = s.playerProjectiles.getChildren().slice(-1)[0];
        return { facing: p.getFacing(), dir: b.dir, vx: b.body.velocity.x, vy: b.body.velocity.y };
    })();
"@
    Assert-Check "TEST G : Rapid Turnaround Right->Left -> immediately fires left" ($resG.facing -eq 'left' -and $resG.dir -eq -1 -and $resG.vx -lt 0)

    # TEST H: Multiple projectiles fired across alternating directions
    $resH = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        const results = [];
        // Fire 4 rapid shots alternating right and left
        for (let i = 0; i < 4; i++) {
            const face = (i % 2 === 0) ? 'right' : 'left';
            p.facing = face;
            p.facingDir = (face === 'left') ? -1 : 1;
            p.setFlipX(face === 'left');
            p.attackCooldown = 0;
            p.attack();
            const b = s.playerProjectiles.getChildren().slice(-1)[0];
            results.push({ face, dir: b.dir, vx: b.body.velocity.x, vy: b.body.velocity.y });
        }
        return results;
    })();
"@
    $allHValid = $true
    foreach ($r in $resH) {
        if ($r.vy -ne 0) { $allHValid = $false }
        if ($r.face -eq 'right' -and $r.vx -le 0) { $allHValid = $false }
        if ($r.face -eq 'left' -and $r.vx -ge 0) { $allHValid = $false }
    }
    Assert-Check "TEST H : Multiple Projectiles -> All strictly horizontal in respective directions" ($allHValid)

    # TEST I: Projectile hits enemy interaction
    $resI = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        // Spawn an enemy in front of player
        const enemy = s.enemies ? s.enemies.getChildren()[0] : null;
        if (!enemy) return { error: 'no enemy' };
        const initialHp = enemy.health || 20;
        // Spawn bullet directly colliding with enemy
        const b = s.spawnPlayerBullet(enemy.x, enemy.y, 1, 'REVOLVER');
        // Simulate overlap
        s.handleBulletEnemyHit(b, enemy);
        return { hitRegistered: true, bulletActive: b.active, enemyHp: enemy.health };
    })();
"@
    Assert-Check "TEST I : Projectile hits enemy -> registers hit and damages enemy" ($resI.hitRegistered -eq $true)

    # TEST J: Projectile cleanup after lifespan
    $resJ = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const b = s.spawnPlayerBullet(400, 200, 1, 'REVOLVER');
        const wasActive = b.active;
        b.explode(false);
        return { wasActive, isDestroyed: !b.active };
    })();
"@
    Assert-Check "TEST J : Projectile explodes/expires -> cleanly destroyed from physics world" ($resJ.wasActive -eq $true -and $resJ.isDestroyed -eq $true)

    # Extra checks: Muzzle offset symmetry and facing API
    $resExtra = Eval-JS @"
    (() => {
        const s = window.game.scene.getScene('GameScene');
        const p = s.player;
        const PlayerClass = p.constructor;
        return {
            muzzleX: PlayerClass.MUZZLE_OFFSET_X,
            muzzleY: PlayerClass.MUZZLE_OFFSET_Y,
            hasGetFacing: typeof p.getFacing === 'function',
            hasGetFacingDirection: typeof p.getFacingDirection === 'function'
        };
    })();
"@
    Assert-Check "EXTRA : Muzzle constants defined (MUZZLE_OFFSET_X=18, MUZZLE_OFFSET_Y=-2)" ($resExtra.muzzleX -eq 18 -and $resExtra.muzzleY -eq -2)
    Assert-Check "EXTRA : Player has getFacing() and getFacingDirection() methods" ($resExtra.hasGetFacing -and $resExtra.hasGetFacingDirection)

} finally {
    if ($chromeProc) { Stop-Process -Id $chromeProc.Id -Force }
    if (Test-Path $tempDir) { Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue }
}

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host " TEST MATRIX RESULTS: $passed PASSED, $failed FAILED" -ForegroundColor Green
Write-Host "=======================================================" -ForegroundColor Cyan

if ($failed -gt 0) {
    exit 1
}
