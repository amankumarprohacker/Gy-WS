import React, { useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Avatar, Menu, MenuItem, Button } from '@mui/material';
import { Menu as MenuIcon, Notifications, Settings, Logout, DeveloperBoard } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout, isDeveloper } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    handleClose();
    navigate('/login');
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'developer': return '#ff4444';
      case 'ultra': return '#ffaa00';
      case 'premium': return '#00ff88';
      default: return '#667eea';
    }
  };

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', background: 'linear-gradient(45deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ⚡ Gy WS
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            Gyan Work Space
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isDeveloper && (
            <Button
              startIcon={<DeveloperBoard />}
              sx={{ color: '#ff4444', mr: 1 }}
              onClick={() => navigate('/developer')}
            >
              Dev Console
            </Button>
          )}
          
          <IconButton color="inherit">
            <Notifications />
          </IconButton>
          
          <IconButton color="inherit" onClick={() => navigate('/settings')}>
            <Settings />
          </IconButton>

          <IconButton onClick={handleMenu} sx={{ p: 0 }}>
            <Avatar 
              sx={{ 
                width: 32, 
                height: 32, 
                bgcolor: getCategoryColor(user?.category),
                fontSize: '0.9rem'
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem disabled sx={{ opacity: 1 }}>
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" sx={{ textTransform: 'capitalize', color: getCategoryColor(user?.category) }}>
                  {user?.category}
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={() => { handleClose(); navigate('/settings'); }}>
              <Settings sx={{ mr: 1, fontSize: '1.2rem' }} /> Settings
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1, fontSize: '1.2rem' }} /> Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;