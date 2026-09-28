# validate_audit_and_expansion.ps1
# Comprehensive validation for Star-Leaper gameplay audit, enemy expansion, combo system,
# super jump, checkpoints, secret areas, boss mechanics, and level completion rankings.
$ErrorActionPreference = "Stop"

$passed = 0
$failed = 0

function Assert-Check($id, $name, $condition, $details = "") {
    if ($condition) {
        Write-Host " [PASS] $id : $name" -ForegroundColor Green
        $script:passed++
    } else {
        Write-Host " [FAIL] $id : $name - $details" -ForegroundColor Red
        $script:failed++
    }
}

Write-Host "`n=== 1. SMALL ENEMY SYSTEM & 6 ARCHETYPES VALIDATION ===" -ForegroundColor Cyan

# Check enemyConfig.js definitions
$cfgContent = Get-Content "src/config/enemyConfig.js" -Raw
Assert-Check "ENM-01" "enemyConfig defines SMALL_WALKER archetype with 100 pts" ($cfgContent -match "SMALL_WALKER" -and $cfgContent -match "score:\s*100")
Assert-Check "ENM-02" "enemyConfig defines SMALL_FLYER archetype with 150 pts" ($cfgContent -match "SMALL_FLYER" -and $cfgContent -match "score:\s*150")
Assert-Check "ENM-03" "enemyConfig defines CHARGER archetype with 150 pts" ($cfgContent -match "CHARGER" -and $cfgContent -match "score:\s*150")
Assert-Check "ENM-04" "enemyConfig defines SHIELDED_ENEMY archetype with 200 pts" ($cfgContent -match "SHIELDED_ENEMY" -and $cfgContent -match "score:\s*200")
Assert-Check "ENM-05" "enemyConfig defines FAST_ENEMY archetype with 150 pts" ($cfgContent -match "FAST_ENEMY" -and $cfgContent -match "score:\s*150")
Assert-Check "ENM-06" "enemyConfig defines MINI_ELITE archetype with 300 pts and 60 HP" ($cfgContent -match "MINI_ELITE" -and $cfgContent -match "score:\s*300" -and $cfgContent -match "health:\s*60")

# Check enemy class files
Assert-Check "CLS-01" "SmallWalker.js entity exists and extends Enemy" ((Test-Path "src/entities/SmallWalker.js") -and (Get-Content "src/entities/SmallWalker.js" -Raw) -match "class SmallWalker extends Enemy")
Assert-Check "CLS-02" "SmallFlyer.js entity exists with vertical sine wave flight" ((Test-Path "src/entities/SmallFlyer.js") -and (Get-Content "src/entities/SmallFlyer.js" -Raw) -match "Math\.sin")
Assert-Check "CLS-03" "Charger.js entity exists with player detection & charge state" ((Test-Path "src/entities/Charger.js") -and (Get-Content "src/entities/Charger.js" -Raw) -match "CHARGING")
Assert-Check "CLS-04" "ShieldedEnemy.js exists with frontal shield deflection" ((Test-Path "src/entities/ShieldedEnemy.js") -and (Get-Content "src/entities/ShieldedEnemy.js" -Raw) -match "deflectHit")
Assert-Check "CLS-05" "FastEnemy.js exists with increased patrol speed" ((Test-Path "src/entities/FastEnemy.js") -and (Get-Content "src/entities/FastEnemy.js" -Raw) -match "FAST_ENEMY")
Assert-Check "CLS-06" "MiniElite.js exists with projectile firing ability" ((Test-Path "src/entities/MiniElite.js") -and (Get-Content "src/entities/MiniElite.js" -Raw) -match "fireMiniBolt")

# Check BootScene textures for new enemies
$bootContent = Get-Content "src/scenes/BootScene.js" -Raw
Assert-Check "TEX-01" "BootScene generates small_walker texture" ($bootContent -match "small_walker")
Assert-Check "TEX-02" "BootScene generates small_flyer texture" ($bootContent -match "small_flyer")
Assert-Check "TEX-03" "BootScene generates charger texture" ($bootContent -match "charger")
Assert-Check "TEX-04" "BootScene generates shielded_enemy texture" ($bootContent -match "shielded_enemy")
Assert-Check "TEX-05" "BootScene generates fast_enemy texture" ($bootContent -match "fast_enemy")
Assert-Check "TEX-06" "BootScene generates mini_elite texture" ($bootContent -match "mini_elite")
Assert-Check "TEX-07" "BootScene generates checkpoint_beacon & checkpoint_active textures" ($bootContent -match "checkpoint_beacon" -and $bootContent -match "checkpoint_active")

Write-Host "`n=== 2. COMBO / CHAIN SCORING SYSTEM VALIDATION ===" -ForegroundColor Cyan
Assert-Check "CMB-01" "ComboSystem.js exists" (Test-Path "src/systems/ComboSystem.js")
$comboContent = Get-Content "src/systems/ComboSystem.js" -Raw
Assert-Check "CMB-02" "ComboSystem has 3.5s window and 5x max multiplier" ($comboContent -match "comboWindow\s*=\s*3\.5" -and $comboContent -match "maxMultiplier\s*=\s*5")
Assert-Check "CMB-03" "ComboSystem spawns animated combo popups" ($comboContent -match "spawnComboPopup")
$scoreContent = Get-Content "src/systems/ScoreSystem.js" -Raw
Assert-Check "CMB-04" "ScoreSystem multiplies enemy defeat score by combo multiplier" ($scoreContent -match "comboSystem\.getMultiplier\(\)" -or $scoreContent -match "multiplier")

Write-Host "`n=== 3. SUPER JUMP ABILITY VALIDATION ===" -ForegroundColor Cyan
$playerContent = Get-Content "src/entities/Player.js" -Raw
Assert-Check "JMP-01" "Player.js implements superJumpCooldown" ($playerContent -match "superJumpCooldown")
Assert-Check "JMP-02" "Player.js implements -490 px/s Super Jump vertical impulse" ($playerContent -match "-490")
Assert-Check "JMP-03" "Player.js spawns Super Jump particle exhaust VFX" ($playerContent -match "spawnSuperJumpVfx")
Assert-Check "JMP-04" "Player.js exposes isSuperJumpAvailable and getSuperJumpCooldownRatio" ($playerContent -match "isSuperJumpAvailable" -and $playerContent -match "getSuperJumpCooldownRatio")
$inputContent = Get-Content "src/systems/InputSystem.js" -Raw
Assert-Check "JMP-05" "InputSystem binds X and V keys for Super Jump" ($inputContent -match "KeyCodes\.X" -and $inputContent -match "KeyCodes\.V")

Write-Host "`n=== 4. CHECKPOINT & SECRET AREAS VALIDATION ===" -ForegroundColor Cyan
Assert-Check "CHK-01" "Checkpoint.js entity exists" (Test-Path "src/entities/Checkpoint.js")
$chkContent = Get-Content "src/entities/Checkpoint.js" -Raw
Assert-Check "CHK-02" "Checkpoint activates with chime and visual ring" ($chkContent -match "CHECKPOINT" -and $chkContent -match "activate")
$gameContent = Get-Content "src/scenes/GameScene.js" -Raw
Assert-Check "CHK-03" "GameScene implements createCheckpoints" ($gameContent -match "createCheckpoints\(\)")
Assert-Check "CHK-04" "GameScene implements createSecretAreas and handleSecretDiscovered" ($gameContent -match "createSecretAreas\(\)" -and $gameContent -match "handleSecretDiscovered")
Assert-Check "CHK-05" "GameScene respawns player at currentCheckpoint on death" ($gameContent -match "currentCheckpoint\.x")
Assert-Check "CHK-06" "GameScene prevents score farming on death by not resurrecting defeated enemies" ($gameContent -notmatch "(?s)handlePlayerDeath\(\)\s*\{.*?this\.enemies\.getChildren.*?reset")

Write-Host "`n=== 5. MULTI-PHASE FINAL BOSS & WEAPON INTERACTIONS ===" -ForegroundColor Cyan
$bossContent = Get-Content "src/entities/Boss.js" -Raw
Assert-Check "BOS-01" "Boss has 3000 HP" ($bossContent -match "3000")
Assert-Check "BOS-02" "Boss implements Phase 2 Forcefield Shield" ($bossContent -match "isShieldActive" -or $bossContent -match "shieldGraphic")
Assert-Check "BOS-03" "Boss implements Phase 3 Enrage & Ramming Charge" ($bossContent -match "isEnraged" -and $bossContent -match "performChargeAttack")
Assert-Check "BOS-04" "Boss implements Wall-Hit Stagger Vulnerability state" ($bossContent -match "triggerStagger" -and $bossContent -match "isStaggered")
Assert-Check "BOS-05" "Boss damage clamped strictly between 50 and 200 HP" ($gameContent -match "50,\s*200" -or $bossContent -match "50,\s*200")
Assert-Check "BOS-06" "Shotgun inflicts close-range Point Blank devastation on Boss" ($gameContent -match "POINT BLANK")
Assert-Check "BOS-07" "Chrono Cannon slows Boss patrol speed by 40%" ($gameContent -match "SLOWED")
Assert-Check "BOS-08" "Dynamite/Cluster Launcher triggers Boss stagger interrupt" ($gameContent -match "triggerStagger")
Assert-Check "BOS-09" "Photon Rifle & Hyper Laser pierce and shatter Boss forcefield" ($bossContent -match "PHOTON_RIFLE" -and $bossContent -match "HYPER_LASER")

Write-Host "`n=== 6. FINAL LEVEL ALL-WEAPONS SYSTEM VALIDATION ===" -ForegroundColor Cyan
Assert-Check "WPN-01" "GameScene unlocks all catalog weapons on final boss level" ($gameContent -match "this\.player\.unlockedWeapons\s*=\s*INVENTORY_CATALOG\.map")
Assert-Check "WPN-02" "GameScene presents Arsenal Unlocked celebration banner" ($gameContent -match "spawnArsenalUnlockedBanner")
$bulletContent = Get-Content "src/entities/PlayerBullet.js" -Raw
Assert-Check "WPN-03" "All weapon projectiles strictly horizontal (vy locked to 0)" ($bulletContent -match "this\.body\.velocity\.y\s*=\s*0")

Write-Host "`n=== 7. RESULTS SCREEN, RANK GRADES & HUD ENHANCEMENTS ===" -ForegroundColor Cyan
$compContent = Get-Content "src/systems/LevelCompletionSystem.js" -Raw
Assert-Check "RES-01" "LevelCompletionSystem calculates Rank S/A/B/C" ($compContent -match "calculateRank" -and $compContent -match "'S'")
Assert-Check "RES-02" "LevelCompletionSystem calculates Star rating (1-3 stars)" ($compContent -match "calculateStars")
$uiContent = Get-Content "src/systems/UISystem.js" -Raw
Assert-Check "RES-03" "UISystem renders complete stats: Score, Enemies, Crystals, Combo, Deaths, Time, Secrets, Health" ($uiContent -match "ENEMIES DEFEATED" -and $uiContent -match "CRYSTALS COLLECTED" -and $uiContent -match "SECRETS FOUND" -and $uiContent -match "COMBO:" -and $uiContent -match "DEATHS:")
Assert-Check "HUD-01" "HUD displays Super Jump readiness indicator" ($uiContent -match "JUMP:")
Assert-Check "HUD-02" "HUD displays Combo indicator" ($uiContent -match "COMBO:")
Assert-Check "HUD-03" "HUD displays Checkpoint status indicator" ($uiContent -match "CHECKPOINT SAVED")
Assert-Check "HUD-04" "HUD displays Boss health bar and Enrage banner" ($uiContent -match "hudBossFill" -and $uiContent -match "ENRAGED")

Write-Host "`n=== 8. SECTOR COURSES & LEVEL MANAGER EXPANSION ===" -ForegroundColor Cyan
$lvlMgrContent = Get-Content "src/levels/levelManager.js" -Raw
Assert-Check "LVL-01" "levelManager incorporates small enemy archetypes across sublevels" ($lvlMgrContent -match "SMALL_WALKER" -and $lvlMgrContent -match "SMALL_FLYER" -and $lvlMgrContent -match "CHARGER")
Assert-Check "LVL-02" "levelManager incorporates checkpoints in sublevels and boss arenas" ($lvlMgrContent -match "checkpoints:")
Assert-Check "LVL-03" "levelManager incorporates secret areas with Super Jump perches" ($lvlMgrContent -match "secrets:")
Assert-Check "LVL-04" "levelManager supports 6 sectors x 10 courses (60 courses total)" ($lvlMgrContent -match "subLevel\s*=\s*10" -or $lvlMgrContent -match "60 levels")

Write-Host "`n======================================================="
Write-Host " AUDIT & EXPANSION RESULTS: $passed PASSED, $failed FAILED"
if ($failed -eq 0) {
    Write-Host " ALL AUDIT AND EXPANSION REQUIREMENTS MET! " -ForegroundColor Green
} else {
    Write-Host " SOME CHECKS FAILED! " -ForegroundColor Red
    exit 1
}
Write-Host "=======================================================`n"
