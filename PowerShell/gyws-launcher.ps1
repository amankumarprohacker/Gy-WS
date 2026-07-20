# Gy WS - One-Click Launcher
# Starts all services and opens browser

param(
    [switch]$SkipBrowser = $false,
    [switch]$DevMode = $false
)

$ErrorActionPreference = "Continue"
$GyWSRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendUrl = "http://localhost:3000"

Write-Host ""
Write-Host "╔═══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "║          Gy WS - One-Click Launcher                          ║" -ForegroundColor Cyan
Write-Host "║          Developed by Gyanendra Gaurav                       ║" -ForegroundColor Cyan
Write-Host "║          Bihar, India                                         ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Function to check if a port is in use
function Test-Port {
    param($port)
    $connection = New-Object System.Net.Sockets.TcpClient
    try {
        $connection.Connect("localhost", $port)
        return $true
    } catch {
        return $false
    } finally {
        $connection.Close()
    }
}

# Function to start a process in a new window
function Start-Service {
    param(
        [string]$Name,
        [string]$Path,
        [string]$Arguments,
        [string]$WorkingDirectory
    )
    
    Write-Host "  → Starting $Name..." -ForegroundColor Yellow
    
    $processInfo = New-Object System.Diagnostics.ProcessStartInfo
    $processInfo.FileName = $Path
    $processInfo.Arguments = $Arguments
    $processInfo.WorkingDirectory = $WorkingDirectory
    $processInfo.WindowStyle = "Hidden"
    $processInfo.UseShellExecute = $true
    
    try {
        $process = [System.Diagnostics.Process]::Start($processInfo)
        Write-Host "  ✓ $Name started (PID: $($process.Id))" -ForegroundColor Green
        return $process
    } catch {
        Write-Host "  ✗ Failed to start $Name : $_" -ForegroundColor Red
        return $null
    }
}

# Store processes for cleanup
$processes = @()

# Check prerequisites
Write-Host "🔍 Checking prerequisites..." -ForegroundColor Cyan
Write-Host ""

# Check Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "  ✓ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Python not found. Please install Python 3.11.6" -ForegroundColor Red
    exit 1
}

# Check Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  ✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Check Go
try {
    $goVersion = go version 2>&1
    Write-Host "  ✓ Go found: $goVersion" -ForegroundColor Green
} catch {
    Write-Host "  ⚠ Go not found. Backend will not start." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Starting Gy WS Services..." -ForegroundColor Cyan
Write-Host ""

# Start Ollama (if not running)
if (-not (Test-Port 11434)) {
    Write-Host "  → Starting Ollama AI Service..." -ForegroundColor Yellow
    Start-Service -Name "Ollama" -Path "ollama" -Arguments "serve" -WorkingDirectory $GyWSRoot
    Start-Sleep -Seconds 3
    
    # Pull model if needed
    Write-Host "  → Checking AI model..." -ForegroundColor Yellow
    Start-Process -FilePath "ollama" -ArgumentList "pull llama2:7b" -WindowStyle Hidden -Wait
} else {
    Write-Host "  ✓ Ollama already running on port 11434" -ForegroundColor Green
}

# Start Python AI Brain
if (-not (Test-Port 5000)) {
    $brainProcess = Start-Service -Name "AI Brain" -Path "python" -Arguments "brain/brain_core.py" -WorkingDirectory $GyWSRoot
    if ($brainProcess) { $processes += $brainProcess }
    Start-Sleep -Seconds 2
} else {
    Write-Host "  ✓ AI Brain already running on port 5000" -ForegroundColor Green
}

# Start Go Backend
if (-not (Test-Port 8000)) {
    $backendProcess = Start-Service -Name "Go Backend" -Path "go" -Arguments "run main.go" -WorkingDirectory "$GyWSRoot\backend"
    if ($backendProcess) { $processes += $backendProcess }
    Start-Sleep -Seconds 2
} else {
    Write-Host "  ✓ Go Backend already running on port 8000" -ForegroundColor Green
}

# Start React Frontend
if (-not (Test-Port 3000)) {
    $frontendProcess = Start-Service -Name "React Frontend" -Path "npm" -Arguments "start" -WorkingDirectory "$GyWSRoot\frontend"
    if ($frontendProcess) { $processes += $frontendProcess }
    Start-Sleep -Seconds 5
} else {
    Write-Host "  ✓ React Frontend already running on port 3000" -ForegroundColor Green
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Wait for services to be ready
Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
$maxRetries = 30
$retryCount = 0

while ($retryCount -lt $maxRetries) {
    if ((Test-Port 3000) -and (Test-Port 8000) -and (Test-Port 5000)) {
        Write-Host "  ✓ All services are ready!" -ForegroundColor Green
        break
    }
    
    Start-Sleep -Seconds 1
    $retryCount++
    Write-Host "  → Waiting... ($retryCount/$maxRetries)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Open browser
if (-not $SkipBrowser -and (Test-Port 3000)) {
    Write-Host "🌐 Opening browser..." -ForegroundColor Cyan
    Start-Process $FrontendUrl
    Start-Sleep -Seconds 2
}

Write-Host ""
Write-Host "✅ Gy WS is now running!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend:    http://localhost:3000" -ForegroundColor White
Write-Host "  Go Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "  AI Brain:    http://localhost:5000" -ForegroundColor White
Write-Host "  Ollama:      http://localhost:11434" -ForegroundColor White
Write-Host ""
Write-Host "🔑 Developer Login:" -ForegroundColor Cyan
Write-Host "  Email: gyanendradev@gyol.com" -ForegroundColor White
Write-Host "  Password: gyoldev9162" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Keep script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
        
        # Check if processes are still running
        foreach ($process in $processes) {
            if ($process -and $process.HasExited) {
                Write-Host "  ⚠ Process $($process.ProcessName) has stopped" -ForegroundColor Yellow
            }
        }
    }
} catch {
    Write-Host ""
    Write-Host "🛑 Stopping all services..." -ForegroundColor Red
    
    # Cleanup
    foreach ($process in $processes) {
        if ($process -and -not $process.HasExited) {
            try {
                $process.Kill()
                $process.WaitForExit(5000)
            } catch {
                # Ignore cleanup errors
            }
        }
    }
    
    Write-Host "  ✓ All services stopped" -ForegroundColor Green
    Write-Host ""
}

Pause