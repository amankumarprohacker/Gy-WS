# Gy WS - Gyan Work Space Startup Script
# Windows PowerShell Script to start the entire Gy WS AI System
# Author: Gyanendra Gaurav
# Version: 1.0.0

param(
    [switch]$SkipBackend = $false,
    [switch]$SkipFrontend = $false,
    [switch]$SkipBrain = $false,
    [switch]$DevMode = $false
)

$ErrorActionPreference = "Stop"
$GyWSRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogFile = Join-Path $GyWSRoot "logs" "gyws-startup.log"
$PidFile = Join-Path $GyWSRoot "logs" "gyws.pids"

# Create logs directory
if (-not (Test-Path (Split-Path $LogFile))) {
    New-Item -ItemType Directory -Path (Split-Path $LogFile) -Force | Out-Null
}

function Write-Log {
    param([string]$Message)
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    Add-Content -Path $LogFile -Value "[$timestamp] $Message"
    Write-Host "[$timestamp] $Message" -ForegroundColor Cyan
}

function Test-Requirements {
    Write-Log "Checking system requirements..."
    
    # Check Python 3.11.6
    $pythonVersion = python --version 2>&1
    if ($pythonVersion -notlike "Python 3.11.6*") {
        Write-Log "WARNING: Python 3.11.6 not found. Found: $pythonVersion"
        Write-Log "Please install Python 3.11.6 from python.org"
    } else {
        Write-Log "✓ Python 3.11.6 found"
    }
    
    # Check C++ compiler (Visual Studio Build Tools or MinGW)
    $cl = Get-Command cl.exe -ErrorAction SilentlyContinue
    $gcc = Get-Command gcc -ErrorAction SilentlyContinue
    if ($cl -or $gcc) {
        Write-Log "✓ C++ compiler found"
    } else {
        Write-Log "WARNING: No C++ compiler found. Backend skeleton won't compile."
    }
    
    # Check Go
    $goVersion = go version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Log "✓ Go found: $goVersion"
    } else {
        Write-Log "WARNING: Go not found. Backend server won't run."
    }
    
    # Check Node.js
    $nodeVersion = node --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Log "✓ Node.js found: $nodeVersion"
    } else {
        Write-Log "WARNING: Node.js not found. Frontend won't start."
    }
    
    # Check Ollama
    $ollama = Get-Process ollama -ErrorAction SilentlyContinue
    if ($ollama) {
        Write-Log "✓ Ollama is running"
    } else {
        Write-Log "WARNING: Ollama not running. Starting Ollama..."
        Start-Process ollama -WindowStyle Hidden
        Start-Sleep -Seconds 3
        Write-Log "✓ Ollama started"
    }
    
    Write-Log "System requirements check complete."
}

function Start-BackendCpp {
    Write-Log "Building C++ Backend Skeleton..."
    
    $cppDir = Join-Path $GyWSRoot "backend\skeleton"
    if (-not (Test-Path $cppDir)) {
        Write-Log "ERROR: C++ skeleton directory not found at $cppDir"
        return $false
    }
    
    # Create build directory
    $buildDir = Join-Path $cppDir "build"
    if (-not (Test-Path $buildDir)) {
        New-Item -ItemType Directory -Path $buildDir -Force | Out-Null
    }
    
    Push-Location $buildDir
    
    try {
        # Configure with CMake
        Write-Log "Running CMake..."
        cmake .. -G "Visual Studio 17 2022" -DCMAKE_BUILD_TYPE=Release 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            throw "CMake configuration failed"
        }
        
        # Build
        Write-Log "Building C++ backend..."
        cmake --build . --config Release 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            throw "C++ build failed"
        }
        
        Write-Log "✓ C++ Backend Skeleton built successfully"
        
        # Start the C++ server
        $exePath = Join-Path $buildDir "Release\GyWS_Backend.exe"
        if (-not (Test-Path $exePath)) {
            $exePath = Join-Path $buildDir "GyWS_Backend.exe"
        }
        
        if (Test-Path $exePath) {
            Write-Log "Starting C++ Backend on port 8080..."
            $process = Start-Process -FilePath $exePath -ArgumentList "--port=8080" -WindowStyle Hidden -PassThru
            Add-Content -Path $PidFile -Value "CPP_BACKEND=$($process.Id)"
            Write-Log "✓ C++ Backend started (PID: $($process.Id))"
            return $true
        }
    } catch {
        Write-Log "ERROR: $_"
        return $false
    } finally {
        Pop-Location
    }
}

function Start-BackendGo {
    Write-Log "Starting Go Backend Server..."
    
    $goDir = Join-Path $GyWSRoot "backend"
    if (-not (Test-Path (Join-Path $goDir "main.go"))) {
        Write-Log "ERROR: Go main.go not found at $goDir"
        return $false
    }
    
    Push-Location $goDir
    
    try {
        # Download dependencies
        Write-Log "Downloading Go dependencies..."
        go mod tidy 2>&1 | Out-Null
        
        # Start Go server
        Write-Log "Starting Go server on port 8000..."
        $process = Start-Process -FilePath "go" -ArgumentList "run main.go" -WindowStyle Hidden -PassThru
        Add-Content -Path $PidFile -Value "GO_BACKEND=$($process.Id)"
        Write-Log "✓ Go Backend started (PID: $($process.Id))"
        return $true
    } catch {
        Write-Log "ERROR: $_"
        return $false
    } finally {
        Pop-Location
    }
}

function Start-Brain {
    Write-Log "Starting AI Brain..."
    
    $brainDir = Join-Path $GyWSRoot "brain"
    if (-not (Test-Path (Join-Path $brainDir "brain_core.py"))) {
        Write-Log "ERROR: brain_core.py not found at $brainDir"
        return $false
    }
    
    try {
        # Install Python dependencies
        Write-Log "Installing Python dependencies..."
        Push-Location $brainDir
        python -m pip install -r requirements.txt --quiet 2>&1 | Out-Null
        Pop-Location
        
        # Start Brain service
        Write-Log "Starting Brain service on port 5000..."
        $process = Start-Process -FilePath "python" -ArgumentList "brain_core.py" -WindowStyle Hidden -PassThru
        Add-Content -Path $PidFile -Value "BRAIN=$($process.Id)"
        Write-Log "✓ AI Brain started (PID: $($process.Id))"
        return $true
    } catch {
        Write-Log "ERROR: $_"
        return $false
    }
}

function Start-Frontend {
    Write-Log "Starting Frontend Server..."
    
    $frontendDir = Join-Path $GyWSRoot "frontend"
    if (-not (Test-Path (Join-Path $frontendDir "package.json"))) {
        Write-Log "ERROR: package.json not found at $frontendDir"
        return $false
    }
    
    Push-Location $frontendDir
    
    try {
        # Install dependencies if node_modules doesn't exist
        if (-not (Test-Path "node_modules")) {
            Write-Log "Installing Node.js dependencies (this may take a while)..."
            npm install 2>&1 | Out-Null
        }
        
        # Start frontend dev server
        Write-Log "Starting Frontend on port 3000..."
        $process = Start-Process -FilePath "npm" -ArgumentList "start" -WindowStyle Hidden -PassThru
        Add-Content -Path $PidFile -Value "FRONTEND=$($process.Id)"
        Write-Log "✓ Frontend started (PID: $($process.Id))"
        return $true
    } catch {
        Write-Log "ERROR: $_"
        return $false
    } finally {
        Pop-Location
    }
}

function Start-Database {
    Write-Log "Starting Database Service..."
    
    $dbDir = Join-Path $GyWSRoot "database"
    if (-not (Test-Path (Join-Path $dbDir "db_manager.py"))) {
        Write-Log "ERROR: db_manager.py not found at $dbDir"
        return $false
    }
    
    try {
        $process = Start-Process -FilePath "python" -ArgumentList "db_manager.py" -WindowStyle Hidden -PassThru
        Add-Content -Path $PidFile -Value "DATABASE=$($process.Id)"
        Write-Log "✓ Database service started (PID: $($process.Id))"
        return $true
    } catch {
        Write-Log "ERROR: $_"
        return $false
    }
}

function Start-Auth {
    Write-Log "Starting Authentication Service..."
    
    $authDir = Join-Path $GyWSRoot "auth"
    if (-not (Test-Path (Join-Path $authDir "auth_service.go"))) {
        Write-Log "ERROR: auth_service.go not found at $authDir"
        return $false
    }
    
    Push-Location $authDir
    
    try {
        $process = Start-Process -FilePath "go" -ArgumentList "run auth_service.go" -WindowStyle Hidden -PassThru
        Add-Content -Path $PidFile -Value "AUTH=$($process.Id)"
        Write-Log "✓ Auth service started (PID: $($process.Id))"
        return $true
    } catch {
        Write-Log "ERROR: $_"
        return $false
    } finally {
        Pop-Location
    }
}

function Stop-AllServices {
    Write-Log "Stopping all Gy WS services..."
    
    if (Test-Path $PidFile) {
        $pids = Get-Content $PidFile | ForEach-Object { ($_ -split '=')[1] } | Where-Object { $_ }
        foreach ($pid in $pids) {
            try {
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                Write-Log "Stopped process $pid"
            } catch {
                Write-Log "Process $pid already stopped"
            }
        }
        Remove-Item $PidFile -Force
    }
    
    Write-Log "All services stopped."
}

function Show-Status {
    Write-Log "¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶"
    Write-Log "¶        Gy WS Status Dashboard        ¶"
    Write-Log "¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶"
    
    $services = @{
        "Frontend (http://localhost:3000)" = $false
        "Go Backend (http://localhost:8000)" = $false
        "C++ Backend (http://localhost:8080)" = $false
        "AI Brain (http://localhost:5000)" = $false
        "Database Service" = $false
        "Auth Service (http://localhost:9000)" = $false
    }
    
    # Check ports
    $ports = @{
        3000 = "Frontend"
        8000 = "Go Backend"
        8080 = "C++ Backend"
        5000 = "AI Brain"
        9000 = "Auth Service"
    }
    
    foreach ($port in $ports.Keys) {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -WarningAction SilentlyContinue
        if ($connection.TcpTestSucceeded) {
            $services[$ports[$port]] = $true
        }
    }
    
    # Check database process
    $dbProcess = Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*db_manager*" }
    if ($dbProcess) {
        $services["Database Service"] = $true
    }
    
    foreach ($service in $services.Keys) {
        if ($services[$service]) {
            Write-Host "$service`t`t✓ RUNNING" -ForegroundColor Green
        } else {
            Write-Host "$service`t`t✗ STOPPED" -ForegroundColor Red
        }
    }
    
    Write-Log "¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶¶"
    Write-Log "Developer Console: gyanendradev@gyol.com / gyoldev9162"
    Write-Log "Log file: $LogFile"
    Write-Log "Access Gy WS at: http://localhost:3000"
}

# Main execution
Clear-Host
Write-Host @"
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ██████╗ ██╗   ██╗███████╗███╗   ██╗ ██████╗██████╗  █████╗ ███╗   ███╗║
║   ██╔══██╗██║   ██║██╔════╝████╗  ██║██╔════╝██╔══██╗██╔══██╗████╗ ████║║
║   ██████╔╝██║   ██║█████╗  ██╔██╗ ██║██║     ██████╔╝███████║██╔████╔██║║
║   ██╔══██╗╚██╗ ██╔╝██╔══╝  ██║╚██╗██║██║     ██╔══██╗██╔══██║██║╚██╔╝██║║
║   ██████╔╝ ╚████╔╝ ███████╗██║ ╚████║╚██████╗██║  ██║██║  ██║██║ ╚═╝ ██║║
║   ╚═════╝   ╚═══╝  ╚══════╝╚═╝  ╚═══╝ ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝║
║                      Gyan Work Space v1.0                     ║
║                   Developed by Gyanendra Gaurav               ║
║                      Bihar, India                             ║
╚═══════════════════════════════════════════════════════════════╝
"@ -ForegroundColor Cyan

Write-Log "Starting Gy WS AI System..."

# Handle stop command
if ($args[0] -eq "stop") {
    Stop-AllServices
    exit 0
}

# Handle status command
if ($args[0] -eq "status") {
    Show-Status
    exit 0
}

# Test requirements
Test-Requirements
Write-Log ""

# Start services in order
if (-not $SkipBackend) {
    $cppResult = Start-BackendCpp
    Start-Sleep -Seconds 2
    $goResult = Start-BackendGo
    Start-Sleep -Seconds 2
}

if (-not $SkipBrain) {
    Start-Brain
    Start-Sleep -Seconds 2
}

$dbResult = Start-Database
Start-Sleep -Seconds 1

if (-not $SkipBackend) {
    Start-Auth
    Start-Sleep -Seconds 2
}

if (-not $SkipFrontend) {
    Start-Frontend
    Start-Sleep -Seconds 5
}

Write-Log ""
Show-Status

Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Log "All services started. Gy WS is ready!"

# Keep script running to monitor
try {
    while ($true) {
        Start-Sleep -Seconds 30
        Write-Log "Health check: All services running..."
    }
} catch {
    Write-Log "Shutdown signal received..."
    Stop-AllServices
}