<#
.SYNOPSIS
NUR Finance — Zero-Cost Cloudflare Tunnel Launcher ($0 MVP Live Publish)
Requires Cloudflare.cloudflared:
  winget install Cloudflare.cloudflared
  cloudflared tunnel login
  cloudflared tunnel create nur-finance
  cloudflared tunnel route dns nur-finance nurfinance.com
#>
param(
    [string]$TunnelName = "nur-finance",
    [string]$LocalUrl = "http://localhost:3000"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    Write-Host "cloudflared bulunamadi. Kurulum icin:" -ForegroundColor Yellow
    Write-Host "  winget install Cloudflare.cloudflared" -ForegroundColor Cyan
    exit 1
}

try {
    $resp = Invoke-WebRequest -Uri $LocalUrl -UseBasicParsing -TimeoutSec 3
    Write-Host "Local NUR Terminal aktif ($LocalUrl - HTTP $($resp.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "Uyari: $LocalUrl su an yanit vermiyor. Once 'npm run start' veya 'npm run dev' baslatin." -ForegroundColor Yellow
}

Write-Host "Cloudflare Tunnel baslatiliyor ($TunnelName -> $LocalUrl)..." -ForegroundColor Cyan
cloudflared tunnel --url $LocalUrl run $TunnelName

