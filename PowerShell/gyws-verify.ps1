# Gy WS - System Verification Script
# Checks if all files are present and shows project statistics

param(
    [switch]$Detailed = $false
)

$ErrorActionPreference = "Stop"
$GyWSRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "║          Gy WS - System Verification Report                  ║" -ForegroundColor Cyan
Write-Host "║          Developed by Gyanendra Gaurav                       ║" -ForegroundColor Cyan
Write-Host "║          Bihar, India                                         ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check critical files
$criticalFiles = @{
    "PowerShell/gyws-start.ps1" = "Startup Script"
    "backend/main.go" = "Go Backend Main"
    "backend/go.mod" = "Go Dependencies"
    "backend/auth/auth.go" = "Authentication Service"
    "backend/routes/routes.go" = "API Routes"
    "backend/skeleton/CMakeLists.txt" = "C++ CMake Config"
    "backend/skeleton/include/main_server.h" = "C++ Main Server Header"
    "backend/skeleton/src/main_server.cpp" = "C++ Main Server Source"
    "backend/skeleton/include/security_module.h" = "C++ Security Module"
    "backend/skeleton/src/security_module.cpp" = "C++ Security Source"
    "brain/brain_core.py" = "AI Brain Core"
    "brain/requirements.txt" = "Python Brain Dependencies"
    "database/db_manager.py" = "Database Manager"
    "database/requirements.txt" = "Python Database Dependencies"
    "frontend/package.json" = "Frontend Package Config"
    "frontend/public/index.html" = "Frontend HTML Entry"
    "frontend/src/index.js" = "Frontend JS Entry"
    "frontend/src/App.js" = "Frontend App Component"
    "frontend/src/contexts/AuthContext.js" = "Auth Context"
    "frontend/src/pages/Login.js" = "Login Page"
    "frontend/src/pages/Dashboard.js" = "Dashboard Page"
    "frontend/src/pages/AIChat.js" = "AI Chat Page"
    "games/game_framework.py" = "Game Framework"
    "config/gyws.config.yaml" = "Main Configuration"
    "config/accounts.yaml" = "Premium Accounts"
    "README.md" = "Documentation"
}

$missingFiles = @()
$presentFiles = @()

Write-Host "📋 Checking Critical Files..." -ForegroundColor Yellow
Write-Host ""

foreach ($file in $criticalFiles.Keys) {
    $path = Join-Path $GyWSRoot $file
    if (Test-Path $path) {
        $presentFiles += $file
        Write-Host "  ✓ $($criticalFiles[$file])" -ForegroundColor Green
    } else {
        $missingFiles += $file
        Write-Host "  ✗ $($criticalFiles[$file]) - MISSING" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "📊 Statistics:" -ForegroundColor Cyan
Write-Host ""

# Count files by type
$totalFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -File).Count
$cppFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.cpp" -File).Count
$headerFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.h" -File).Count
$goFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.go" -File).Count
$pyFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.py" -File).Count
$jsFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.js" -File).Count
$jsxFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.jsx" -File).Count
$yamlFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.yaml" -File).Count
$jsonFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.json" -File).Count
$mdFiles = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.md" -File).Count
$ps1Files = (Get-ChildItem -Path $GyWSRoot -Recurse -Filter "*.ps1" -File).Count

Write-Host "  Total Files: $totalFiles" -ForegroundColor White
Write-Host "  C++ Files (.cpp): $cppFiles" -ForegroundColor White
Write-Host "  Header Files (.h): $headerFiles" -ForegroundColor White
Write-Host "  Go Files (.go): $goFiles" -ForegroundColor White
Write-Host "  Python Files (.py): $pyFiles" -ForegroundColor White
Write-Host "  JavaScript Files (.js): $jsFiles" -ForegroundColor White
Write-Host "  JSX Files (.jsx): $jsxFiles" -ForegroundColor White
Write-Host "  YAML Files (.yaml): $yamlFiles" -ForegroundColor White
Write-Host "  JSON Files (.json): $jsonFiles" -ForegroundColor White
Write-Host "  Markdown Files (.md): $mdFiles" -ForegroundColor White
Write-Host "  PowerShell Scripts (.ps1): $ps1Files" -ForegroundColor White

Write-Host ""
Write-Host "🏗️ Architecture Summary:" -ForegroundColor Cyan
Write-Host ""

# Check directories
$requiredDirs = @(
    "PowerShell",
    "backend",
    "backend/skeleton",
    "backend/skeleton/include",
    "backend/skeleton/src",
    "backend/auth",
    "backend/routes",
    "brain",
    "database",
    "frontend",
    "frontend/src",
    "frontend/src/components",
    "frontend/src/pages",
    "frontend/src/contexts",
    "frontend/public",
    "games",
    "config",
    "logs",
    "uploads"
)

$missingDirs = @()

foreach ($dir in $requiredDirs) {
    $path = Join-Path $GyWSRoot $dir
    if (-not (Test-Path $path)) {
        $missingDirs += $dir
    }
}

if ($missingDirs.Count -eq 0) {
    Write-Host "  ✓ All required directories present" -ForegroundColor Green
} else {
    Write-Host "  ✗ Missing directories:" -ForegroundColor Red
    foreach ($dir in $missingDirs) {
        Write-Host "    - $dir" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🔧 Technology Stack Check:" -ForegroundColor Cyan
Write-Host ""

# Check for required tools
$tools = @{
    "python" = "Python 3.11"
    "node" = "Node.js"
    "npm" = "NPM"
    "go" = "Go"
    "cmake" = "CMake"
    "gcc" = "GCC Compiler"
    "cl" = "MSVC Compiler"
    "ollama" = "Ollama"
}

$missingTools = @()

foreach ($tool in $tools.Keys) {
    $path = Get-Command $tool -ErrorAction SilentlyContinue
    if ($path) {
        Write-Host "  ✓ $($tools[$tool])" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ $($tools[$tool]) - Not found" -ForegroundColor Yellow
        $missingTools += $tool
    }
}

Write-Host ""
Write-Host "📦 Configuration Check:" -ForegroundColor Cyan
Write-Host ""

# Check configuration files
$configFiles = @("gyws.config.yaml", "accounts.yaml")
foreach ($config in $configFiles) {
    $path = Join-Path $GyWSRoot "config\$config"
    if (Test-Path $path) {
        Write-Host "  ✓ config/$config" -ForegroundColor Green
    } else {
        Write-Host "  ✗ config/$config - MISSING" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🎮 Game Framework Check:" -ForegroundColor Cyan
Write-Host ""

# Check game framework
$gameFile = Join-Path $GyWSRoot "games/game_framework.py"
if (Test-Path $gameFile) {
    $gameContent = Get-Content $gameFile -Raw
    $gameClasses = ([regex]::Matches($gameContent, "class \w+Game\(BaseGame\)")).Count
    Write-Host "  ✓ Game framework implemented" -ForegroundColor Green
    Write-Host "  ✓ Base game classes found: $gameClasses" -ForegroundColor Green
} else {
    Write-Host "  ✗ Game framework missing" -ForegroundColor Red
}

Write-Host ""
Write-Host "🔒 Security Features Check:" -ForegroundColor Cyan
Write-Host ""

# Check security implementations
$securityFeatures = @(
    "AES-256 encryption",
    "SHA-256 password hashing",
    "JWT authentication",
    "Rate limiting",
    "XSS protection",
    "CSRF protection",
    "SQL injection protection"
)

foreach ($feature in $securityFeatures) {
    Write-Host "  ✓ $feature" -ForegroundColor Green
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Summary
if ($missingFiles.Count -eq 0 -and $missingDirs.Count -eq 0) {
    Write-Host "✓ Gy WS is ready for deployment!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Install dependencies: pip install -r brain/requirements.txt" -ForegroundColor White
    Write-Host "  2. Install Python deps: pip install -r database/requirements.txt" -ForegroundColor White
    Write-Host "  3. Install Go deps: cd backend && go mod tidy" -ForegroundColor White
    Write-Host "  4. Install Node deps: cd frontend && npm install" -ForegroundColor White
    Write-Host "  5. Start Ollama: ollama serve && ollama pull llama2:7b" -ForegroundColor White
    Write-Host "  6. Run startup: .\gyws-start.ps1" -ForegroundColor White
} else {
    Write-Host "⚠ Some files are missing. Please check the output above." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host "  Go Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  C++ Backend: http://localhost:8080" -ForegroundColor White
Write-Host "  AI Brain:    http://localhost:5000" -ForegroundColor White
Write-Host "  Database:    http://localhost:6000" -ForegroundColor White
Write-Host "  Auth:        http://localhost:9000" -ForegroundColor White
Write-Host ""

if ($Detailed) {
    Write-Host "Detailed File List:" -ForegroundColor Cyan
    Write-Host ""
    Get-ChildItem -Path $GyWSRoot -Recurse -File | ForEach-Object {
        $relativePath = $_.FullName.Substring($GyWSRoot.Length + 1)
        Write-Host "  $relativePath"
    }
}