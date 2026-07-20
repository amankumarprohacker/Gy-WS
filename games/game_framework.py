"""
Gy WS Game Framework
Base framework for all 100+ games
Developer: Gyanendra Gaurav
"""

from __future__ import annotations
import json
import random
from typing import Dict, Any, List, Optional
from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime

@dataclass
class GameScore:
    user_id: str
    game_id: str
    score: int
    level: int
    timestamp: str
    details: Dict[str, Any]

class BaseGame(ABC):
    """Base class for all games"""
    
    def __init__(self, game_id: str, name: str, category: str):
        self.game_id = game_id
        self.name = name
        self.category = category
        self.description = ""
        self.players = "1 Player"
        self.difficulty = "Medium"
    
    @abstractmethod
    def initialize(self) -> Dict[str, Any]:
        """Initialize game state"""
        pass
    
    @abstractmethod
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        """Update game state based on action"""
        pass
    
    @abstractmethod
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        """Render game for frontend"""
        pass
    
    @abstractmethod
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        """Check if game is over"""
        pass
    
    def get_leaderboard(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get game leaderboard"""
        # To be implemented with database connection
        return []
    
    def save_score(self, user_id: str, score: int, level: int = 1, details: Dict[str, Any] = None):
        """Save score to database"""
        game_score = GameScore(
            user_id=user_id,
            game_id=self.game_id,
            score=score,
            level=level,
            timestamp=datetime.now().isoformat(),
            details=details or {}
        )
        # Database save logic will be added
        return game_score

class SnakeGame(BaseGame):
    """Snake Game - Classic arcade game"""
    
    def __init__(self):
        super().__init__("snake", "Snake Game", "arcade")
        self.description = "Classic snake game. Eat food and grow longer!"
        self.players = "1 Player"
        self.grid_size = 20
        self.cell_size = 20
    
    def initialize(self) -> Dict[str, Any]:
        return {
            "snake": [
                {"x": 10, "y": 10},
                {"x": 9, "y": 10},
                {"x": 8, "y": 10}
            ],
            "food": {"x": 15, "y": 15},
            "direction": "RIGHT",
            "score": 0,
            "game_over": False,
            "grid_size": self.grid_size
        }
    
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        if state.get("game_over"):
            return state
        
        direction = action.get("direction", state["direction"])
        state["direction"] = direction
        
        head = state["snake"][0].copy()
        
        if direction == "UP":
            head["y"] -= 1
        elif direction == "DOWN":
            head["y"] += 1
        elif direction == "LEFT":
            head["x"] -= 1
        elif direction == "RIGHT":
            head["x"] += 1
        
        # Check wall collision
        if head["x"] < 0 or head["x"] >= state["grid_size"] or \
           head["y"] < 0 or head["y"] >= state["grid_size"]:
            state["game_over"] = True
            return state
        
        # Check self collision
        if head in state["snake"]:
            state["game_over"] = True
            return state
        
        state["snake"].insert(0, head)
        
        # Check food collision
        if head == state["food"]:
            state["score"] += 10
            # Generate new food
            while True:
                new_food = {
                    "x": random.randint(0, state["grid_size"] - 1),
                    "y": random.randint(0, state["grid_size"] - 1)
                }
                if new_food not in state["snake"]:
                    state["food"] = new_food
                    break
        else:
            state["snake"].pop()
        
        return state
    
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "type": "grid",
            "grid_size": state["grid_size"],
            "cell_size": self.cell_size,
            "objects": [
                {"type": "snake", "positions": state["snake"], "color": "#00ff88"},
                {"type": "food", "position": state["food"], "color": "#ff4444"}
            ],
            "score": state["score"],
            "game_over": state["game_over"]
        }
    
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        return state.get("game_over", False)

class TicTacToeGame(BaseGame):
    """Tic Tac Toe - Classic strategy game"""
    
    def __init__(self):
        super().__init__("tictactoe", "Tic Tac Toe", "strategy")
        self.description = "Classic 2-player strategy game"
        self.players = "2 Players"
    
    def initialize(self) -> Dict[str, Any]:
        return {
            "board": [[None, None, None], [None, None, None], [None, None, None]],
            "current_player": "X",
            "winner": None,
            "game_over": False,
            "moves": 0
        }
    
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        if state.get("game_over"):
            return state
        
        row = action.get("row")
        col = action.get("col")
        
        if not (0 <= row <= 2 and 0 <= col <= 2):
            return state
        
        if state["board"][row][col] is not None:
            return state
        
        state["board"][row][col] = state["current_player"]
        state["moves"] += 1
        
        # Check winner
        winner = self._check_winner(state["board"])
        if winner:
            state["winner"] = winner
            state["game_over"] = True
        elif state["moves"] == 9:
            state["game_over"] = True
        else:
            state["current_player"] = "O" if state["current_player"] == "X" else "X"
        
        return state
    
    def _check_winner(self, board: List[List[Optional[str]]]) -> Optional[str]:
        # Check rows
        for row in board:
            if row[0] and row[0] == row[1] == row[2]:
                return row[0]
        
        # Check columns
        for col in range(3):
            if board[0][col] and board[0][col] == board[1][col] == board[2][col]:
                return board[0][col]
        
        # Check diagonals
        if board[0][0] and board[0][0] == board[1][1] == board[2][2]:
            return board[0][0]
        if board[0][2] and board[0][2] == board[1][1] == board[2][0]:
            return board[0][2]
        
        return None
    
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "type": "grid",
            "grid_size": 3,
            "board": state["board"],
            "current_player": state["current_player"],
            "winner": state["winner"],
            "game_over": state["game_over"]
        }
    
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        return state.get("game_over", False)

class PongGame(BaseGame):
    """Pong - Classic 2-player arcade game"""
    
    def __init__(self):
        super().__init__("pong", "Pong", "arcade")
        self.description = "Classic 2-player paddle game"
        self.players = "2 Players"
    
    def initialize(self) -> Dict[str, Any]:
        return {
            "paddle1": {"x": 10, "y": 150, "width": 10, "height": 60},
            "paddle2": {"x": 380, "y": 150, "width": 10, "height": 60},
            "ball": {"x": 200, "y": 200, "radius": 8, "vx": 4, "vy": 4},
            "score": {"player1": 0, "player2": 0},
            "game_over": False
        }
    
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        ball = state["ball"]
        paddle1 = state["paddle1"]
        paddle2 = state["paddle2"]
        
        # Update ball position
        ball["x"] += ball["vx"]
        ball["y"] += ball["vy"]
        
        # Ball collision with top/bottom
        if ball["y"] <= 0 or ball["y"] >= 400:
            ball["vy"] *= -1
        
        # Ball collision with paddles
        if (ball["x"] <= paddle1["x"] + paddle1["width"] and 
            paddle1["y"] <= ball["y"] <= paddle1["y"] + paddle1["height"]):
            ball["vx"] *= -1
        
        if (ball["x"] >= paddle2["x"] and 
            paddle2["y"] <= ball["y"] <= paddle2["y"] + paddle2["height"]):
            ball["vx"] *= -1
        
        # Score
        if ball["x"] <= 0:
            state["score"]["player2"] += 1
            ball["x"] = 200
            ball["y"] = 200
        elif ball["x"] >= 400:
            state["score"]["player1"] += 1
            ball["x"] = 200
            ball["y"] = 200
        
        # Update paddles based on action
        if "paddle1_y" in action:
            paddle1["y"] = max(0, min(340, action["paddle1_y"]))
        if "paddle2_y" in action:
            paddle2["y"] = max(0, min(340, action["paddle2_y"]))
        
        return state
    
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "type": "canvas",
            "width": 400,
            "height": 400,
            "objects": [
                {"type": "rect", "x": state["paddle1"]["x"], "y": state["paddle1"]["y"], 
                 "width": state["paddle1"]["width"], "height": state["paddle1"]["height"], "color": "#667eea"},
                {"type": "rect", "x": state["paddle2"]["x"], "y": state["paddle2"]["y"], 
                 "width": state["paddle2"]["width"], "height": state["paddle2"]["height"], "color": "#764ba2"},
                {"type": "circle", "x": state["ball"]["x"], "y": state["ball"]["y"], 
                 "radius": state["ball"]["radius"], "color": "#fff"}
            ],
            "score": state["score"],
            "game_over": state["game_over"]
        }
    
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        return state.get("game_over", False)

class MemoryMatchGame(BaseGame):
    """Memory Match - Card matching game"""
    
    def __init__(self):
        super().__init__("memory", "Memory Match", "puzzle")
        self.description = "Match pairs of cards to win"
        self.players = "1 Player"
    
    def initialize(self) -> Dict[str, Any]:
        cards = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎬', '🎤', '🎸']
        deck = cards * 2
        random.shuffle(deck)
        
        return {
            "cards": [{"value": card, "flipped": False, "matched": False} for card in deck],
            "flipped_cards": [],
            "moves": 0,
            "matches": 0,
            "game_over": False
        }
    
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        if state.get("game_over"):
            return state
        
        index = action.get("index")
        if index is None or not (0 <= index < len(state["cards"])):
            return state
        
        card = state["cards"][index]
        if card["flipped"] or card["matched"]:
            return state
        
        # Flip card
        card["flipped"] = True
        state["flipped_cards"].append(index)
        state["moves"] += 1
        
        # Check for match
        if len(state["flipped_cards"]) == 2:
            card1 = state["cards"][state["flipped_cards"][0]]
            card2 = state["cards"][state["flipped_cards"][1]]
            
            if card1["value"] == card2["value"]:
                card1["matched"] = True
                card2["matched"] = True
                state["matches"] += 1
                state["flipped_cards"] = []
                
                # Check win condition
                if state["matches"] == len(state["cards"]) // 2:
                    state["game_over"] = True
            else:
                # Flip back after delay (handled by frontend)
                pass
        
        return state
    
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "type": "grid",
            "grid_size": 4,
            "cards": state["cards"],
            "moves": state["moves"],
            "matches": state["matches"],
            "game_over": state["game_over"]
        }
    
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        return state.get("game_over", False)

class TetrisGame(BaseGame):
    """Tetris - Classic puzzle game"""
    
    def __init__(self):
        super().__init__("tetris", "Tetris", "puzzle")
        self.description = "Classic block-stacking puzzle game"
        self.players = "1 Player"
        self.grid_width = 10
        self.grid_height = 20
    
    def initialize(self) -> Dict[str, Any]:
        return {
            "grid": [[None for _ in range(self.grid_width)] for _ in range(self.grid_height)],
            "current_piece": self._generate_piece(),
            "score": 0,
            "level": 1,
            "lines_cleared": 0,
            "game_over": False
        }
    
    def _generate_piece(self) -> Dict[str, Any]:
        pieces = [
            [[1, 1, 1, 1]],  # I
            [[1, 1], [1, 1]],  # O
            [[0, 1, 0], [1, 1, 1]],  # T
            [[1, 0, 0], [1, 1, 1]],  # L
            [[0, 0, 1], [1, 1, 1]],  # J
            [[0, 1, 1], [1, 1, 0]],  # S
            [[1, 1, 0], [0, 1, 1]]   # Z
        ]
        piece = random.choice(pieces)
        return {
            "shape": piece,
            "x": 3,
            "y": 0,
            "color": f"#{random.randint(0x888888, 0xFFFFFF):06x}"
        }
    
    def update(self, state: Dict[str, Any], action: Dict[str, Any]) -> Dict[str, Any]:
        if state.get("game_over"):
            return state
        
        piece = state["current_piece"]
        
        # Handle rotation
        if action.get("rotate"):
            piece["shape"] = list(zip(*piece["shape"][::-1]))
        
        # Handle movement
        if action.get("move") == "left":
            piece["x"] = max(0, piece["x"] - 1)
        elif action.get("move") == "right":
            piece["x"] = min(self.grid_width - len(piece["shape"][0]), piece["x"] + 1)
        elif action.get("move") == "down":
            piece["y"] += 1
        
        # Check collision
        if self._check_collision(state["grid"], piece):
            # Lock piece
            self._lock_piece(state["grid"], piece)
            
            # Clear lines
            lines_cleared = self._clear_lines(state["grid"])
            state["lines_cleared"] += lines_cleared
            state["score"] += lines_cleared * 100
            
            # Spawn new piece
            state["current_piece"] = self._generate_piece()
            
            # Check game over
            if self._check_collision(state["grid"], state["current_piece"]):
                state["game_over"] = True
        
        return state
    
    def _check_collision(self, grid: List[List[Any]], piece: Dict[str, Any]) -> bool:
        for y, row in enumerate(piece["shape"]):
            for x, cell in enumerate(row):
                if cell:
                    new_x = piece["x"] + x
                    new_y = piece["y"] + y
                    if new_x < 0 or new_x >= self.grid_width or new_y >= self.grid_height:
                        return True
                    if new_y >= 0 and grid[new_y][new_x]:
                        return True
        return False
    
    def _lock_piece(self, grid: List[List[Any]], piece: Dict[str, Any]):
        for y, row in enumerate(piece["shape"]):
            for x, cell in enumerate(row):
                if cell:
                    grid_y = piece["y"] + y
                    grid_x = piece["x"] + x
                    if grid_y >= 0:
                        grid[grid_y][grid_x] = piece["color"]
    
    def _clear_lines(self, grid: List[List[Any]]) -> int:
        lines_cleared = 0
        for y in range(len(grid) - 1, -1, -1):
            if all(cell for cell in grid[y]):
                grid.pop(y)
                grid.insert(0, [None for _ in range(self.grid_width)])
                lines_cleared += 1
        return lines_cleared
    
    def render(self, state: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "type": "grid",
            "grid_size": self.grid_width,
            "grid_height": self.grid_height,
            "grid": state["grid"],
            "current_piece": state["current_piece"],
            "score": state["score"],
            "level": state["level"],
            "lines_cleared": state["lines_cleared"],
            "game_over": state["game_over"]
        }
    
    def is_game_over(self, state: Dict[str, Any]) -> bool:
        return state.get("game_over", False)

class GameManager:
    """Manager for all games"""
    
    def __init__(self):
        self.games: Dict[str, BaseGame] = {
            "snake": SnakeGame(),
            "tictactoe": TicTacToeGame(),
            "pong": PongGame(),
            "memory": MemoryMatchGame(),
            "tetris": TetrisGame(),
        }
    
    def get_game(self, game_id: str) -> Optional[BaseGame]:
        return self.games.get(game_id)
    
    def get_all_games(self) -> List[Dict[str, Any]]:
        return [
            {
                "id": game.game_id,
                "name": game.name,
                "category": game.category,
                "description": game.description,
                "players": game.players
            }
            for game in self.games.values()
        ]
    
    def initialize_game(self, game_id: str) -> Optional[Dict[str, Any]]:
        game = self.get_game(game_id)
        if game:
            return game.initialize()
        return None
    
    def update_game(self, game_id: str, state: Dict[str, Any], action: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        game = self.get_game(game_id)
        if game:
            return game.update(state, action)
        return None
    
    def render_game(self, game_id: str, state: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        game = self.get_game(game_id)
        if game:
            return game.render(state)
        return None

# Export main classes
__all__ = ['BaseGame', 'GameManager', 'SnakeGame', 'TicTacToeGame', 'PongGame', 'MemoryMatchGame', 'TetrisGame']