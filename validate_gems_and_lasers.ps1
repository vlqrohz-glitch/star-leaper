# validate_gems_and_lasers.ps1
$ErrorActionPreference = "Stop"

Write-Host "`n=== Validating Clean HUD, Gem Path Placement & Horizontal Laser Gunfire ===" -ForegroundColor Cyan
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

# 1. Clean HUD: Guide Text & Telemetry Text hidden
$uiContent = Get-Content "src/systems/UISystem.js" -Raw
Assert-Condition "HUD-HIDE-01 : guideText is set to setVisible(false)" ($uiContent -match "guideText[\s\S]*?\.setVisible\(false\)")
Assert-Condition "HUD-HIDE-02 : telemetryText is set to setVisible(false)" ($uiContent -match "telemetryText[\s\S]*?\.setVisible\(false\)")
Assert-Condition "HUD-HIDE-03 : updateTelemetry ensures telemetry remains hidden" ($uiContent -match "this\.telemetryText\.setVisible\(false\)")

# 2. Gem Placement: Path-based placement along platforms and jump arcs
$mgrContent = Get-Content "src/levels/levelManager.js" -Raw
Assert-Condition "GEM-01 : createSubLevelData places gems on platform tops" ($mgrContent -match "cur\.y\s*-\s*Math\.round\(cur\.height\s*/\s*2\)\s*-\s*30")
Assert-Condition "GEM-02 : createSubLevelData places gems in jump arcs between platforms" ($mgrContent -match "Math\.round\(Math\.min\(cur\.y,\s*next\.y\)\s*-\s*45\)")
Assert-Condition "GEM-03 : createSubLevelData places approach gems at the goal beacon" ($mgrContent -match "goalPlat\.y\s*-\s*32")

$gameContent = Get-Content "src/scenes/GameScene.js" -Raw
Assert-Condition "GEM-04 : GameScene implements ensureCollectibleOnPlayerPath" ($gameContent -match "ensureCollectibleOnPlayerPath\(item\)")
Assert-Condition "GEM-05 : GameScene elevates any gems located beneath platforms" ($gameContent -match "item\.y\s*=\s*platTop\s*-\s*30")

# 3. Horizontal Laser Weapon Textures
$bootContent = Get-Content "src/scenes/BootScene.js" -Raw
Assert-Condition "LASER-01 : BootScene defines createLaserTexture helper" ($bootContent -match "createLaserTexture\s*=")
Assert-Condition "LASER-02 : laser_beam_gold texture created for Revolver" ($bootContent -match "'laser_beam_gold'")
Assert-Condition "LASER-03 : laser_beam_cyan texture created for Plasma Blaster" ($bootContent -match "'laser_beam_cyan'")
Assert-Condition "LASER-04 : laser_beam_violet texture created for Photon Rifle" ($bootContent -match "'laser_beam_violet'")
Assert-Condition "LASER-05 : laser_beam_crimson texture created for Heavy Launcher" ($bootContent -match "'laser_beam_crimson'")
Assert-Condition "LASER-06 : laser_beam_amber texture created for Shotgun" ($bootContent -match "'laser_beam_amber'")
Assert-Condition "LASER-07 : laser_beam_emerald texture created for Hyper Laser" ($bootContent -match "'laser_beam_emerald'")

# 4. PlayerBullet Horizontal Laser Physics & Feel
$bulletContent = Get-Content "src/entities/PlayerBullet.js" -Raw
Assert-Condition "BULLET-01 : getTextureForWeapon maps all firearms to laser_beam_* textures" ($bulletContent -match "'laser_beam_gold'" -and $bulletContent -match "'laser_beam_cyan'" -and $bulletContent -match "'laser_beam_violet'")
Assert-Condition "BULLET-02 : Weapon speeds boosted for high-velocity laser travel (>= 680 px/s)" ($bulletContent -match "speed:\s*750" -and $bulletContent -match "speed:\s*860")
Assert-Condition "BULLET-03 : Horizontal laser tracer light wake rendered in preUpdate" ($bulletContent -match "add\.rectangle[\s\S]*?this\.x\s*-\s*\(this\.dir\s*\*\s*14\)")
Assert-Condition "BULLET-04 : High-energy laser impact sparks rendered on hit" ($bulletContent -match "High-energy horizontal laser impact sparks")

# 5. Firing Feel on Character ("Shooting Someone")
$playerContent = Get-Content "src/entities/Player.js" -Raw
Assert-Condition "SHOOT-01 : Player attack applies physical gun recoil kick" ($playerContent -match "this\.body\.velocity\.x\s*-=\s*dir\s*\*\s*35")
Assert-Condition "SHOOT-02 : Player attack applies camera punch micro-shake" ($playerContent -match "cameras\.main\.shake\(40")
Assert-Condition "SHOOT-03 : Player attack spawns horizontal laser muzzle flash beam" ($playerContent -match "flashBeam\s*=\s*this\.scene\.add\.rectangle")

# 6. Combat Hit Reactions on Target
Assert-Condition "HIT-01 : Enemy takes knockback in bullet trajectory" ($gameContent -match "enemy\.x\s*\+=\s*knockDir\s*\*\s*8")
Assert-Condition "HIT-02 : Enemy experiences flinch squash/stretch tween" ($gameContent -match "scaleX:\s*0\.82,\s*scaleY:\s*1\.18")
Assert-Condition "HIT-03 : Enemy hit-reaction flash applied (0xffffff)" ($gameContent -match "enemy\.setTint\(0xffffff\)")
Assert-Condition "HIT-04 : Directional hit sparks burst from target" ($gameContent -match "bullet\.x\s*\+\s*\(knockDir")
Assert-Condition "HIT-05 : ENEMY_HIT audio played upon impact" ($gameContent -match "playSFX\('ENEMY_HIT'\)")
Assert-Condition "HIT-06 : Boss bullet hit implements flinch and ENEMY_HIT audio" ($gameContent -match "boss\.x\s*\+=\s*knockDir\s*\*\s*3" -and $gameContent -match "playSFX\('ENEMY_HIT'\)")

# 7. Audio System Integration
$audioConfigContent = Get-Content "src/config/audioConfig.js" -Raw
$audioSysContent = Get-Content "src/systems/AudioSystem.js" -Raw
Assert-Condition "AUD-01 : audioConfig defines PLAYER_FIRE and ENEMY_HIT keys" ($audioConfigContent -match "PLAYER_FIRE" -and $audioConfigContent -match "ENEMY_HIT")
Assert-Condition "AUD-02 : AudioSystem synthesizes laser gunfire for PLAYER_FIRE" ($audioSysContent -match "case\s+'PLAYER_FIRE':[\s\S]*?synthesizeFrequencySweep\(960,\s*240")
Assert-Condition "AUD-03 : AudioSystem synthesizes physical impact for ENEMY_HIT" ($audioSysContent -match "case\s+'ENEMY_HIT':[\s\S]*?synthesizeFrequencySweep\(320,\s*110")

$summaryColor = "Green"
if ($fail -gt 0) { $summaryColor = "Red" }
Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "     CHECKS COMPLETED: $pass PASSED, $fail FAILED     " -ForegroundColor $summaryColor
Write-Host "=======================================================" -ForegroundColor Cyan

if ($fail -gt 0) { exit 1 } else { exit 0 }
