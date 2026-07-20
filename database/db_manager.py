"""
Gy WS Database Manager
Made with Python 3.11+, using JSON, YAML, and Excel for storage
Developer: Gyanendra Gaurav
"""

from __future__ import annotations
import json
import yaml
import os
import sys
import asyncio
import aiosqlite
import sqlite3
from pathlib import Path
from typing import Dict, Any, List, Optional
from datetime import datetime
from dataclasses import dataclass, asdict
from enum import Enum
import logging
import hashlib
import secrets

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/database.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger('GyWS.Database')

class UserCategory(Enum):
    DEVELOPER = "developer"
    ULTRA = "ultra"
    PREMIUM = "premium"
    USER = "user"

@dataclass
class UserData:
    user_id: str
    email: str
    name: str
    category: str
    data: Dict[str, Any]
    created_at: str
    updated_at: str
    files: List[str]

@dataclass
class GameScore:
    user_id: str
    game_id: str
    score: int
    level: int
    timestamp: str

class DatabaseManager:
    """Central database manager for Gy WS"""
    
    def __init__(self, db_path: str = "database/gyws.db"):
        self.db_path = db_path
        self.data_dir = Path("database/user_data")
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.connection_pool = None
        self.cache = {}
        self._initialize_db()
        logger.info("Database Manager initialized")
    
    def _initialize_db(self):
        """Initialize SQLite database with required tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                user_id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT DEFAULT 'user',
                password_hash TEXT,
                provider TEXT DEFAULT 'local',
                provider_id TEXT,
                created_at TEXT,
                last_login TEXT,
                is_active BOOLEAN DEFAULT 1
            )
        ''')
        
        # Sessions table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                token TEXT UNIQUE NOT NULL,
                expires_at TEXT,
                created_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (user_id)
            )
        ''')
        
        # Game scores table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS game_scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                game_id TEXT NOT NULL,
                score INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                timestamp TEXT,
                FOREIGN KEY (user_id) REFERENCES users (user_id)
            )
        ''')
        
        # User data table (for storing user-specific data)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_data (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                key TEXT NOT NULL,
                value TEXT,
                data_type TEXT DEFAULT 'json',
                created_at TEXT,
                updated_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (user_id),
                UNIQUE(user_id, key)
            )
        ''')
        
        # AI conversations table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS conversations (
                conversation_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                messages TEXT NOT NULL,
                created_at TEXT,
                updated_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (user_id)
            )
        ''')
        
        # Activity logs table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS activity_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                action TEXT NOT NULL,
                details TEXT,
                ip_address TEXT,
                timestamp TEXT
            )
        ''')
        
        # Files table (for tracking user-uploaded/generated files)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_files (
                file_id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                filename TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_type TEXT,
                file_size INTEGER,
                created_at TEXT,
                FOREIGN KEY (user_id) REFERENCES users (user_id)
            )
        ''')
        
        conn.commit()
        conn.close()
        logger.info("Database initialized with all tables")
    
    async def get_connection(self):
        """Get async database connection"""
        if not self.connection_pool:
            self.connection_pool = await aiosqlite.connect(self.db_path)
        return self.connection_pool
    
    def create_user(self, user_id: str, email: str, name: str, category: str = "user",
                    password: Optional[str] = None, provider: str = "local",
                    provider_id: Optional[str] = None) -> UserData:
        """Create a new user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        password_hash = None
        if password:
            password_hash = self._hash_password(password)
        
        created_at = datetime.now().isoformat()
        
        try:
            cursor.execute('''
                INSERT INTO users (user_id, email, name, category, password_hash,
                                   provider, provider_id, created_at, last_login)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (user_id, email.lower(), name, category, password_hash,
                   provider, provider_id, created_at, created_at))
            
            conn.commit()
            
            # Create separate user data storage
            self._create_user_storage(user_id, email)
            
            logger.info(f"User created: {email} ({category})")
            
            return UserData(
                user_id=user_id,
                email=email.lower(),
                name=name,
                category=category,
                data={},
                created_at=created_at,
                updated_at=created_at,
                files=[]
            )
        except sqlite3.IntegrityError as e:
            logger.error(f"Error creating user: {e}")
            raise
        finally:
            conn.close()
    
    def _create_user_storage(self, user_id: str, email: str):
        """Create separate storage directory for each user"""
        safe_email = email.replace("@", "_at_").replace(".", "_")
        user_dir = Path(f"database/user_data/{user_id}_{safe_email}")
        user_dir.mkdir(parents=True, exist_ok=True)
        
        # Create user-specific files
        (user_dir / "profile.yaml").write_text(yaml.dump({}))
        (user_dir / "preferences.yaml").write_text(yaml.dump({}))
        (user_dir / "history.json").write_text(json.dumps([]))
        (user_dir / "files.json").write_text(json.dumps({}))
        
        logger.info(f"User storage created: {user_dir}")
    
    def get_user(self, user_id: str) -> Optional[UserData]:
        """Get user by ID"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT user_id, email, name, category, created_at, last_login
            FROM users WHERE user_id = ? AND is_active = 1
        ''', (user_id,))
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return UserData(
                user_id=row[0],
                email=row[1],
                name=row[2],
                category=row[3],
                data={},
                created_at=row[4],
                updated_at=row[5],
                files=[]
            )
        return None
    
    def get_user_by_email(self, email: str) -> Optional[UserData]:
        """Get user by email"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT user_id, email, name, category, created_at, last_login
            FROM users WHERE email = ? AND is_active = 1
        ''', (email.lower(),))
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return UserData(
                user_id=row[0],
                email=row[1],
                name=row[2],
                category=row[3],
                data={},
                created_at=row[4],
                updated_at=row[5],
                files=[]
            )
        return None
    
    def validate_password(self, email: str, password: str) -> bool:
        """Validate user password"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT password_hash FROM users WHERE email = ?
        ''', (email.lower(),))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row or not row[0]:
            return False
        
        password_hash = self._hash_password(password)
        return password_hash == row[0]
    
    def update_last_login(self, user_id: str):
        """Update user last login time"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE users SET last_login = ? WHERE user_id = ?
        ''', (datetime.now().isoformat(), user_id))
        
        conn.commit()
        conn.close()
    
    def save_user_data(self, user_id: str, key: str, value: Any):
        """Save user-specific data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        value_json = json.dumps(value) if not isinstance(value, str) else value
        current_time = datetime.now().isoformat()
        
        cursor.execute('''
            INSERT OR REPLACE INTO user_data (user_id, key, value, updated_at)
            VALUES (?, ?, ?, ?)
        ''', (user_id, key, value_json, current_time))
        
        conn.commit()
        conn.close()
        
        # Also save to user's separate YAML storage
        self._save_user_yaml(user_id, key, value)
    
    def _save_user_yaml(self, user_id: str, key: str, value: Any):
        """Save data to user's YAML file"""
        user_data_dir = Path("database/user_data")
        for dir_path in user_data_dir.iterdir():
            if dir_path.is_dir() and dir_path.name.startswith(user_id):
                profile_path = dir_path / "profile.yaml"
                if profile_path.exists():
                    try:
                        profile = yaml.safe_load(profile_path.read_text()) or {}
                        profile[key] = value
                        profile_path.write_text(yaml.dump(profile))
                        break
                    except Exception as e:
                        logger.error(f"Error saving YAML: {e}")
    
    def get_user_data(self, user_id: str, key: str) -> Any:
        """Get user-specific data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT value FROM user_data WHERE user_id = ? AND key = ?
        ''', (user_id, key))
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            try:
                return json.loads(row[0])
            except json.JSONDecodeError:
                return row[0]
        return None
    
    def save_game_score(self, user_id: str, game_id: str, score: int, level: int = 1):
        """Save game score"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO game_scores (user_id, game_id, score, level, timestamp)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, game_id, score, level, datetime.now().isoformat()))
        
        conn.commit()
        conn.close()
        logger.info(f"Score saved: {user_id} - {game_id} = {score}")
    
    def get_leaderboard(self, game_id: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get game leaderboard"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT u.name, g.score, g.level, g.timestamp
            FROM game_scores g
            JOIN users u ON g.user_id = u.user_id
            WHERE g.game_id = ?
            ORDER BY g.score DESC
            LIMIT ?
        ''', (game_id, limit))
        
        rows = cursor.fetchall()
        conn.close()
        
        return [
            {
                "name": row[0],
                "score": row[1],
                "level": row[2],
                "timestamp": row[3]
            }
            for row in rows
        ]
    
    def log_activity(self, user_id: Optional[str], action: str, details: str = "", ip_address: str = ""):
        """Log user activity"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO activity_logs (user_id, action, details, ip_address, timestamp)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, action, details, ip_address, datetime.now().isoformat()))
        
        conn.commit()
        conn.close()
    
    def _hash_password(self, password: str) -> str:
        """Hash password with SHA-256"""
        salt = secrets.token_hex(16)
        pwd_hash = hashlib.sha256((password + salt).encode()).hexdigest()
        return f"{salt}:{pwd_hash}"
    
    def get_all_users(self) -> List[UserData]:
        """Get all users (for developer console)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT user_id, email, name, category, created_at, last_login
            FROM users WHERE is_active = 1
        ''')
        
        rows = cursor.fetchall()
        conn.close()
        
        users = []
        for row in rows:
            users.append(UserData(
                user_id=row[0],
                email=row[1],
                name=row[2],
                category=row[3],
                data={},
                created_at=row[4],
                updated_at=row[5],
                files=[]
            ))
        
        return users
    
    def get_stats(self) -> Dict[str, Any]:
        """Get database statistics"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        stats = {}
        
        # Count users
        cursor.execute('SELECT COUNT(*) FROM users WHERE is_active = 1')
        stats["total_users"] = cursor.fetchone()[0]
        
        # Count sessions
        cursor.execute('SELECT COUNT(*) FROM sessions WHERE expires_at > ?', (datetime.now().isoformat(),))
        stats["active_sessions"] = cursor.fetchone()[0]
        
        # Count games played
        cursor.execute('SELECT COUNT(DISTINCT game_id) FROM game_scores')
        stats["games_available"] = cursor.fetchone()[0]
        
        # Total scores
        cursor.execute('SELECT COUNT(*) FROM game_scores')
        stats["total_scores"] = cursor.fetchone()[0]
        
        conn.close()
        
        return stats

    def close(self):
        """Close database connections"""
        if self.connection_pool:
            asyncio.create_task(self.connection_pool.close())

async def main():
    """Main entry point for database service"""
    db = DatabaseManager()
    logger.info("Database Service Running...")
    logger.info(f"Database path: {db.db_path}")
    
    # Show stats
    stats = db.get_stats()
    logger.info(f"Stats: {stats}")
    
    # Keep running
    logger.info("Database service ready")
    
    # Simple HTTP API for testing
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    import uvicorn
    
    app = FastAPI(title="Gy WS Database Service")
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    @app.get("/health")
    async def health():
        return {"status": "ok", "service": "Gy WS Database", "version": "1.0.0"}
    
    @app.get("/stats")
    async def stats():
        return db.get_stats()
    
    @app.get("/users")
    async def get_users():
        users = db.get_all_users()
        return {"users": [asdict(u) for u in users]}
    
    @app.get("/leaderboard/{game_id}")
    async def leaderboard(game_id: str, limit: int = 10):
        return {"leaderboard": db.get_leaderboard(game_id, limit)}
    
    config = uvicorn.Config(app, host="0.0.0.0", port=6000, log_level="info")
    server = uvicorn.Server(config)
    
    logger.info("Starting Database API server on port 6000")
    await server.serve()

if __name__ == "__main__":
    asyncio.run(main())