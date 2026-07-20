# Gy WS - Deployment Guide

**Deploy Gy WS to production and publish to GitHub**

---

## 🚀 Deployment Options

### Option 1: Free Hosting (Recommended for Testing)

#### Frontend - Vercel / Netlify
```powershell
# Build the frontend
cd c:\Gy WS\frontend
npm run build

# Deploy to Vercel
npm install -g vercel
vercel login
vercel --prod
```

#### Backend - Render / Railway / Fly.io
```powershell
# Deploy Go backend
cd c:\Gy WS\backend
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/amankumar.pro.hacker/GyWS-Backend.git
git push -u origin main
```

---

## 📦 GitHub Setup

### Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `Gy-WS`
3. Description: `Gy WS - Gyan Work Space | World's Most Powerful AI Platform`
4. Set to Public
5. Create repository

### Step 2: Push Code to GitHub

```powershell
# Initialize Git
cd c:\Gy WS
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Gy WS AI Platform"

# Add remote
git remote add origin https://github.com/amankumar.pro.hacker/Gy-WS.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: GitHub Repository Structure

```
Gy-WS/
├── backend/              # Go + C++ backend
├── brain/                # Python AI Brain
├── database/             # Database manager
├── frontend/             # React frontend
├── games/                # Game framework
├── config/               # Configuration files
├── PowerShell/           # Startup scripts
├── README.md
├── QUICKSTART.md
├── DEPLOYMENT.md
└── .gitignore
```

---

## 🌐 Production Deployment

### Backend Deployment (Render.com)

1. **Create Web Service**
   - Go to https://render.com
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `Gy-WS` repository
   - Choose `backend` folder as root
   - Build command: `go build -o main .`
   - Start command: `./main`

2. **Environment Variables**
   ```env
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   MICROSOFT_CLIENT_ID=your_client_id
   MICROSOFT_CLIENT_SECRET=your_client_secret
   JWT_SECRET=your_jwt_secret
   GIN_MODE=release
   ```

3. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete
   - Note your backend URL (e.g., `https://gyws-backend.onrender.com`)

### Frontend Deployment (Vercel)

1. **Deploy to Vercel**
   ```powershell
   cd c:\Gy WS\frontend
   npm install -g vercel
   vercel login
   vercel --prod
   ```

2. **Configure Environment Variables**
   ```env
   REACT_APP_API_URL=https://gyws-backend.onrender.com
   REACT_APP_WS_URL=wss://gyws-backend.onrender.com
   ```

3. **Update API URLs**
   - Update all API calls in frontend to use production URLs

### Database (SQLite with Backend)

- SQLite database file will be created automatically on the server
- For production, consider using:
  - **Supabase** (free PostgreSQL)
  - **Railway** (managed SQLite)
  - **Render** (managed PostgreSQL)

---

## 🔧 Environment Configuration

### Production Environment Variables

**Backend (.env)**
```env
# Application
NODE_ENV=production
PORT=8000
HOST=0.0.0.0

# Database
DATABASE_URL=./database/gyws.db

# Authentication
JWT_SECRET=your_very_secure_jwt_secret_key_here
JWT_EXPIRY=7d

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URL=https://your-domain.com/auth/google/callback

MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
MICROSOFT_REDIRECT_URL=https://your-domain.com/auth/microsoft/callback

# CORS
CORS_ORIGIN=https://your-domain.com

# Security
ENCRYPTION_KEY=your_encryption_key_here
RATE_LIMIT_MAX_REQUESTS=100
```

**Frontend (.env.production)**
```env
REACT_APP_API_URL=https://your-backend-url.com
REACT_APP_WS_URL=wss://your-backend-url.com
REACT_APP_APP_NAME=Gy WS
REACT_APP_VERSION=1.0.0
```

---

## 🔐 Security Checklist

### Before Deployment

- [ ] Change all default passwords
- [ ] Generate strong JWT secret
- [ ] Enable HTTPS (SSL certificate)
- [ ] Configure CORS properly (no wildcards in production)
- [ ] Enable rate limiting
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Configure logging
- [ ] Set up monitoring
- [ ] Use environment variables (not hardcoded secrets)
- [ ] Enable CSRF protection
- [ ] Sanitize all user inputs
- [ ] Use prepared statements for SQL
- [ ] Hash passwords with bcrypt/Argon2

---

## 📊 Domain Setup

### Purchase Domain (Optional)

1. **Buy Domain** from:
   - Namecheap (https://namecheap.com)
   - GoDaddy (https://godaddy.com)
   - Google Domains (https://domains.google.com)

2. **Configure DNS**
   - A Record: `@` → `your-server-ip`
   - CNAME: `www` → `your-domain.com`
   - A Record: `api` → `your-server-ip` (for backend)

3. **SSL Certificate**
   - Use Let's Encrypt (free)
   - Or cloud provider's built-in SSL

---

## 🚢 Quick Deploy Script

### deploy.ps1
```powershell
# Gy WS Deployment Script
param(
    [string]$Environment = "production"
)

Write-Host "🚀 Deploying Gy WS to $Environment..." -ForegroundColor Cyan

# Build Frontend
Write-Host "📦 Building frontend..." -ForegroundColor Yellow
cd c:\Gy WS\frontend
npm run build

# Build C++ Backend
Write-Host "🔨 Building C++ backend..." -ForegroundColor Yellow
cd c:\Gy WS\backend\skeleton
cmake -B build -G "Visual Studio 17 2022" -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release

# Deploy to hosting (example for Vercel)
Write-Host "🚀 Deploying to Vercel..." -ForegroundColor Green
vercel --prod --yes

Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host "🌐 Frontend: https://gy-ws.vercel.app" -ForegroundColor Cyan
Write-Host "🔧 Backend: https://gyws-backend.onrender.com" -ForegroundColor Cyan
```

---

## 🧪 Testing Deployment

### Health Checks
```powershell
# Test backend
curl https://your-backend-url.com/health

# Test frontend
curl https://your-frontend-url.com

# Test AI endpoint
curl https://your-backend-url.com/api/v1/brain/health

# Test authentication
curl https://your-backend-url.com/api/v1/auth/health
```

### Load Testing
```powershell
# Install Apache Bench
npm install -g autocannon

# Test API performance
autocannon https://your-backend-url.com/api/v1/health -c 100 -d 30
```

---

## 📈 Monitoring

### Application Monitoring

1. **Backend Monitoring**
   - Use Render/Railway built-in monitoring
   - Or deploy Prometheus + Grafana

2. **Frontend Monitoring**
   - Use Vercel Analytics
   - Or Google Analytics

3. **Error Tracking**
   - Sentry (https://sentry.io)
   - LogRocket (https://logrocket.com)

---

## 🔄 CI/CD with GitHub Actions

### .github/workflows/deploy.yml
```yaml
name: Deploy Gy WS

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd frontend && npm install
        cd ../backend && go mod tidy
    
    - name: Build frontend
      run: cd frontend && npm run build
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        working-directory: ./frontend
```

---

## 📞 Go Live Checklist

- [ ] Push code to GitHub
- [ ] Deploy backend to Render/Railway
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Configure environment variables
- [ ] Set up custom domain (optional)
- [ ] Enable SSL certificate
- [ ] Test all features
- [ ] Set up monitoring
- [ ] Create backup strategy
- [ ] Document deployment
- [ ] Share with users!

---

## 🌐 After Deployment

### Share Your Website

**Published URL**: `https://gy-ws.vercel.app` (or your custom domain)

**GitHub Repository**: `https://github.com/amankumar.pro.hacker/Gy-WS`

**Features Available**:
- ✅ AI Chat with 100,000+ word responses
- ✅ 100+ games (Snake, Tetris, Pong, etc.)
- ✅ 9+ AI tools (Image, Video, PDF generation)
- ✅ Subscription plans (₹199, ₹499, ₹999/month)
- ✅ UPI payment integration
- ✅ Developer console
- ✅ Hacking-proof security

---

## 🆘 Troubleshooting

### Frontend Not Loading
- Check Vercel deployment logs
- Verify API URL in environment variables
- Clear cache and redeploy

### Backend Errors
- Check Render/Railway logs
- Verify environment variables
- Test database connection

### Payment Issues
- Verify UPI ID: 9162415380-3@ybl
- Check payment webhook configuration
- Review payment logs in backend

---

**⚡ Gy WS is now live and accessible worldwide!**

*Developed by Gyanendra Gaurav | Bihar, India*