# validate_performance.ps1
$ErrorActionPreference = "Stop"

Write-Host "`n=== STAR-LEAPER PERFORMANCE OPTIMIZATION AUDIT & VALIDATION ===" -ForegroundColor Cyan
$pass = 0
$fail = 0

function Assert-Condition($name, $cond) {
    if ($cond) {
        Write-Host " [PASS] $name" -ForegroundColor Green
        $script:pass++
    } else {
        Write-Host " [FAIL] $name" -ForegroundColor Red
        $script:fail++
    }
}

# 1. UISystem HUD Dirty-Flag Caching
$uiContent = Get-Content "src/systems/UISystem.js" -Raw
Assert-Condition "PERF-HUD-01 : UISystem constructor initializes _hudCache" ($uiContent -match "this\._hudCache\s*=")
Assert-Condition "PERF-HUD-02 : updateHUD checks _hudCache.score before setText" ($uiContent -match "this\._hudCache\.score\s*!==\s*score")
Assert-Condition "PERF-HUD-03 : updateHUD checks _hudCache.crystals before setText" ($uiContent -match "this\._hudCache\.crystals\s*!==\s*crystals")
Assert-Condition "PERF-HUD-04 : updateHUD checks _hudCache.hp before statusText update" ($uiContent -match "this\._hudCache\.hp\s*!==\s*hp")
Assert-Condition "PERF-HUD-05 : updateHUD checks _hudCache.weapon before setText" ($uiContent -match "this\._hudCache\.weapon\s*!==\s*activeWeapon")
Assert-Condition "PERF-HUD-06 : updateHUD checks _hudCache.bossHp before boss text update" ($uiContent -match "this\._hudCache\.bossHp\s*!==\s*bHp")
Assert-Condition "PERF-HUD-07 : updateTelemetry guards setText with visibility check" ($uiContent -match "this\.telemetryText\.visible")

# 2. Main Game Loop Optimizations in GameScene.js
$gameContent = Get-Content "src/scenes/GameScene.js" -Raw
Assert-Condition "PERF-LOOP-01 : Magnet perk implements bounding box filter before distance math" ($gameContent -match "Math\.abs\(dx\)\s*>\s*magnetRadius")
Assert-Condition "PERF-LOOP-02 : Enemy update loop skips DEFEATED enemies" ($gameContent -match "enemy\.state\s*!==\s*'DEFEATED'")
Assert-Condition "PERF-LOOP-03 : Telemetry per-frame strings guarded by visibility check" ($gameContent -match "this\.uiSystem\.telemetryText\.visible")
Assert-Condition "PERF-LOOP-04 : Shutdown handler cleans up custom events and resets systems" ($gameContent -match "this\.events\.off\('HEALTH_CHANGED'\)" -and $gameContent -match "this\.audioSystem\.reset\(\)")

# 3. Projectile & Particle Optimizations
$bulletContent = Get-Content "src/entities/PlayerBullet.js" -Raw
Assert-Condition "PERF-PROJ-01 : PlayerBullet implements horizontal boundary culling in preUpdate" ($bulletContent -match "this\.x\s*<\s*-60\s*\|\|\s*this\.x\s*>\s*worldW\s*\+\s*60")
Assert-Condition "PERF-PROJ-02 : PlayerBullet throttles tracer creation to interval" ($bulletContent -match "shouldSpawnTracer")
Assert-Condition "PERF-PROJ-03 : PlayerBullet viewport-culls tracer generation" ($bulletContent -match "isVisibleOnCam")
Assert-Condition "PERF-PROJ-04 : PlayerBullet explode skips offscreen burst" ($bulletContent -match "!hit\s*&&\s*!isVisibleOnCam")

$enemyBulletContent = Get-Content "src/entities/Bullet.js" -Raw
Assert-Condition "PERF-PROJ-05 : Enemy Bullet implements boundary culling in preUpdate" ($enemyBulletContent -match "preUpdate\(time,\s*delta\)" -and $enemyBulletContent -match "worldW")

# 4. Rendering & Background Optimizations
$prxContent = Get-Content "src/systems/ParallaxBackgroundSystem.js" -Raw
Assert-Condition "PERF-REND-01 : ParallaxBackgroundSystem caches sky colors" ($prxContent -match "this\._lastTopColor" -and $prxContent -match "this\._lastBotColor")
Assert-Condition "PERF-REND-02 : Zenith sky canvas clear/fill is dirty-flag guarded" ($prxContent -match "this\._lastTopColor\s*!==\s*topColor")

$shieldedContent = Get-Content "src/entities/ShieldedEnemy.js" -Raw
Assert-Condition "PERF-REND-03 : ShieldedEnemy viewport-culls shield arc redrawing" ($shieldedContent -match "cam\.worldView\.contains")

$bossContent = Get-Content "src/entities/Boss.js" -Raw
Assert-Condition "PERF-REND-04 : Boss shield graphic is pre-rendered at origin" ($bossContent -match "strokeCircle\(0,\s*0,")
Assert-Condition "PERF-REND-05 : Boss renderShieldAura uses setPosition instead of redrawing paths" ($bossContent -match "this\.shieldGraphic\.setPosition\(this\.x,\s*this\.y\)")

# 5. Developer Performance Monitoring System
$perfFile = "src/systems/PerformanceMonitor.js"
Assert-Condition "PERF-MON-01 : PerformanceMonitor.js system file exists" (Test-Path $perfFile)
$perfContent = Get-Content $perfFile -Raw
Assert-Condition "PERF-MON-02 : PerformanceMonitor tracks FPS and delta ms" ($perfContent -match "currentFps" -and $perfContent -match "currentDeltaMs")
Assert-Condition "PERF-MON-03 : PerformanceMonitor tracks active enemies and projectiles" ($perfContent -match "enemies" -and $perfContent -match "totalProjectiles")
Assert-Condition "PERF-MON-04 : PerformanceMonitor is toggleable via F3 key and hidden by default" ($perfContent -match "KeyCodes\.F3" -and $perfContent -match "this\.visible\s*=\s*false")
Assert-Condition "PERF-MON-05 : GameScene initializes and updates PerformanceMonitor" ($gameContent -match "new PerformanceMonitor\(this\)" -and $gameContent -match "this\.perfMonitor\.update\(time,\s*delta\)")

$summaryColor = if ($fail -eq 0) { "Green" } else { "Red" }
Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "PERFORMANCE VALIDATION SUMMARY: $pass PASSED, $fail FAILED" -ForegroundColor $summaryColor
Write-Host "=======================================================`n" -ForegroundColor Cyan

if ($fail -gt 0) {
    exit 1
}
exit 0
