import React, { useState, useEffect } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, 
  CardActions, Button, Chip, Avatar, Tabs, Tab 
} from '@mui/material';
import { 
  SportsEsports as GamesIcon,
  EmojiEvents as TrophyIcon,
  Leaderboard as LeaderboardIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const GameHub = () => {
  const [games, setGames] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGames();
  }, []);

  const loadGames = async () => {
    try {
      const token = localStorage.getItem('gyws_token');
      const response = await axios.get('/api/v1/games/list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGames(response.data.games || []);
    } catch (error) {
      console.error('Failed to load games:', error);
      // Fallback games
      setGames([
        { id: 'snake', name: 'Snake Game', category: 'arcade', players: '1 Player', icon: '🐍' },
        { id: 'tetris', name: 'Tetris', category: 'puzzle', players: '1 Player', icon: '🧩' },
        { id: 'pong', name: 'Pong', category: 'arcade', players: '2 Players', icon: '🏓' },
        { id: 'tictactoe', name: 'Tic Tac Toe', category: 'strategy', players: '2 Players', icon: '⭕' },
        { id: 'memory', name: 'Memory Match', category: 'puzzle', players: '1 Player', icon: '🧠' },
        { id: 'breakout', name: 'Breakout', category: 'arcade', players: '1 Player', icon: '🧱' },
        { id: 'flappy', name: 'Flappy Bird', category: 'arcade', players: '1 Player', icon: '🐦' },
        { id: '2048', name: '2048', category: 'puzzle', players: '1 Player', icon: '🔢' },
        { id: 'pacman', name: 'Pac-Man', category: 'arcade', players: '1 Player', icon: '👻' },
        { id: 'sudoku', name: 'Sudoku', category: 'puzzle', players: '1 Player', icon: '🔟' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'all', label: 'All Games' },
    { value: 'arcade', label: 'Arcade' },
    { value: 'puzzle', label: 'Puzzle' },
    { value: 'strategy', label: 'Strategy' },
    { value: 'action', label: 'Action' },
    { value: 'sports', label: 'Sports' },
  ];

  const filteredGames = selectedCategory === 'all' 
    ? games 
    : games.filter(game => game.category === selectedCategory);

  const getCategoryColor = (category) => {
    switch (category) {
      case 'arcade': return '#ff4444';
      case 'puzzle': return '#667eea';
      case 'strategy': return '#00ff88';
      case 'action': return '#ffaa00';
      case 'sports': return '#00ccff';
      default: return '#764ba2';
    }
  };

  const GameCard = ({ game }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.03 }}
    >
      <Card sx={{ 
        height: '100%',
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 3,
        cursor: 'pointer',
        '&:hover': {
          border: '1px solid rgba(102, 126, 234, 0.5)',
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
        }
      }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ 
              bgcolor: `${getCategoryColor(game.category)}22`,
              color: getCategoryColor(game.category),
              width: 56,
              height: 56,
              fontSize: '2rem',
              mr: 2
            }}>
              {game.icon || '🎮'}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {game.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                <Chip 
                  label={game.category} 
                  size="small"
                  sx={{ 
                    height: 20,
                    fontSize: '0.7rem',
                    background: `${getCategoryColor(game.category)}22`,
                    color: getCategoryColor(game.category)
                  }}
                />
                <Chip 
                  label={game.players} 
                  size="small"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              </Box>
            </Box>
          </Box>
        </CardContent>
        <CardActions sx={{ p: 2, pt: 0 }}>
          <Button 
            size="small" 
            variant="contained"
            fullWidth
            startIcon={<GamesIcon />}
            sx={{
              background: `linear-gradient(45deg, ${getCategoryColor(game.category)}, ${getCategoryColor(game.category)}88)`,
              '&:hover': {
                background: `linear-gradient(45deg, ${getCategoryColor(game.category)}cc, ${getCategoryColor(game.category)}66)`,
              },
              borderRadius: 2
            }}
          >
            Play Now
          </Button>
          <Button 
            size="small" 
            variant="outlined"
            startIcon={<LeaderboardIcon />}
            sx={{
              borderColor: 'rgba(255,255,255,0.2)',
              color: '#fff',
              borderRadius: 2
            }}
          >
            Scores
          </Button>
        </CardActions>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading games...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper sx={{ 
          p: 3, 
          mb: 3, 
          background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
          border: '1px solid rgba(102, 126, 234, 0.2)',
          borderRadius: 3
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                🎮 Game Hub
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.7 }}>
                Play 100+ games and compete with friends
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip icon={<TrophyIcon />} label="Leaderboards" sx={{ bgcolor: 'rgba(255,170,0,0.2)', color: '#ffaa00' }} />
            </Box>
          </Box>
        </Paper>
      </motion.div>

      {/* Category Tabs */}
      <Paper sx={{ 
        mb: 3, 
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 3
      }}>
        <Tabs
          value={selectedCategory}
          onChange={(e, newValue) => setSelectedCategory(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              color: '#b0b0b0',
              '&.Mui-selected': {
                color: '#667eea',
              },
            },
            '& .MuiTabs-indicator': {
              background: 'linear-gradient(45deg, #667eea, #764ba2)',
              height: 3,
              borderRadius: 3
            },
          }}
        >
          {categories.map((category) => (
            <Tab 
              key={category.value} 
              label={category.label} 
              value={category.value}
            />
          ))}
        </Tabs>
      </Paper>

      {/* Games Grid */}
      <Grid container spacing={3}>
        {filteredGames.map((game) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
            <GameCard game={game} />
          </Grid>
        ))}
      </Grid>

      {filteredGames.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" sx={{ opacity: 0.5 }}>
            No games found in this category
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default GameHub;