# capture_western_shop.ps1
$port = Get-Random -Minimum 9400 -Maximum 9800
$tempDir = Join-Path $env:TEMP ("chrome_shopw_" + (Get-Random))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$chromeArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--remote-debugging-port=$port",
    "--window-size=1200,820",
    "http://127.0.0.1:8080/"
)

$chrome = Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList $chromeArgs -PassThru
Start-Sleep -Milliseconds 2000

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json" -TimeoutSec 5
    $tab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    $wsUri = [System.Uri]$tab.webSocketDebuggerUrl
    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(25000)
    $ws.ConnectAsync($wsUri, $cts.Token).Wait()

    $script:msgId = 0
    function Send-CDP($method, $params = @{}) {
        $script:msgId++
        $obj = @{ id = $script:msgId; method = $method; params = $params }
        $json = $obj | ConvertTo-Json -Compress -Depth 10
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $seg = [System.ArraySegment[byte]]::new($bytes)
        $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()
        return $script:msgId
    }

    function Read-Until-Id($targetId) {
        $buffer = [byte[]]::new(4194304)
        while ($true) {
            $ms = New-Object System.IO.MemoryStream
            do {
                $seg = [System.ArraySegment[byte]]::new($buffer)
                $res = $ws.ReceiveAsync($seg, $cts.Token).Result
                $ms.Write($buffer, 0, $res.Count)
            } while (-not $res.EndOfMessage)
            $str = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
            $jsonObj = ConvertFrom-Json $str -ErrorAction SilentlyContinue
            if ($jsonObj -and $jsonObj.id -eq $targetId) { return $jsonObj }
        }
    }

    Start-Sleep -Milliseconds 1500

    # Switch scene to ShopScene
    $evalId = Send-CDP "Runtime.evaluate" @{
        expression = @"
(() => {
    window.game.scene.stop('GameScene');
    window.game.scene.start('ShopScene', { characterId: 'NOVA', returnScene: 'GameScene' });
})()
"@
    }
    Read-Until-Id $evalId | Out-Null
    Start-Sleep -Milliseconds 1500

    # Scroll horizontally to center the Frontier Duster and Desperado Poncho cards
    $scrollId = Send-CDP "Runtime.evaluate" @{
        expression = @"
(() => {
    const s = window.game.scene.getScene('ShopScene');
    if (s && s.setScroll) {
        s.setScroll(s.maxScrollX, 0); // scroll all the way right to show exclusive cards
    }
})()
"@
    }
    Read-Until-Id $scrollId | Out-Null
    Start-Sleep -Milliseconds 800

    # Capture Screenshot
    $shotId = Send-CDP "Page.captureScreenshot" @{ format = "png" }
    $resp = Read-Until-Id $shotId
    $bytes = [System.Convert]::FromBase64String($resp.result.data)

    $outBrain = "C:\Users\muiz.hameed\.gemini\antigravity-ide\brain\28eca43d-944b-4e3e-be4c-f0eeb6359563\western_shop_cards_live.png"
    $outLocal = ".\western_shop_cards_live.png"
    [System.IO.File]::WriteAllBytes($outBrain, $bytes)
    [System.IO.File]::WriteAllBytes($outLocal, $bytes)

    Write-Host "[SUCCESS] Captured live shop screen: $( $bytes.Length ) bytes"
} finally {
    if ($chrome -and -not $chrome.HasExited) { Stop-Process -Id $chrome.Id -Force }
    Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
