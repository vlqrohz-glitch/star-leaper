$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$rnd = [Guid]::NewGuid().ToString("N")
$freshDir = "C:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\chrome_test_$rnd"

$chromeProc = Start-Process $chromePath -ArgumentList "--headless=new", "--remote-debugging-port=9232", "--user-data-dir=$freshDir", "https://starleaper.netlify.app" -PassThru
Start-Sleep -Seconds 5

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:9232/json"
    $pageTab = $tabs | Where-Object { $_.url -like "*starleaper.netlify.app*" -and $_.type -eq "page" } | Select-Object -First 1

    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(20000)
    $ws.ConnectAsync([System.Uri]$pageTab.webSocketDebuggerUrl, $cts.Token).Wait()

    $evalPayload = @{
        id = 1
        method = "Runtime.evaluate"
        params = @{
            expression = "new Promise((resolve) => { import('./src/main.js').then(() => resolve({ success: true, game: typeof window.game, canvas: document.querySelectorAll('canvas').length })).catch(err => resolve({ error: err.message, stack: err.stack })); })"
            awaitPromise = $true
            returnByValue = $true
        }
    }
    $json = $evalPayload | ConvertTo-Json -Compress
    $b = [System.Text.Encoding]::UTF8.GetBytes($json)
    $ws.SendAsync([System.ArraySegment[byte]]::new($b), [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()

    Start-Sleep -Seconds 3

    $buf = [byte[]]::new(1048576)
    $seg = [System.ArraySegment[byte]]::new($buf)
    $res = $ws.ReceiveAsync($seg, $cts.Token).Result
    $str = [System.Text.Encoding]::UTF8.GetString($buf, 0, $res.Count)
    Write-Host "RESPONSE: $str"

} finally {
    if ($chromeProc) { Stop-Process -Id $chromeProc.Id -Force -ErrorAction SilentlyContinue }
    Remove-Item -Path $freshDir -Recurse -Force -ErrorAction SilentlyContinue
}
