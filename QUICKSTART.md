ri# ⚡ Gy WS - Quick Start Guide

**Get Gy WS running in 5 minutes!**

---

## 🚀 Super Fast Setup

### Step 1: Install Dependencies

```powershell
# Python dependencies
cd c:\Gy WS
pip install -r brain/requirements.txt
pip install -r database/requirements.txt

# Go dependencies
cd c:\Gy WS\backend
go mod tidy

# Node.js dependencies
cd c:\Gy WS\frontend
npm install
```

### Step 2: Start Ollama

```powershell
# Start Ollama service
ollama serve

# Pull the AI model (in another terminal)
ollama pull llama2:7b
```

### Step 3: Launch Gy WS

```powershell
cd c:\Gy WS\PowerShell
.\gyws-start.ps1
```

### Step 4: Access Gy WS

Open your browser and go to: **http://localhost:3000**

---

## 🔑 Login Credentials

### Account Access
- Use your registered email and password
- Or login with Google/Microsoft accounts

---

## 📋 System Requirements

- ✅ Python 3.11.6
- ✅ Go 1.21+
- ✅ C++ Compiler (Visual Studio or MinGW)
- ✅ Node.js 18+
- ✅ CMake 3.20+
- ✅ Ollama

---

## 🎯 What You Get

- 🤖 AI Chat with 100,000+ word responses
- 🎮 100+ games (Snake, Tetris, Pong, etc.)
- 🛠️ 9+ AI tools (Image, Video, PDF, PPT generation)
- 🔐 Hacking-proof security
- ⚡ Lightning-fast performance
- 👨‍💻 Developer console

---

## 🆘 Troubleshooting

### Port Already in Use
```powershell
# Stop all services
.\gyws-start.ps1 stop

# Check what's using the port
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <process_id> /F
```

### Python Version Wrong
```powershell
# Check Python version
python --version

# Should show: Python 3.11.6
# If not, install Python 3.11.6 from python.org
```

### Go Modules Not Found
```powershell
cd c:\Gy WS\backend
go mod tidy
go mod download
```

### Frontend Won't Start
```powershell
cd c:\Gy WS\frontend
rm -r node_modules
npm install
npm start
```

### Ollama Not Responding
```powershell
# Restart Ollama
taskkill /F /IM ollama.exe
ollama serve
ollama pull llama2:7b
```

---

## 📞 Support

**Developer**: Gyanendra Gaurav  
**Email**: gyanendradev@gyol.com  
**Location**: Bihar, India

---

## 📚 Full Documentation

See [README.md](README.md) for complete documentation.

---

**⚡ Gy WS - The Future of AI Platforms**

*Developed by Gyanendra Gaurav | Bihar, India*