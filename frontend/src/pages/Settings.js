import React, { useState } from 'react';
import { 
  Container, Paper, Typography, Box, TextField, 
  Button, Tabs, Tab, Switch, FormControlLabel, Divider,
  Avatar, IconButton, InputAdornment 
} from '@mui/material';
import { 
  Person as PersonIcon, 
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Palette as ThemeIcon,
  Language as LanguageIcon,
  Save as SaveIcon
} from '@mui/icons-material-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sound: false,
  });
  const [preferences, setPreferences] = useState({
    theme: 'dark',
    language: 'english',
    fontSize: 'medium',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleProfileChange = (field) => (e) => {
    setProfile(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage('');
    
    const result = await updateProfile(profile);
    
    if (result.success) {
      setMessage('Profile updated successfully!');
    } else {
      setMessage(result.error || 'Failed to update profile');
    }
    setSaving(false);
  };

  const renderProfileTab = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
        Profile Information
      </Typography>
      
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Avatar sx={{ width: 80, height: 80, mr: 3, bgcolor: '#667eea', fontSize: '2rem' }}>
          {user?.name?.charAt(0)?.toUpperCase()}
        </Avatar>
        <Box>
          <Button variant="outlined" sx={{ mb: 1 }}>
            Change Avatar
          </Button>
          <Typography variant="caption" sx={{ display: 'block', opacity: 0.6 }}>
            JPG, PNG or GIF. Max 2MB
          </Typography>
        </Box>
      </Box>

      <TextField
        fullWidth
        label="Full Name"
        value={profile.name}
        onChange={handleProfileChange('name')}
        sx={{ mb: 2 }}
      />
      
      <TextField
        fullWidth
        label="Email Address"
        value={profile.email}
        onChange={handleProfileChange('email')}
        sx={{ mb: 2 }}
      />

      <TextField
        fullWidth
        label="Category"
        value={user?.category?.toUpperCase()}
        disabled
        sx={{ mb: 3 }}
      />

      <Button
        variant="contained"
        startIcon={<SaveIcon />}
        onClick={handleSaveProfile}
        disabled={saving}
        sx={{
          background: 'linear-gradient(45deg, #667eea, #764ba2)',
          '&:hover': {
            background: 'linear-gradient(45deg, #4a5bc8, #5a3a7a)',
          },
          borderRadius: 2
        }}
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </Button>

      {message && (
        <Typography sx={{ mt: 2, color: message.includes('success') ? '#00ff88' : '#ff4444' }}>
          {message}
        </Typography>
      )}
    </Box>
  );

  const renderNotificationsTab = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
        Notification Preferences
      </Typography>
      
      <FormControlLabel
        control={
          <Switch 
            checked={notifications.email}
            onChange={(e) => setNotifications(prev => ({ ...prev, email: e.target.checked }))}
          />
        }
        label="Email Notifications"
        sx={{ mb: 2, display: 'block' }}
      />
      
      <FormControlLabel
        control={
          <Switch 
            checked={notifications.push}
            onChange={(e) => setNotifications(prev => ({ ...prev, push: e.target.checked }))}
          />
        }
        label="Push Notifications"
        sx={{ mb: 2, display: 'block' }}
      />
      
      <FormControlLabel
        control={
          <Switch 
            checked={notifications.sound}
            onChange={(e) => setNotifications(prev => ({ ...prev, sound: e.target.checked }))}
          />
        }
        label="Sound Notifications"
        sx={{ mb: 2, display: 'block' }}
      />
    </Box>
  );

  const renderPreferencesTab = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
        App Preferences
      </Typography>
      
      <TextField
        select
        fullWidth
        label="Theme"
        value={preferences.theme}
        onChange={(e) => setPreferences(prev => ({ ...prev, theme: e.target.value }))}
        sx={{ mb: 2 }}
      >
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="auto">Auto</option>
      </TextField>

      <TextField
        select
        fullWidth
        label="Language"
        value={preferences.language}
        onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value }))}
        sx={{ mb: 2 }}
      >
        <option value="english">English</option>
        <option value="hindi">Hindi</option>
        <option value="spanish">Spanish</option>
        <option value="french">French</option>
      </TextField>

      <TextField
        select
        fullWidth
        label="Font Size"
        value={preferences.fontSize}
        onChange={(e) => setPreferences(prev => ({ ...prev, fontSize: e.target.value }))}
        sx={{ mb: 2 }}
      >
        <option value="small">Small</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
      </TextField>
    </Box>
  );

  const renderSecurityTab = () => (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
        Security Settings
      </Typography>
      
      <Button variant="outlined" sx={{ mb: 2, mr: 1 }}>
        Change Password
      </Button>
      
      <Button variant="outlined" sx={{ mb: 2, mr: 1 }}>
        Enable 2FA
      </Button>
      
      <Button variant="outlined" sx={{ mb: 2, color: '#ff4444', borderColor: '#ff4444' }}>
        Delete Account
      </Button>

      <Box sx={{ mt: 4, p: 2, background: 'rgba(102, 126, 234, 0.1)', borderRadius: 2 }}>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          Last login: {new Date().toLocaleString()}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          Account created: {user?.created_at || 'N/A'}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 4, mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            Settings
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.7, mb: 3 }}>
            Manage your account settings and preferences
          </Typography>
        </motion.div>

        <Paper sx={{ 
          background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
          border: '1px solid rgba(102, 126, 234, 0.2)',
          borderRadius: 3
        }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            variant="scrollable"
            sx={{
              borderBottom: '1px solid rgba(102, 126, 234, 0.2)',
              '& .MuiTab-root': {
                color: '#b0b0b0',
                '&.Mui-selected': {
                  color: '#667eea',
                },
              },
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                height: 3,
              },
            }}
          >
            <Tab label="Profile" />
            <Tab label="Notifications" />
            <Tab label="Preferences" />
            <Tab label="Security" />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {tabValue === 0 && renderProfileTab()}
            {tabValue === 1 && renderNotificationsTab()}
            {tabValue === 2 && renderPreferencesTab()}
            {tabValue === 3 && renderSecurityTab()}
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Settings;