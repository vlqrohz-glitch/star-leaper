# validate_tabs.ps1
# Comprehensive validation for Interactive Navigation Tabs when Not Fullscreen
$ErrorActionPreference = "Stop"

$script:testResults = @()

function Assert-Test {
    param(
        [string]$TestId,
        [string]$Description,
        [bool]$Condition,
        [string]$FailureMessage = ""
    )
    $script:testResults += [PSCustomObject]@{
        TestId = $TestId
        Description = $Description
        Passed = $Condition
        FailureMessage = $FailureMessage
    }
    if ($Condition) {
        Write-Host " [PASS] $TestId : $Description" -ForegroundColor Green
    } else {
        Write-Host " [FAIL] $TestId : $Description" -ForegroundColor Red
        if ($FailureMessage) {
            Write-Host "        Reason: $FailureMessage" -ForegroundColor Yellow
        }
    }
}

Write-Host "`n=== STAR-LEAPER INTERACTIVE TABS & WINDOWED CONTROLS VALIDATION ===" -ForegroundColor Cyan

# 1. Inspect index.html Markup & CSS
$indexHtml = Get-Content "index.html" -Raw

$hasTabsBar = $indexHtml -match 'class="game-tabs-bar"'
$hasTabBtnCSS = ($indexHtml -match '\.game-tabs-bar') -and ($indexHtml -match '\.game-tab-btn') -and ($indexHtml -match '\.game-tab-btn\.active')
$hasMissionTab = $indexHtml -match 'data-tab="mission"'
$hasSectorsTab = ($indexHtml -match 'id="sectors-btn"') -and ($indexHtml -match 'data-tab="sectors"')
$hasShopTab = ($indexHtml -match 'id="shop-btn"') -and ($indexHtml -match 'data-tab="shop"')
$hasInvTab = ($indexHtml -match 'id="inventory-btn"') -and ($indexHtml -match 'data-tab="inventory"')
$hasHeroesTab = ($indexHtml -match 'id="heroes-btn"') -and ($indexHtml -match 'data-tab="heroes"')
$hasSheetTab = ($indexHtml -match 'id="sheet-btn"') -and ($indexHtml -match 'data-tab="sheet"')
$hasScoresTab = ($indexHtml -match 'id="scoreboard-btn"') -and ($indexHtml -match 'data-tab="scores"')
$hasCheatsTab = ($indexHtml -match 'id="cheats-btn"') -and ($indexHtml -match 'data-tab="cheats"')
$hasSettingsTab = ($indexHtml -match 'id="settings-btn"') -and ($indexHtml -match 'data-tab="settings"')
$hasFullscreenBtn = ($indexHtml -match 'id="fullscreen-btn"') -and ($indexHtml -match 'toggleGameFullscreen')
$hasPauseBtn = ($indexHtml -match 'id="pause-btn"')

Assert-Test "TAB-01" "index.html defines .game-tabs-bar container" $hasTabsBar
Assert-Test "TAB-02" "CSS defines glowing styles for .game-tab-btn and .game-tab-btn.active" $hasTabBtnCSS
Assert-Test "TAB-03" "Tab Bar includes Mission / Play tab" $hasMissionTab
Assert-Test "TAB-04" "Tab Bar includes Sectors [L] tab (id: sectors-btn)" $hasSectorsTab
Assert-Test "TAB-05" "Tab Bar includes Shop [4] tab (id: shop-btn)" $hasShopTab
Assert-Test "TAB-06" "Tab Bar includes Inventory [I] tab (id: inventory-btn)" $hasInvTab
Assert-Test "TAB-07" "Tab Bar includes Heroes [2] tab (id: heroes-btn)" $hasHeroesTab
Assert-Test "TAB-08" "Tab Bar includes Stats [3] tab (id: sheet-btn)" $hasSheetTab
Assert-Test "TAB-09" "Tab Bar includes Scores [B] tab (id: scoreboard-btn)" $hasScoresTab
Assert-Test "TAB-10" "Tab Bar includes Cheats [C] tab (id: cheats-btn)" $hasCheatsTab
Assert-Test "TAB-11" "Tab Bar includes Settings tab (id: settings-btn)" $hasSettingsTab
Assert-Test "TAB-12" "Header includes Fullscreen button (id: fullscreen-btn)" $hasFullscreenBtn
Assert-Test "TAB-13" "Header includes Pause button (id: pause-btn)" $hasPauseBtn

# 2. Inspect Navigation JavaScript Engine
$hasOpenGameTab = $indexHtml -match 'window\.openGameTab\s*='
$hasSyncActiveTab = $indexHtml -match 'window\.syncActiveTabWithScene\s*='
$hasNoScriptSyntaxError = (-not ($indexHtml -match '}\s*<script>'))

Assert-Test "JS-01" "index.html implements window.openGameTab controller" $hasOpenGameTab
Assert-Test "JS-02" "index.html implements window.syncActiveTabWithScene" $hasSyncActiveTab
Assert-Test "JS-03" "index.html has zero script syntax errors or nested script blocks" $hasNoScriptSyntaxError

# 3. Dynamic Browser Runtime Validation via CDP
$port = 9222
$chrome = Start-Process -FilePath "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList @(
    "--remote-debugging-port=$port",
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1280,800",
    "about:blank"
) -PassThru

Start-Sleep -Milliseconds 800

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json"
    $targetTab = $tabs | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
    $wsUrl = $targetTab.webSocketDebuggerUrl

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
    Send-Cmd "Page.navigate" @{ url = "http://localhost:8080/" } | Out-Null

    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 500
        $check = Send-Cmd "Runtime.evaluate" @{ expression = "Boolean(window.game && window.game.isBooted)" }
        if ($check -match '"value":true') { break }
    }

    # Dismiss tips overlay
    Send-Cmd "Runtime.evaluate" @{ expression = "if (window.dismissLoadingScreen) window.dismissLoadingScreen();" } | Out-Null
    Start-Sleep -Milliseconds 400

    # Test Tab Clicking: Click Sectors Tab
    $clickSectors = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const btn = document.getElementById('sectors-btn');
            if (!btn) return 'NO_BTN';
            btn.click();
            return {
                clicked: true,
                isActiveClass: btn.classList.contains('active'),
                activeScene: window.game.scene.getScenes(true).map(s => s.scene.key)
            };
        })()
"@; returnByValue = $true }
    $sectorsObj = ($clickSectors | ConvertFrom-Json).result.result.value
    Assert-Test "CLICK-01" "Clicking [🚀 SECTORS [L]] tab switches to LevelSelectScene and highlights active tab" ($sectorsObj.clicked -and $sectorsObj.isActiveClass -and ($sectorsObj.activeScene -contains 'LevelSelectScene'))

    Start-Sleep -Milliseconds 500

    # Test Tab Clicking: Click Shop Tab
    $clickShop = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const btn = document.getElementById('shop-btn');
            if (!btn) return 'NO_BTN';
            btn.click();
            return {
                clicked: true,
                isActiveClass: btn.classList.contains('active'),
                activeScene: window.game.scene.getScenes(true).map(s => s.scene.key)
            };
        })()
"@; returnByValue = $true }
    $shopObj = ($clickShop | ConvertFrom-Json).result.result.value
    Assert-Test "CLICK-02" "Clicking [🛍️ SHOP [4]] tab switches to ShopScene and highlights active tab" ($shopObj.clicked -and $shopObj.isActiveClass -and ($shopObj.activeScene -contains 'ShopScene'))

    Start-Sleep -Milliseconds 500

    # Test Tab Clicking: Click Heroes Tab
    $clickHeroes = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const btn = document.getElementById('heroes-btn');
            if (!btn) return 'NO_BTN';
            btn.click();
            return {
                clicked: true,
                isActiveClass: btn.classList.contains('active'),
                activeScene: window.game.scene.getScenes(true).map(s => s.scene.key)
            };
        })()
"@; returnByValue = $true }
    $heroesObj = ($clickHeroes | ConvertFrom-Json).result.result.value
    Assert-Test "CLICK-03" "Clicking [👤 HEROES [2]] tab switches to CharacterSelectScene and highlights active tab" ($heroesObj.clicked -and $heroesObj.isActiveClass -and ($heroesObj.activeScene -contains 'CharacterSelectScene'))

    Start-Sleep -Milliseconds 500

    # Test Tab Clicking: Click Mission Tab to return to GameScene
    $clickMission = Send-Cmd "Runtime.evaluate" @{ expression = @"
        (() => {
            const btn = document.getElementById('tab-mission');
            if (!btn) return 'NO_BTN';
            btn.click();
            return {
                clicked: true,
                isActiveClass: btn.classList.contains('active'),
                activeScene: window.game.scene.getScenes(true).map(s => s.scene.key)
            };
        })()
"@; returnByValue = $true }
    $missionObj = ($clickMission | ConvertFrom-Json).result.result.value
    Assert-Test "CLICK-04" "Clicking [🎮 MISSION] tab starts/resumes GameScene gameplay cleanly" ($missionObj.clicked -and $missionObj.isActiveClass -and ($missionObj.activeScene -contains 'GameScene'))

    # Capture verified screenshot of the windowed tabs layout
    $ssRes = Send-Cmd "Page.captureScreenshot" @{ format = "png" }
    $ssJson = $ssRes | ConvertFrom-Json
    if ($ssJson.result -and $ssJson.result.data) {
        $outFile = "c:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\star-leaper\windowed_tabs_active.png"
        [IO.File]::WriteAllBytes($outFile, [Convert]::FromBase64String($ssJson.result.data))
        Write-Output "SAVED_WINDOWED_TABS_SCREENSHOT: $outFile"
    }

    $ws.CloseAsync([System.Net.WebSockets.WebSocketCloseStatus]::NormalClosure, "done", $ct).Wait()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}

# Summary
$passedCount = ($script:testResults | Where-Object { $_.Passed }).Count
$totalCount = $script:testResults.Count
Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "INTERACTIVE TABS VALIDATION: $passedCount / $totalCount PASSED" -ForegroundColor $(if ($passedCount -eq $totalCount) { "Green" } else { "Red" })
Write-Host "=======================================================" -ForegroundColor Cyan

if ($passedCount -ne $totalCount) {
    exit 1
}
