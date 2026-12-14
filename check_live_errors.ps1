# check_live_errors.ps1
$ErrorActionPreference = "Stop"
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$rnd = [Guid]::NewGuid().ToString("N")
$freshDir = "C:\Users\muiz.hameed\.gemini\antigravity-ide\scratch\chrome_diag_$rnd"

$chromeProc = Start-Process $chromePath `
    -ArgumentList "--headless=new", "--incognito", "--remote-debugging-port=9230", "--user-data-dir=$freshDir", "https://starleaper.netlify.app" `
    -PassThru

Start-Sleep -Seconds 4

try {
    $tabs = Invoke-RestMethod -Uri "http://127.0.0.1:9230/json"
    $pageTab = $tabs | Where-Object { $_.url -like "*starleaper.netlify.app*" -and $_.type -eq "page" } | Select-Object -First 1

    $wsUri = [System.Uri]$pageTab.webSocketDebuggerUrl
    $ws = New-Object System.Net.WebSockets.ClientWebSocket
    $cts = New-Object System.Threading.CancellationTokenSource(20000)
    $ws.ConnectAsync($wsUri, $cts.Token).Wait()

    $msgId = 0
    function Send-CDP($method, $params = @{}) {
        $script:msgId++
        $obj = @{ id = $script:msgId; method = $method; params = $params }
        $json = $obj | ConvertTo-Json -Compress -Depth 10
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $segment = [System.ArraySegment[byte]]::new($bytes)
        $ws.SendAsync($segment, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $cts.Token).Wait()
        return $script:msgId
    }

    Send-CDP "Runtime.enable" | Out-Null
    Send-CDP "Log.enable" | Out-Null
    Send-CDP "Network.enable" | Out-Null

    # Reload to catch startup errors
    Send-CDP "Page.enable" | Out-Null
    Send-CDP "Page.reload" | Out-Null

    $buffer = [byte[]]::new(1048576)
    $timeout = [DateTime]::Now.AddSeconds(6)
    while ([DateTime]::Now -lt $timeout -and $ws.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
        $ms = New-Object System.IO.MemoryStream
        do {
            $segment = [System.ArraySegment[byte]]::new($buffer)
            $res = $ws.ReceiveAsync($segment, $cts.Token).Result
            $ms.Write($buffer, 0, $res.Count)
        } while (-not $res.EndOfMessage)
        $str = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
        $jsonObj = ConvertFrom-Json $str -ErrorAction SilentlyContinue
        if ($jsonObj.method -eq "Runtime.exceptionThrown") {
            Write-Host "EXCEPTION:" -ForegroundColor Red
            Write-Host ($jsonObj.params.exceptionDetails | ConvertTo-Json -Depth 5) -ForegroundColor Red
        }
        if ($jsonObj.method -eq "Runtime.consoleAPICalled") {
            Write-Host "CONSOLE [$($jsonObj.params.type)]:" -ForegroundColor Yellow
            Write-Host ($jsonObj.params.args | ForEach-Object { $_.value } | Out-String)
        }
        if ($jsonObj.method -eq "Log.entryAdded") {
            Write-Host "LOG: $($jsonObj.params.entry.text)" -ForegroundColor Magenta
        }
        if ($jsonObj.method -eq "Network.responseReceived" -and $jsonObj.params.response.status -ge 400) {
            Write-Host "HTTP $($jsonObj.params.response.status) : $($jsonObj.params.response.url)" -ForegroundColor DarkRed
        }
    }
} finally {
    if ($chromeProc -and -not $chromeProc.HasExited) {
        Stop-Process -Id $chromeProc.Id -Force -ErrorAction SilentlyContinue
    }
    Remove-Item -Path $freshDir -Recurse -Force -ErrorAction SilentlyContinue
}
