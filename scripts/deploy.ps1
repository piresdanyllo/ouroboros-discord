# Deploy script for Windows
# Usage: .\scripts\deploy.ps1

$ErrorActionPreference = "Stop"

$PROJECT_NAME = "ouroboros-discord-bot"
$ENVIRONMENT = "production"

Write-Host "🚀 Deploying $PROJECT_NAME to $ENVIRONMENT..." -ForegroundColor Cyan

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "❌ Error: .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env from .env.example"
    exit 1
}

# Load environment from .env
Get-Content .env | ForEach-Object {
    if ($_ -match '^\s*([^=]+)=(.*)$') {
        $name = $matches[1].Trim()
        $value = $matches[2].Trim()
        [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
    }
}

# Check required variables
if ([string]::IsNullOrEmpty($env:DISCORD_TOKEN)) {
    Write-Host "❌ Error: DISCORD_TOKEN not set in .env" -ForegroundColor Red
    exit 1
}

Write-Host "📦 Step 1: Installing dependencies..." -ForegroundColor Yellow
npm ci

Write-Host "🔍 Step 2: Running linter..." -ForegroundColor Yellow
npm run lint

Write-Host "🧪 Step 3: Running tests..." -ForegroundColor Yellow
npm test

Write-Host "🔨 Step 4: Building TypeScript..." -ForegroundColor Yellow
npm run build

Write-Host "🐳 Step 5: Building Docker image..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
docker build -t $PROJECT_NAME`:latest -t "$PROJECT_NAME`:$timestamp" .

Write-Host "✅ Step 6: Testing Docker image..." -ForegroundColor Yellow
docker-compose up -d
Start-Sleep -Seconds 5
docker-compose logs bot

Write-Host "✨ Deployment successful!" -ForegroundColor Green
Write-Host "To run the bot:" -ForegroundColor Green
Write-Host "  Production with Docker: docker-compose up -d"
Write-Host "  Production with PM2: pm2 start ecosystem.config.js --env production"
Write-Host "  Development: npm run dev"
