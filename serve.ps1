param(
  [int]$Port = 8080
)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".json" = "application/json"
  ".ico"  = "image/x-icon"
}

Write-Host "GlobalLearn is running at $Prefix (Press Ctrl+C to stop)" -ForegroundColor Cyan
Start-Process $Prefix

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $RequestPath = $Context.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($RequestPath)) { $RequestPath = "index.html" }

    $SafePath = $RequestPath -replace '/', [IO.Path]::DirectorySeparatorChar
    $FullPath = [IO.Path]::GetFullPath((Join-Path $Root $SafePath))

    if (-not $FullPath.StartsWith($Root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $FullPath -PathType Leaf)) {
      $Context.Response.StatusCode = 404
      $Bytes = [Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Context.Response.Close()
      continue
    }

    $Ext = [IO.Path]::GetExtension($FullPath).ToLowerInvariant()
    $Context.Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
    $Bytes = [IO.File]::ReadAllBytes($FullPath)
    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.Close()
  }
} finally {
  $Listener.Stop()
}
