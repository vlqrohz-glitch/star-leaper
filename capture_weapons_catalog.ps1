# capture_weapons_catalog.ps1
$port = Get-Random -Minimum 9400 -Maximum 9800
$tempDir = Join-Path $env:TEMP ("chrome_weap_" + (Get-Random))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$outPath = "C:\Users\muiz.hameed\.gemini\antigravity-ide\brain\28eca43d-944b-4e3e-be4c-f0eeb6359563\all_9_guns_visual_catalog.png"
$localOut = ".\all_9_guns_visual_catalog.png"

$chromeArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--remote-debugging-port=$port",
    "--window-size=1280,1320",
    "http://127.0.0.1:8080/weapons_visual_catalog.html"
)

$chrome = Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList $chromeArgs -PassThru
Start-Sleep -Milliseconds 2000

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json" -TimeoutSec 5
    $tab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    $wsUri = [System.Uri]$tab.webSocketDebuggerUrl

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(15000)
    $ws.ConnectAsync($wsUri, $cts.Token).Wait()

    # Wait for page canvas rendering
    Start-Sleep -Milliseconds 1200

    $req = @{ id = 1; method = "Page.captureScreenshot"; params = @{ format = "png" } } | ConvertTo-Json -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($req)
    $seg = [System.ArraySegment[byte]]::new($bytes)
    $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()

    $buffer = [byte[]]::new(4194304)
    $ms = New-Object System.IO.MemoryStream
    do {
        $rseg = [System.ArraySegment[byte]]::new($buffer)
        $res = $ws.ReceiveAsync($rseg, $cts.Token).Result
        $ms.Write($buffer, 0, $res.Count)
    } while (-not $res.EndOfMessage)

    $json = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
    $obj = ConvertFrom-Json $json
    $base64 = $obj.result.data
    $pngBytes = [System.Convert]::FromBase64String($base64)

    [System.IO.File]::WriteAllBytes($outPath, $pngBytes)
    [System.IO.File]::WriteAllBytes($localOut, $pngBytes)
    Write-Host "[SUCCESS] Rendered all 9 guns visual catalog: $( $pngBytes.Length ) bytes"
} finally {
    if ($chrome -and -not $chrome.HasExited) { Stop-Process -Id $chrome.Id -Force }
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
