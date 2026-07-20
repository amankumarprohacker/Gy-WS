import React from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Tooltip } from '@mui/material';
import { 
  Dashboard as DashboardIcon,
  Chat as ChatIcon,
  Build as ToolsIcon,
  SportsEsports as GamesIcon,
  Settings as SettingsIcon,
  DeveloperBoard as DevIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const drawerWidth = 240;

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard', show: true },
    { text: 'AI Chat', icon: <ChatIcon />, path: '/chat', show: true },
    { text: 'Tools', icon: <ToolsIcon />, path: '/tools', show: true },
    { text: 'Games', icon: <GamesIcon />, path: '/games', show: true },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings', show: true },
    { text: 'Dev Console', icon: <DevIcon />, path: '/developer', show: user?.category === 'developer' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
          borderRight: '1px solid rgba(102, 126, 234, 0.2)',
          marginTop: '64px',
        },
      }}
    >
      <Box sx={{ overflow: 'auto', mt: 1 }}>
        <List>
          {menuItems.filter(item => item.show).map((item) => {
            const isSelected = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5, px: 1 }}>
                <Tooltip title={item.text} placement="right">
                  <ListItemButton
                    onClick={() => handleNavigation(item.path)}
                    sx={{
                      borderRadius: 2,
                      background: isSelected 
                        ? 'linear-gradient(45deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3))'
                        : 'transparent',
                      border: isSelected ? '1px solid rgba(102, 126, 234, 0.5)' : '1px solid transparent',
                      '&:hover': {
                        background: 'rgba(102, 126, 234, 0.1)',
                        border: '1px solid rgba(102, 126, 234, 0.3)',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ 
                      color: isSelected ? '#667eea' : '#b0b0b0',
                      minWidth: 40 
                    }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.text}
                      sx={{ 
                        '& .MuiListItemText-primary': {
                          fontSize: '0.95rem',
                          fontWeight: isSelected ? 600 : 400,
                        }
                      }}
                    />
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
};

export default Sidebar;