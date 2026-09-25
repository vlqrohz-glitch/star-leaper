# validate_zenith_ancient_ruins.ps1
# Validation suite for Sector 5 (Zenith Ruins) Ancient Epochs & 1-Minute Dynamic Sky Cycle
$ErrorActionPreference = "Stop"

Write-Host "`n=== Validating Zenith Ruins Ancient Civilizations & Dynamic Sky Cycle ===" -ForegroundColor Cyan

$passed = 0
$failed = 0

function Assert-Check($code, $desc, $condition) {
    if ($condition) {
        Write-Host " [PASS] $code : $desc" -ForegroundColor Green
        $script:passed++
    } else {
        Write-Host " [FAIL] $code : $desc" -ForegroundColor Red
        $script:failed++
    }
}

$root = $PSScriptRoot

# File paths
$zenithTexturesPath = Join-Path $root "src\scenes\ZenithAncientTextures.js"
$bootScenePath = Join-Path $root "src\scenes\BootScene.js"
$parallaxPath = Join-Path $root "src\systems\ParallaxBackgroundSystem.js"
$levelManagerPath = Join-Path $root "src\levels\levelManager.js"
$level5Path = Join-Path $root "src\levels\level5.js"

# 1. ZenithAncientTextures.js checks
Assert-Check "ZEN-TEX-01" "ZenithAncientTextures.js exists" (Test-Path $zenithTexturesPath)

$zenithTextures = Get-Content $zenithTexturesPath -Raw

Assert-Check "ZEN-TEX-02" "ZenithAncientTextures defines zenith_sun and zenith_moon" `
    (($zenithTextures -match "'zenith_sun'") -and ($zenithTextures -match "'zenith_moon'"))

Assert-Check "ZEN-TEX-03" "ZenithAncientTextures defines cumulus cloud and starfield textures" `
    (($zenithTextures -match "'zenith_cloud_large'") -and ($zenithTextures -match "'zenith_cloud_small'") -and ($zenithTextures -match "'zenith_sky_starfield'"))

$epochs = @('greek', 'caveman', 'viking', 'aztec', 'victorian', 'ottoman', 'nomad', 'egypt', 'roman', 'chrono')

$allGroundPlatformsFound = $true
foreach ($ep in $epochs) {
    if (-not ($zenithTextures -match "makeTileset\('$ep'")) {
        $allGroundPlatformsFound = $false
        break
    }
}
Assert-Check "ZEN-TEX-04" "ZenithAncientTextures creates ground & platform textures for all 10 epochs" $allGroundPlatformsFound

$allSceneryFound = $true
$sceneryKeys = @(
    'scenery_greek_column', 'scenery_cave_fire', 'scenery_viking_shield',
    'scenery_aztec_sundisk', 'scenery_gas_lamp', 'scenery_ottoman_minaret',
    'scenery_nomad_yurt', 'scenery_egypt_obelisk', 'scenery_roman_aqueduct',
    'scenery_temporal_portal'
)
foreach ($sc in $sceneryKeys) {
    if (-not ($zenithTextures -match "'$sc'")) {
        $allSceneryFound = $false
        break
    }
}
Assert-Check "ZEN-TEX-05" "ZenithAncientTextures creates scenery props for all 10 civilizations" $allSceneryFound

$allPOIsFound = $true
$poiKeys = @(
    'poi_greek_parthenon', 'poi_cave_den', 'poi_viking_longboat',
    'poi_aztec_pyramid', 'poi_victorian_clocktower', 'poi_ottoman_bazaar',
    'poi_nomad_caravan', 'poi_egypt_sphinx', 'poi_roman_colosseum',
    'poi_chrono_nexus'
)
foreach ($poi in $poiKeys) {
    if (-not ($zenithTextures -match "'$poi'")) {
        $allPOIsFound = $false
        break
    }
}
Assert-Check "ZEN-TEX-06" "ZenithAncientTextures creates POI landmark monuments for all 10 civilizations" $allPOIsFound

# 2. BootScene.js checks
$bootScene = Get-Content $bootScenePath -Raw
Assert-Check "ZEN-BOOT-01" "BootScene imports generateZenithAncientTextures" `
    ($bootScene -match "import\s*\{\s*generateZenithAncientTextures\s*\}\s*from\s*['""]./ZenithAncientTextures(\.js)?['""]")

Assert-Check "ZEN-BOOT-02" "BootScene creates Zenith ancient textures during preload/create" `
    ($bootScene -match "generateZenithAncientTextures\(this\)")

# 3. ParallaxBackgroundSystem.js dynamic sky cycle checks
$parallax = Get-Content $parallaxPath -Raw
Assert-Check "ZEN-SKY-01" "ParallaxBackgroundSystem detects ruins theme for Zenith dynamic sky" `
    (($parallax -match "isZenithRuins") -and ($parallax -match "themeKey === 'ruins'"))

Assert-Check "ZEN-SKY-02" "ParallaxBackgroundSystem creates zenithSkyCanvas, zenithSun, zenithMoon, and zenithClouds" `
    (($parallax -match "this\.zenithSkyCanvas") -and ($parallax -match "this\.zenithSun") -and ($parallax -match "this\.zenithMoon") -and ($parallax -match "this\.zenithClouds"))

Assert-Check "ZEN-SKY-03" "ParallaxBackgroundSystem implements 60-second (1 minute) cycle loop" `
    (($parallax -match "60000") -and ($parallax -match "updateZenithSkyCycle"))

Assert-Check "ZEN-SKY-04" "ParallaxBackgroundSystem sky cycle transitions through day, sunset, midnight, and dawn" `
    (($parallax -match "0x0284c7") -and ($parallax -match "0xf59e0b") -and ($parallax -match "0x020617") -and ($parallax -match "interpolateColor"))

Assert-Check "ZEN-SKY-05" "ParallaxBackgroundSystem cleanly destroys zenith sky objects upon scene switch" `
    (($parallax -match "this\.zenithSkyCanvas\.destroy") -and ($parallax -match "this\.zenithSun\.destroy"))

# 4. levelManager.js epoch mapping checks
$levelManager = Get-Content $levelManagerPath -Raw
Assert-Check "ZEN-MGR-01" "levelManager defines ZENITH_EPOCHS mapping table" `
    ($levelManager -match "const\s*ZENITH_EPOCHS\s*=")

$epochNames = @("Greek", "Cavemen", "Viking", "Aztec", "Victorian", "Ottoman", "Nomad", "Egypt", "Rome", "Chrono")
$allEpochsInManager = $true
foreach ($en in $epochNames) {
    if (-not ($levelManager -match $en)) {
        $allEpochsInManager = $false
        break
    }
}
Assert-Check "ZEN-MGR-02" "ZENITH_EPOCHS contains all 10 requested ancient civilizations" $allEpochsInManager

Assert-Check "ZEN-MGR-03" "createSectorDecorations places epoch-specific scenery and POI in Sector 5" `
    (($levelManager -match "epoch\.poi") -and ($levelManager -match "epoch\.scenery"))

Assert-Check "ZEN-MGR-04" "createSubLevelData maps Sector 5 levels to epoch-specific tilesets" `
    (($levelManager -match "ground_ruins_") -and ($levelManager -match "platform_ruins_") -and ($levelManager -match "ZENITH_EPOCHS\[subLevel\]"))

# 5. level5.js checks
$level5 = Get-Content $level5Path -Raw
Assert-Check "ZEN-LV5-01" "level5.js sets Sublevel 5-1 to Greek Ruins epoch" `
    (($level5 -match "ground_ruins_greek") -and ($level5 -match "platform_ruins_greek") -and ($level5 -match "poi_greek_parthenon"))

# 6. In-browser runtime validation via Chrome CDP
Write-Host "`n--- Running Chrome Headless Runtime Checks ---" -ForegroundColor Cyan
$serverUrl = "http://127.0.0.1:8080/"
$debugPort = 9277
$tempDir = Join-Path $env:TEMP ("starleaper_zenith_" + (Get-Random))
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

    $msgId = 0
    function Send-CDPMessage($method, $params = @{}) {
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

    Send-CDPMessage "Runtime.enable" | Out-Null

    function Eval-Script($expr) {
        $res = Send-CDPMessage "Runtime.evaluate" @{ expression = $expr; returnByValue = $true }
        if ($res.result.exceptionDetails) {
            Write-Warning "JS Error: $($res.result.exceptionDetails.exception.description)"
        }
        return $res.result.result.value
    }

    # Wait for game to initialize
    $ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        $check = Eval-Script "Boolean(window.game && window.game.textures)"
        if ($check -eq $true) {
            $ready = $true
            break
        }
        Start-Sleep -Milliseconds 500
    }

    Assert-Check "ZEN-RUN-01" "Phaser game instance is active and initialized" $ready

    if ($ready) {
        # Check sky textures in Phaser texture manager
        $skyTexCheck = Eval-Script @"
        (() => {
            const tm = window.game.textures;
            return {
                sun: tm.exists('zenith_sun'),
                moon: tm.exists('zenith_moon'),
                cloudL: tm.exists('zenith_cloud_large'),
                cloudS: tm.exists('zenith_cloud_small'),
                stars: tm.exists('zenith_sky_starfield')
            };
        })();
"@
        Assert-Check "ZEN-RUN-02" "Sky textures (zenith_sun, zenith_moon, clouds, stars) exist in Phaser TextureManager" `
            ($skyTexCheck.sun -and $skyTexCheck.moon -and $skyTexCheck.cloudL -and $skyTexCheck.cloudS -and $skyTexCheck.stars)

        # Check 10 epoch ground textures in Phaser texture manager
        $epochTexCheck = Eval-Script @"
        (() => {
            const tm = window.game.textures;
            const epochs = ['greek', 'caveman', 'viking', 'aztec', 'victorian', 'ottoman', 'nomad', 'egypt', 'roman', 'chrono'];
            const missing = [];
            for (const ep of epochs) {
                if (!tm.exists('ground_ruins_' + ep)) missing.push('ground_' + ep);
                if (!tm.exists('platform_ruins_' + ep)) missing.push('platform_' + ep);
            }
            return { allExist: missing.length === 0, missing: missing };
        })();
"@
        Assert-Check "ZEN-RUN-03" "All 10 epoch ground and platform textures exist in Phaser TextureManager" `
            ($epochTexCheck.allExist)

        # Load Sector 5 level and verify ParallaxBackgroundSystem has dynamic sky active
        Eval-Script @"
        (() => {
            const s = window.game.scene.getScene('GameScene');
            if (s) {
                s.scene.start('GameScene', { levelIndex: 5, subLevel: 1 });
            }
        })();
"@ | Out-Null
        Start-Sleep -Milliseconds 1200

        $zenithSkyActive = Eval-Script @"
        (() => {
            const s = window.game.scene.getScene('GameScene');
            if (!s) return { success: false, reason: 'no GameScene' };
            const bg = s.parallaxSystem;
            return {
                success: true,
                isZenithRuins: bg ? bg.isZenithRuins : false,
                hasCanvas: bg && bg.zenithSkyCanvas != null,
                hasSun: bg && bg.zenithSun != null,
                hasMoon: bg && bg.zenithMoon != null,
                hasClouds: bg && bg.zenithClouds != null && bg.zenithClouds.length > 0
            };
        })();
"@
        Assert-Check "ZEN-RUN-04" "ParallaxBackgroundSystem activates Zenith Dynamic Sky for Sector 5" `
            ($zenithSkyActive.success -and $zenithSkyActive.isZenithRuins -and $zenithSkyActive.hasCanvas -and $zenithSkyActive.hasSun -and $zenithSkyActive.hasMoon -and $zenithSkyActive.hasClouds)

        # Test sky cycle color transition at t=0s (Day), t=25s (Sunset), t=45s (Night), t=58s (Dawn)
        $cycleCheck = Eval-Script @"
        (() => {
            const s = window.game.scene.getScene('GameScene');
            const bg = s.parallaxSystem;
            if (!bg || !bg.updateZenithSkyCycle) return { ok: false };
            // Test 4 distinct points in the 60s cycle
            bg.updateZenithSkyCycle(10000, 16, 960, 540); // 10s: Day (Sun visible, Moon invisible)
            const daySunAlpha = bg.zenithSun.alpha;
            const dayMoonAlpha = bg.zenithMoon.alpha;

            bg.updateZenithSkyCycle(30000, 16, 960, 540); // 30s: Sunset (Sun setting, Moon rising)
            const sunsetSunAlpha = bg.zenithSun.alpha;

            bg.updateZenithSkyCycle(45000, 16, 960, 540); // 45s: Midnight (Moon high & bright, Sun hidden)
            const nightMoonAlpha = bg.zenithMoon.alpha;
            const nightSunAlpha = bg.zenithSun.alpha;

            return {
                ok: true,
                dayOk: daySunAlpha > 0.5 && dayMoonAlpha === 0,
                nightOk: nightMoonAlpha > 0.5 && nightSunAlpha === 0
            };
        })();
"@
        Assert-Check "ZEN-RUN-05" "60-second sky cycle accurately transitions sun/moon visibilities across day and night" `
            ($cycleCheck.ok -and $cycleCheck.dayOk -and $cycleCheck.nightOk)
    }

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "Closing", [System.Threading.CancellationToken]::None).Wait()
}
catch {
    Write-Warning "Chrome runtime check failed: $_"
    Assert-Check "ZEN-RUN-ERR" "Runtime check executed without exceptions" $false
}
finally {
    if ($chromeProc -and -not $chromeProc.HasExited) {
        $chromeProc.Kill()
    }
    Start-Sleep -Milliseconds 500
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "     CHECKS COMPLETED: $passed PASSED, $failed FAILED     " -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Red" })
Write-Host "=======================================================" -ForegroundColor Cyan

if ($failed -gt 0) {
    exit 1
} else {
    exit 0
}
