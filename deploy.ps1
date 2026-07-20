# Gy WS - Deployment Script
# Deploys to GitHub and optionally to hosting platforms

param(
    [switch]$SkipGit = $false,
    [switch]$DeployFrontend = $false,
    [switch]$DeployBackend = $false
)

$ErrorActionPreference = "Stop"
$GyWSRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$GitHubUser = "amankumar.pro.hacker"
$RepoName = "Gy-WS"

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "║          Gy WS - Deployment Script                           ║" -ForegroundColor Cyan
Write-Host "║          Developed by Gyanendra Gaurav                       ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

if (-not $SkipGit) {
    Write-Host "📦 Setting up GitHub Repository..." -ForegroundColor Yellow
    Write-Host ""
    
    # Check if git is installed
    try {
        $gitVersion = git --version
        Write-Host "  ✓ Git found: $gitVersion" -ForegroundColor Green
    } catch {
        Write-Host "  ✗ Git not found. Please install Git from https://git-scm.com/" -ForegroundColor Red
        exit 1
    }
    
    # Initialize git if not already initialized
    if (-not (Test-Path "$GyWSRoot\.git")) {
        Write-Host "  → Initializing Git repository..." -ForegroundColor Yellow
        Set-Location $GyWSRoot
        git init
        git add .
        git commit -m "Initial commit - Gy WS AI Platform

Gy WS - Gyan Work Space
The World's Most Powerful AI Platform

Features:
- AI Brain with 100,000+ word responses
- 100+ games
- 9+ AI tools
- Hacking-proof security
- Subscription system with UPI payment
- Developer console

Developed by Gyanendra Gaurav | Bihar, India"
        Write-Host "  ✓ Git repository initialized" -ForegroundColor Green
    } else {
        Write-Host "  → Git repository already initialized" -ForegroundColor Yellow
    }
    
    # Add remote if not exists
    $remoteUrl = "https://github.com/$GitHubUser/$RepoName.git"
    $remotes = git remote
    
    if ($remotes -notcontains "origin") {
        Write-Host "  → Adding GitHub remote..." -ForegroundColor Yellow
        git remote add origin $remoteUrl
        Write-Host "  ✓ Remote added: $remoteUrl" -ForegroundColor Green
    } else {
        Write-Host "  → Remote 'origin' already exists" -ForegroundColor Yellow
    }
    
    # Push to GitHub
    Write-Host "  → Pushing to GitHub..." -ForegroundColor Yellow
    try {
        git branch -M main
        git push -u origin main
        Write-Host "  ✓ Successfully pushed to GitHub!" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠ Push failed. You may need to:" -ForegroundColor Yellow
        Write-Host "    1. Create repository at https://github.com/new" -ForegroundColor White
        Write-Host "    2. Repository name: $RepoName" -ForegroundColor White
        Write-Host "    3. Set to Public" -ForegroundColor White
        Write-Host "    4. Run this script again" -ForegroundColor White
        Write-Host ""
        Write-Host "  Or manually push:" -ForegroundColor Yellow
        Write-Host "    git push -u origin main" -ForegroundColor White
    }
    
    Write-Host ""
    Write-Host "📊 GitHub Repository:" -ForegroundColor Cyan
    Write-Host "  URL: https://github.com/$GitHubUser/$RepoName" -ForegroundColor White
    Write-Host ""
}

if ($DeployFrontend) {
    Write-Host "🚀 Deploying Frontend to Vercel..." -ForegroundColor Yellow
    Write-Host ""
    
    try {
        $vercelVersion = vercel --version
        Write-Host "  ✓ Vercel CLI found" -ForegroundColor Green
        
        Set-Location "$GyWSRoot\frontend"
        
        Write-Host "  → Building frontend..." -ForegroundColor Yellow
        npm run build
        
        Write-Host "  → Deploying to Vercel..." -ForegroundColor Yellow
        vercel --prod --yes
        
        Write-Host "  ✓ Frontend deployed!" -ForegroundColor Green
    } catch {
        Write-Host "  ⚠ Vercel deployment failed. Please install Vercel CLI:" -ForegroundColor Yellow
        Write-Host "    npm install -g vercel" -ForegroundColor White
        Write-Host "    vercel login" -ForegroundColor White
    }
}

if ($DeployBackend) {
    Write-Host "🚀 Deploying Backend..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Backend deployment options:" -ForegroundColor Cyan
    Write-Host "  1. Render.com - https://render.com" -ForegroundColor White
    Write-Host "  2. Railway.app - https://railway.app" -ForegroundColor White
    Write-Host "  3. Fly.io - https://fly.io" -ForegroundColor White
    Write-Host ""
    Write-Host "  Please deploy manually using DEPLOYMENT.md guide" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Deployment process complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Visit https://github.com/$GitHubUser/$RepoName" -ForegroundColor White
Write-Host "  2. Enable GitHub Pages (Settings → Pages → Source: main)" -ForegroundColor White
Write-Host "  3. Or deploy frontend to Vercel: cd frontend && vercel --prod" -ForegroundColor White
Write-Host "  4. Or deploy backend to Render.com" -ForegroundColor White
Write-Host ""
Write-Host "🔗 Important Links:" -ForegroundColor Cyan
Write-Host "  GitHub: https://github.com/$GitHubUser/$RepoName" -ForegroundColor White
Write-Host "  Developer: gyanendradev@gyol.com" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tip: Share the GitHub link with users!" -ForegroundColor Yellow
Write-Host ""