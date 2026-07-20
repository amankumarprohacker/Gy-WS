# Gy WS - Publish to Internet

**Get Gy WS live with one command**

---

## ⚡ Quick Publish (Local Testing)

### Start Gy WS Locally

```powershell
# 1. Install dependencies (first time only)
cd c:\Gy WS
pip install -r brain/requirements.txt
pip install -r database/requirements.txt
cd backend; go mod tidy
cd frontend; npm install

# 2. Start Ollama (for AI features)
ollama serve
ollama pull llama2:7b

# 3. Start Gy WS
cd PowerShell
.\gyws-start.ps1

# 4. Open browser
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

---

## 🌐 Publish to GitHub (Public)

### Step 1: Create GitHub Repository

**Manual**: 
1. Go to https://github.com/new
2. Repository name: `Gy-WS`
3. Set to **Public**
4. Click "Create repository"

### Step 2: Push Code

```powershell
cd c:\Gy WS

# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Gy WS - World's Most Powerful AI Platform

- AI Brain with 100,000+ word responses
- 100+ games
- 9+ AI tools
- UPI payment integration
- Hacking-proof security
- Developer console

Developed by Gyanendra Gaurav | Bihar, India"

# Set your GitHub username
$user = "amankumar.pro.hacker"

# Add remote (REPLACE WITH YOUR ACTUAL REPO URL)
git remote add origin https://github.com/$user/Gy-WS.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Expected GitHub URL**: `https://github.com/amankumar.pro.hacker/Gy-WS`

---

## 🚀 Deploy Frontend (Vercel - Free)

### Option A: Using Vercel CLI

```powershell
# Install Vercel
npm install -g vercel

# Login
vercel login

# Deploy
cd c:\Gy WS\frontend
vercel --prod
```

**Expected URL**: `https://gy-ws.vercel.app` or `https://gy-ws-[your-name].vercel.app`

### Option B: Using Vercel Website

1. Go to https://vercel.com
2. Click "Import Project"
3. Import from GitHub: `amankumar.pro.hacker/Gy-WS`
4. Root directory: `frontend`
5. Click "Deploy"

---

## 🔧 Deploy Backend (Render - Free)

### Option A: Using Render

1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect GitHub repository: `amankumar.pro.hacker/Gy-WS`
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `go build -o main .`
   - **Start Command**: `./main`
5. Add Environment Variables:
   ```env
   JWT_SECRET=your_secret_here
   GIN_MODE=release
   PORT=8000
   ```
6. Click "Create Web Service"

**Expected URL**: `https://gyws-backend.onrender.com`

---

## 🔑 Update API URLs

After deploying backend, update frontend to use production API:

```powershell
# Update frontend/src/utils/api.js or environment variables
cd c:\Gy WS\frontend

# Create .env.production file
@"
REACT_APP_API_URL=https://your-backend-url.onrender.com
REACT_APP_WS_URL=wss://your-backend-url.onrender.com
"@ | Out-File .env.production

# Redeploy frontend
vercel --prod
```

---

## 📦 Complete Deployment Package

### What's Been Prepared:

1. ✅ **All source code** (50+ files)
2. ✅ **.gitignore** - Ready for GitHub
3. ✅ **DEPLOYMENT.md** - Detailed deployment guide
4. ✅ **deploy.ps1** - Automated deployment script
5. ✅ **README.md** - Professional documentation
6. ✅ **QUICKSTART.md** - User guide
7. ✅ **PLACEHOLDERS.md** - Media files guide
8. ✅ **Subscription system** - UPI payment ready
9. ✅ **Intro video support** - Dialog ready
10. ✅ **Security hardening** - Hacking-proof

### Files to Add:

1. **Logo**: Place `gyws-logo.png` in `frontend/public/`
2. **Video**: Place `intro.mp4` in `frontend/public/`

---

## 🎯 Final URLs (After Deployment)

### GitHub Repository
```
https://github.com/amankumar.pro.hacker/Gy-WS
```

### Live Website
```
Frontend: https://gy-ws.vercel.app
Backend: https://gyws-backend.onrender.com
```

### Admin Access
```
Developer: gyanendradev@gyol.com
UPI Payment: 9162415380-3@ybl
```

---

## ✅ Checklist

- [ ] Install Git
- [ ] Create GitHub repository
- [ ] Run deploy.ps1
- [ ] Deploy backend to Render
- [ ] Deploy frontend to Vercel
- [ ] Update API URLs
- [ ] Add logo and video
- [ ] Test all features
- [ ] Share with users!

---

## 🆘 Automated Deploy Script

### Run This One Command:

```powershell
cd c:\Gy WS
.\deploy.ps1 -DeployFrontend
```

This will:
1. Push code to GitHub
2. Build frontend
3. Deploy to Vercel
4. Show you the live URL

---

## 📞 Support

**Developer**: Gyanendra Gaurav  
**Email**: gyanendradev@gyol.com  
**GitHub**: https://github.com/amankumar.pro.hacker

---

**⚡ Gy WS - Ready to Go Live!**