# capture_preview.ps1
$port = Get-Random -Minimum 9400 -Maximum 9800
$tempDir = Join-Path $env:TEMP ("chrome_wtest_" + (Get-Random))
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$chromeArgs = @(
    "--headless=new",
    "--disable-gpu",
    "--user-data-dir=$tempDir",
    "--remote-debugging-port=$port",
    "--window-size=650,550",
    "http://127.0.0.1:8080/test_western_sprites.html"
)

$chrome = Start-Process "C:\Program Files\Google\Chrome\Application\chrome.exe" -ArgumentList $chromeArgs -PassThru
Start-Sleep -Milliseconds 1500

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:$port/json" -TimeoutSec 5
    $tab = $tabs | Where-Object { $_.type -eq "page" } | Select-Object -First 1
    $wsUri = [System.Uri]$tab.webSocketDebuggerUrl
    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(10000)
    $ws.ConnectAsync($wsUri, $cts.Token).Wait()

    Start-Sleep -Milliseconds 1000

    $req = @{ id = 1; method = "Page.captureScreenshot"; params = @{ format = "png" } } | ConvertTo-Json -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($req)
    $ws.SendAsync([System.ArraySegment[byte]]::new($bytes), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()

    $buf = [byte[]]::new(2097152)
    $ms = New-Object System.IO.MemoryStream
    do {
        $r = $ws.ReceiveAsync([System.ArraySegment[byte]]::new($buf), $cts.Token).Result
        $ms.Write($buf, 0, $r.Count)
    } while (-not $r.EndOfMessage)

    $obj = ConvertFrom-Json ([System.Text.Encoding]::UTF8.GetString($ms.ToArray()))
    [System.IO.File]::WriteAllBytes("C:\Users\muiz.hameed\.gemini\antigravity-ide\brain\28eca43d-944b-4e3e-be4c-f0eeb6359563\western_outfits_preview.png", [System.Convert]::FromBase64String($obj.result.data))
    Write-Host "[SUCCESS] Saved western_outfits_preview.png"
} finally {
    if ($chrome) { Stop-Process -Id $chrome.Id -Force }
    Remove-Item $tempDir -Recurse -Force -ErrorAction SilentlyContinue
}
