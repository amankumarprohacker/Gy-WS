import React, { useState, useEffect } from 'react';
import { 
  Container, Paper, Typography, Box, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Chip, IconButton, Dialog,
  DialogTitle, DialogContent, DialogActions, Button, TextField,
  Tabs, Tab, Grid, LinearProgress, Avatar, Tooltip 
} from '@mui/material';
import { 
  Delete as DeleteIcon, 
  Edit as EditIcon,
  Refresh as RefreshIcon,
  BarChart as StatsIcon,
  People as UsersIcon,
  Settings as SettingsIcon,
  Terminal as TerminalIcon
} from '@mui/icons-material-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const DeveloperConsole = () => {
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [logs, setLogs] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('gyws_token');
      
      // Load users
      const usersRes = await axios.get('/api/v1/dev/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data.users || []);
      
      // Load stats
      const statsRes = await axios.get('/api/v1/dev/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(statsRes.data);
      
      // Load logs (mocked)
      setLogs([
        { time: '2024-01-01 10:30:00', action: 'User Login', user: 'gyanendradev@gyol.com', ip: '192.168.1.1' },
        { time: '2024-01-01 10:25:00', action: 'New Registration', user: 'user@example.com', ip: '192.168.1.2' },
        { time: '2024-01-01 10:20:00', action: 'AI Chat', user: 'kartik@gyol.com', ip: '192.168.1.3' },
        { time: '2024-01-01 10:15:00', action: 'Image Generated', user: 'rajesh@gyol.com', ip: '192.168.1.4' },
      ]);
    } catch (error) {
      console.error('Failed to load dev data:', error);
      // Mock data for demo
      setUsers([
        { id: '1', name: 'Gyanendra Gaurav', email: 'gyanendradev@gyol.com', category: 'developer', last_login: '2024-01-01T10:30:00' },
        { id: '2', name: 'Kartik Singh', email: 'kartik@gyol.com', category: 'ultra', last_login: '2024-01-01T09:15:00' },
        { id: '3', name: 'Rajesh Kumar', email: 'rajesh@gyol.com', category: 'ultra', last_login: '2024-01-01T08:45:00' },
        { id: '4', name: 'Shivam Kumar', email: 'shivam@gyol.com', category: 'ultra', last_login: '2024-01-01T08:30:00' },
      ]);
      setStats({
        total_users: 4,
        active_sessions: 3,
        total_requests: 15234,
        uptime: '5d 12h 30m'
      });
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

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };

  const handleSaveUser = () => {
    // Update user logic
    setEditDialogOpen(false);
    setSelectedUser(null);
    loadData();
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const renderStatsTab = () => (
    <Box sx={{ mt: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center', background: 'rgba(102, 126, 234, 0.1)', borderRadius: 3 }}>
            <UsersIcon sx={{ fontSize: '3rem', color: '#667eea', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stats.total_users || 0}</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Total Users</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center', background: 'rgba(0, 255, 136, 0.1)', borderRadius: 3 }}>
            <StatsIcon sx={{ fontSize: '3rem', color: '#00ff88', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stats.active_sessions || 0}</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Active Sessions</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center', background: 'rgba(255, 170, 0, 0.1)', borderRadius: 3 }}>
            <TerminalIcon sx={{ fontSize: '3rem', color: '#ffaa00', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stats.total_requests?.toLocaleString() || 0}</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Total Requests</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3, textAlign: 'center', background: 'rgba(118, 75, 162, 0.1)', borderRadius: 3 }}>
            <SettingsIcon sx={{ fontSize: '3rem', color: '#764ba2', mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stats.uptime || '0s'}</Typography>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>Uptime</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ mt: 4, p: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>System Health</Typography>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>CPU Usage</Typography>
          <LinearProgress variant="determinate" value={45} sx={{ height: 10, borderRadius: 5 }} />
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>Memory Usage</Typography>
          <LinearProgress variant="determinate" value={62} sx={{ height: 10, borderRadius: 5, '& .MuiLinearProgress-bar': { background: '#764ba2' } }} />
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>Disk Usage</Typography>
          <LinearProgress variant="determinate" value={78} sx={{ height: 10, borderRadius: 5, '& .MuiLinearProgress-bar': { background: '#00ff88' } }} />
        </Box>
      </Paper>
    </Box>
  );

  const renderUsersTab = () => (
    <Box sx={{ mt: 3 }}>
      <TableContainer sx={{ background: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Last Login</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} sx={{ '&:hover': { background: 'rgba(255,255,255,0.02)' } }}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: getCategoryColor(user.category) }}>
                      {user.name?.charAt(0)?.toUpperCase()}
                    </Avatar>
                    <Typography sx={{ fontWeight: 500 }}>{user.name}</Typography>
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip 
                    label={user.category} 
                    size="small"
                    sx={{ 
                      background: `${getCategoryColor(user.category)}22`,
                      color: getCategoryColor(user.category),
                      fontWeight: 600
                    }}
                  />
                </TableCell>
                <TableCell>{new Date(user.last_login).toLocaleString()}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => handleEditUser(user)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={() => handleDeleteUser(user.id)} sx={{ color: '#ff4444' }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderLogsTab = () => (
    <Box sx={{ mt: 3 }}>
      <TableContainer sx={{ background: 'rgba(255,255,255,0.05)', borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Timestamp</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>User</TableCell>
              <TableCell>IP Address</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {logs.map((log, index) => (
              <TableRow key={index}>
                <TableCell sx={{ fontFamily: 'monospace' }}>{log.time}</TableCell>
                <TableCell>{log.action}</TableCell>
                <TableCell>{log.user}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace' }}>{log.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading Developer Console...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                Developer Console
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.7 }}>
                Full control over the Gy WS platform
              </Typography>
            </Box>
            <Button startIcon={<RefreshIcon />} onClick={loadData}>
              Refresh
            </Button>
          </Box>
        </motion.div>

        <Paper sx={{ 
          background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
          border: '1px solid rgba(102, 126, 234, 0.2)',
          borderRadius: 3
        }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            sx={{
              borderBottom: '1px solid rgba(102, 126, 234, 0.2)',
              '& .MuiTab-root': {
                color: '#b0b0b0',
                '&.Mui-selected': { color: '#667eea' }
              },
              '& .MuiTabs-indicator': {
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                height: 3
              }
            }}
          >
            <Tab label="Dashboard" />
            <Tab label="Users" />
            <Tab label="Logs" />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {tabValue === 0 && renderStatsTab()}
            {tabValue === 1 && renderUsersTab()}
            {tabValue === 2 && renderLogsTab()}
          </Box>
        </Paper>
      </Box>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Name"
                defaultValue={selectedUser.name}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Email"
                defaultValue={selectedUser.email}
                sx={{ mb: 2 }}
              />
              <TextField
                select
                fullWidth
                label="Category"
                defaultValue={selectedUser.category}
              >
                <option value="user">User</option>
                <option value="premium">Premium</option>
                <option value="ultra">Ultra</option>
                <option value="developer">Developer</option>
              </TextField>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveUser} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DeveloperConsole;