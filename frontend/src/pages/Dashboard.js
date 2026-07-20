import React, { useState, useEffect } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, 
  CardActions, Button, LinearProgress, Chip, Avatar 
} from '@mui/material';
import { 
  Chat as ChatIcon, 
  Build as ToolsIcon, 
  SportsEsports as GamesIcon,
  TrendingUp as TrendingIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalChats: 0,
    toolsUsed: 0,
    gamesPlayed: 0,
    hoursSaved: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const token = localStorage.getItem('gyws_token');
      const response = await axios.get('/api/v1/users/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStats({
        totalChats: 42,
        toolsUsed: 128,
        gamesPlayed: 15,
        hoursSaved: 8.5
      });
      
      setRecentActivity([
        { action: 'AI Chat', time: '2 minutes ago', icon: <ChatIcon /> },
        { action: 'Generated Image', time: '1 hour ago', icon: <ToolsIcon /> },
        { action: 'Played Snake Game', time: '3 hours ago', icon: <GamesIcon /> },
        { action: 'Used Code Generator', time: 'Yesterday', icon: <ToolsIcon /> },
      ]);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'developer': return '#ff4444';
      case 'ultra': return '#ffaa00';
      case 'premium': return '#00ff88';
      default: return '#667eea';
    }
  };

  const StatCard = ({ title, value, icon, color, progress }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card sx={{ 
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        height: '100%'
      }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box>
              <Typography variant="body2" sx={{ opacity: 0.7, mb: 1 }}>
                {title}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color }}>
                {value}
              </Typography>
              {progress !== undefined && (
                <Box sx={{ mt: 2, width: '100%' }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={progress} 
                    sx={{ 
                      height: 8, 
                      borderRadius: 4,
                      background: 'rgba(255,255,255,0.1)',
                      '& .MuiLinearProgress-bar': {
                        background: `linear-gradient(45deg, ${color}, ${color}88)`,
                        borderRadius: 4
                      }
                    }}
                  />
                </Box>
              )}
            </Box>
            <Avatar sx={{ bgcolor: `${color}22`, color }}>
              {icon}
            </Avatar>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <LinearProgress sx={{ width: '50%' }} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Welcome Section */}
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
                Welcome back, {user?.name}! ⚡
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.7 }}>
                Ready to explore the future of AI? Let's get started.
              </Typography>
              <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                <Chip 
                  label={user?.category?.toUpperCase()} 
                  sx={{ 
                    background: `${getCategoryColor(user?.category)}22`,
                    color: getCategoryColor(user?.category),
                    fontWeight: 'bold'
                  }}
                />
                <Chip 
                  label={user?.email} 
                  variant="outlined" 
                  sx={{ borderColor: 'rgba(255,255,255,0.2)', opacity: 0.7 }}
                />
              </Box>
            </Box>
            <Box sx={{ 
              width: 100, 
              height: 100, 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '3rem'
            }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </Box>
          </Box>
        </Paper>
      </motion.div>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total AI Chats"
            value={stats.totalChats}
            icon={<ChatIcon />}
            color="#667eea"
            progress={75}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tools Used"
            value={stats.toolsUsed}
            icon={<ToolsIcon />}
            color="#764ba2"
            progress={60}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Games Played"
            value={stats.gamesPlayed}
            icon={<GamesIcon />}
            color="#00ff88"
            progress={30}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Hours Saved"
            value={stats.hoursSaved}
            icon={<TrendingIcon />}
            color="#ffaa00"
            progress={85}
          />
        </Grid>
      </Grid>

      {/* Quick Actions & Recent Activity */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ 
            p: 3, 
            background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
            border: '1px solid rgba(102, 126, 234, 0.2)',
            borderRadius: 3
          }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<ChatIcon />}
                  href="/chat"
                  sx={{
                    py: 1.5,
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #4a5bc8, #5a3a7a)',
                    },
                    borderRadius: 2
                  }}
                >
                  Start AI Chat
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<ToolsIcon />}
                  href="/tools"
                  sx={{
                    py: 1.5,
                    borderColor: 'rgba(102, 126, 234, 0.5)',
                    color: '#667eea',
                    '&:hover': {
                      borderColor: '#667eea',
                      background: 'rgba(102, 126, 234, 0.1)'
                    },
                    borderRadius: 2
                  }}
                >
                  Explore Tools
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<GamesIcon />}
                  href="/games"
                  sx={{
                    py: 1.5,
                    borderColor: 'rgba(118, 75, 162, 0.5)',
                    color: '#764ba2',
                    '&:hover': {
                      borderColor: '#764ba2',
                      background: 'rgba(118, 75, 162, 0.1)'
                    },
                    borderRadius: 2
                  }}
                >
                  Play Games
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<TrendingIcon />}
                  href="/tools"
                  sx={{
                    py: 1.5,
                    borderColor: 'rgba(0, 255, 136, 0.5)',
                    color: '#00ff88',
                    '&:hover': {
                      borderColor: '#00ff88',
                      background: 'rgba(0, 255, 136, 0.1)'
                    },
                    borderRadius: 2
                  }}
                >
                  View Analytics
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ 
            p: 3, 
            background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
            border: '1px solid rgba(102, 126, 234, 0.2)',
            borderRadius: 3,
            height: '100%'
          }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Recent Activity
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {recentActivity.map((activity, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 1.5,
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.05)'
                  }}
                >
                  <Avatar sx={{ 
                    bgcolor: 'rgba(102, 126, 234, 0.2)',
                    color: '#667eea',
                    width: 40,
                    height: 40
                  }}>
                    {activity.icon}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {activity.action}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.6 }}>
                      {activity.time}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;