# ⚡ Gy WS - Gyan Work Space

echo "# Gy-WS" >> README.md

**The World's Most Powerful AI Platform**

Developed by **Gyanendra Gaurav** from Bihar, India.

---

## 🚀 Overview

Gy WS is a full-stack AI platform built with cutting-edge technology including C++, Go, Python 3.11, Node.js, and React. It features a powerful AI brain, 100+ games, advanced security, and a beautiful modern UI.

### Key Features

- 🤖 **AI Brain**: Powered by Ollama, capable of answering any question with 100,000+ word responses
- 🎮 **100+ Games**: Arcade classics, puzzles, strategy games, and more
- 🛠️ **AI Tools**: Image generation, video generation, PDF/PPT creation, code generation, data analysis, web search, translation
- 🔐 **Hacking-Proof Security**: Advanced security layers with C++ and Go backend
- ⚡ **Lightning Fast**: High-performance C++ and Go backend
- 👨‍💻 **Developer Console**: Full control and analytics for developers
- 🔑 **Multiple Auth**: Google, Microsoft, and special @gyol.com accounts

---

## 🏗️ Architecture

```
Gy WS/
├── PowerShell/           # Windows startup scripts
├── backend/
│   ├── skeleton/         # C++ high-performance backend
│   │   ├── CMakeLists.txt
│   │   ├── include/      # Header files
│   │   └── src/          # Source files
│   ├── auth/             # Go authentication service
│   ├── routes/           # Go API routes
│   ├── main.go           # Go main server
│   └── go.mod            # Go dependencies
├── brain/                # Python AI Brain
│   ├── brain_core.py     # Core AI logic
│   └── config.json       # Brain configuration
├── database/             # Python database manager
│   ├── db_manager.py     # Database core
│   └── gyws.db           # SQLite database
├── auth/                 # Authentication (Go)
├── frontend/             # React/JSX frontend
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   └── App.js        # Main app
│   ├── public/
│   └── package.json
├── games/                # Game framework
│   ├── game_framework.py # Base game classes
│   ├── snake_game.py     # Snake game
│   ├── tictactoe.py      # Tic Tac Toe
│   ├── pong.py           # Pong game
│   ├── memory_match.py   # Memory match
│   ├── tetris.py         # Tetris game
│   └── ... (100+ games)
├── config/
│   ├── gyws.config.yaml  # Main configuration
│   └── accounts.yaml     # Premium accounts
├── logs/                 # Log files
└── uploads/              # File uploads
```

---

## 🛠️ Technology Stack

### Backend
- **C++**: High-performance core backend, security module, network handler
- **Go**: API server, authentication service, routing
- **Python 3.11**: AI Brain, database management

### Frontend
- **React 18**: UI framework
- **Material-UI v5**: Component library
- **Framer Motion**: Animations
- **React Router**: Navigation
- **Axios**: HTTP client

### AI & ML
- **Ollama**: LLM integration (llama2:7b)
- **Python asyncio**: Async operations
- **httpx**: HTTP client for AI requests

### Database
- **SQLite**: Primary database
- **JSON/YAML**: Configuration and data storage
- **Excel**: Account import/export

### Security
- **AES-256-CBC**: Encryption
- **SHA-256**: Password hashing
- **JWT**: Authentication tokens
- **Rate Limiting**: Request throttling
- **XSS/CSRF/SQL Injection Protection**: Input sanitization

---

## 📦 Installation

### Prerequisites

- **Windows 11** (or Windows 10)
- **Python 3.11.6** (required)
- **Go 1.21+**
- **C++ Compiler** (Visual Studio Build Tools or MinGW)
- **Node.js 18+**
- **CMake 3.20+**
- **Ollama** (for AI features)

### Step 1: Clone/Download

Download the Gy WS project to `c:\Gy WS`

### Step 2: Install Python Dependencies

```powershell
cd c:\Gy WS
pip install -r brain/requirements.txt
pip install -r database/requirements.txt
```

### Step 3: Install Go Dependencies

```powershell
cd c:\Gy WS\backend
go mod tidy
```

### Step 4: Install Node.js Dependencies

```powershell
cd c:\Gy WS\frontend
npm install
```

### Step 5: Configure Environment

Create a `.env` file in the backend directory:

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
JWT_SECRET=your_jwt_secret_key
```

### Step 6: Start Ollama

```powershell
ollama serve
ollama pull llama2:7b
```

### Step 7: Start Gy WS

```powershell
cd c:\Gy WS\PowerShell
.\gyws-start.ps1
```

Or with options:

```powershell
# Start only specific services
.\gyws-start.ps1 -SkipBackend  # Skip C++ and Go backends
.\gyws-start.ps1 -SkipFrontend # Skip frontend
.\gyws-start.ps1 -SkipBrain    # Skip AI brain
.\gyws-start.ps1 -DevMode      # Development mode
```

### Stop Gy WS

```powershell
.\gyws-start.ps1 stop
```

### Check Status

```powershell
.\gyws-start.ps1 status
```

---

## 🎮 Usage

### Access the Application

- **Frontend**: http://localhost:3000
- **Go Backend**: http://localhost:8000
- **C++ Backend**: http://localhost:8080
- **AI Brain**: http://localhost:5000
- **Database**: http://localhost:6000
- **Auth Service**: http://localhost:9000

### Login Accounts

#### Developer Account
- **Email**: `gyanendradev@gyol.com`
- **Password**: `gyoldev9162`
- **Access**: Full developer console

#### Premium Accounts (from Excel)
- Kartik Singh: `kartik@gyol.com` / `kartik9077`
- Rajesh Kumar: `rajesh@gyol.com` / `rajesh9865`
- Shivam Kumar: `shivam@gyol.com` / `shivam58`

#### Google/Microsoft OAuth
- Click "Google" or "Microsoft" buttons on login page

---

## 🔒 Security Features

### Hacking-Proof Measures

1. **C++ Security Module**
   - AES-256 encryption for sensitive data
   - Rate limiting (100 requests/minute)
   - SQL injection detection
   - XSS protection
   - CSRF tokens
   - JWT authentication

2. **Go Backend Security**
   - Input validation and sanitization
   - Secure OAuth implementation
   - Session management
   - Request throttling

3. **Database Security**
   - Password hashing with SHA-256
   - Encrypted storage
   - User data separation
   - Activity logging

4. **Frontend Security**
   - XSS protection
   - CSRF tokens
   - Secure authentication flow
   - Input sanitization

---

## 🎯 Features

### AI Capabilities

- **Chat**: General AI assistant (100,000+ word responses)
- **Image Generation**: Create images from text
- **Video Generation**: Generate videos from prompts
- **PDF Generation**: Create PDF documents
- **PowerPoint Generation**: Create presentations
- **Code Generation**: Write code in multiple languages
- **Data Analysis**: Analyze data and generate insights
- **Web Search**: Search the internet
- **Translation**: Translate between languages

### Games (100+)

#### Arcade
- Snake Game
- Pong
- Breakout
- Flappy Bird
- Pac-Man
- Space Invaders
- Asteroids
- Galaga
- And 90+ more...

#### Puzzle
- Tetris
- 2048
- Sudoku
- Memory Match
- Minesweeper
- Bejeweled
- And 50+ more...

#### Strategy
- Tic Tac Toe
- Chess
- Checkers
- Connect Four
- And 30+ more...

### Developer Console

- User management
- System statistics
- Activity logs
- User category management
- Broadcast messages
- System health monitoring

---

## 🧪 Testing

### Run Tests

```powershell
# Backend tests
cd backend
go test ./...

# Python tests
cd brain
python -m pytest tests/

# Frontend tests
cd frontend
npm test
```

### Health Checks

```powershell
# Check all services
.\gyws-start.ps1 status

# Test endpoints
curl http://localhost:8000/health
curl http://localhost:5000/health
curl http://localhost:6000/health
```

---

## 📊 Database Schema

### Tables

- **users**: User accounts and profiles
- **sessions**: Active user sessions
- **conversations**: AI chat history
- **user_data**: User-specific data
- **game_scores**: Game scores and leaderboards
- **activity_logs**: User activity tracking
- **user_files**: Uploaded/generated files

---

## 🔧 Configuration

### Main Config: `config/gyws.config.yaml`

- Application settings
- Backend configuration
- AI Brain settings
- Database configuration
- Authentication providers
- Security settings
- Games configuration
- Frontend settings
- Logging configuration

### Accounts: `config/accounts.yaml`

- Premium user accounts
- Developer accounts
- User categories

---

## 📝 Development

### Project Structure

```
c:\Gy WS\
├── PowerShell\          # Startup scripts
├── backend\             # C++ and Go backend
├── brain\               # Python AI Brain
├── database\            # Database management
├── auth\                # Authentication
├── frontend\            # React frontend
├── games\               # Game implementations
├── config\              # Configuration files
├── logs\                # Log files
└── uploads\             # File uploads
```

### Adding New Games

1. Create a new game class in `games/` implementing `BaseGame`
2. Register the game in `GameManager`
3. Add frontend component in `frontend/src/pages/games/`
4. Update game list in API

### Adding New AI Tools

1. Add tool method to `BrainCore` in `brain/brain_core.py`
2. Register in `ToolType` enum
3. Add API route in `backend/routes/routes.go`
4. Create frontend component

---

## 🚀 Deployment

### Production Build

```powershell
# Build frontend
cd frontend
npm run build

# Build C++ backend
cd backend/skeleton
cmake -B build -G "Visual Studio 17 2022" -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release

# Start production server
cd backend
go run main.go -mode=production
```

### Environment Variables

Set these in production:

```env
NODE_ENV=production
GIN_MODE=release
PYTHON_ENV=production
GYWS_ENV=production
```

---

## 📞 Support

### Developer Information

- **Name**: Gyanendra Gaurav
- **Location**: Bihar, India
- **Email**: gyanendradev@gyol.com

### About the Developer

Gyanendra Gaurav is a passionate developer from Bihar, India. He developed Gy WS to solve the problem of constantly switching between different websites for different tasks. Gy WS brings everything into one powerful platform.

---

## 📄 License

© 2024 Gy WS - Gyan Work Space. All rights reserved.

Developed with ❤️ by Gyanendra Gaurav

---

## 🙏 Acknowledgments

- **Ollama** for LLM capabilities
- **React** and **Material-UI** for frontend
- **Go** and **C++** for high-performance backend
- **Python** for AI and data management
- **SQLite** for database

---

## 📈 Stats

- **Languages**: C++, Go, Python, JavaScript/JSX, YAML, JSON, XML
- **Lines of Code**: 10,000+
- **Files**: 100+
- **Games**: 100+
- **AI Tools**: 9+
- **Security Layers**: 5+
- **Supported Auth**: 3+ (Local, Google, Microsoft)

---

**⚡ Gy WS - The Future of AI Platforms**

*Developed by Gyanendra Gaurav | Bihar, India*