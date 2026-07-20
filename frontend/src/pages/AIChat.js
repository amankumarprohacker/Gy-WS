import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, Paper, TextField, IconButton, Typography, 
  Avatar, CircularProgress, Chip, Fade, Slide 
} from '@mui/material';
import { Send, SmartToy, Person, Clear, AutoAwesome } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const AIChat = () => {
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: 'Hello! I\'m Gy WS AI. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { id: Date.now(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('gyws_token');
      const response = await axios.post('/api/v1/brain/chat', {
        message: input,
        user_id: user?.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const aiMessage = { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: response.data.response || 'I received your message but had trouble generating a response.'
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        role: 'assistant', 
        content: 'Sorry, I\'m having trouble connecting right now. Please try again.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ id: 1, role: 'assistant', content: 'Chat cleared. How can I help you?' }]);
  };

  return (
    <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ 
        p: 2, 
        mb: 2, 
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 2
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesome sx={{ color: '#667eea', fontSize: '2rem' }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Gy WS AI Assistant
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Powered by Ollama • Ask anything
              </Typography>
            </Box>
          </Box>
          <Chip 
            label={loading ? 'Thinking...' : 'Online'}
            sx={{ 
              background: loading ? 'rgba(255,170,0,0.2)' : 'rgba(0,255,136,0.2)',
              color: loading ? '#ffaa00' : '#00ff88'
            }}
          />
        </Box>
      </Paper>

      {/* Chat Messages */}
      <Paper sx={{ 
        flex: 1, 
        mb: 2, 
        p: 2, 
        overflow: 'auto',
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column'
      }}>
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {messages.map((msg) => (
            <Fade in key={msg.id}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                mb: 2 
              }}>
                <Box sx={{ 
                  display: 'flex', 
                  gap: 1, 
                  maxWidth: '80%',
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                }}>
                  <Avatar sx={{ 
                    bgcolor: msg.role === 'user' ? '#764ba2' : '#667eea',
                    width: 36,
                    height: 36
                  }}>
                    {msg.role === 'user' ? <Person /> : <SmartToy />}
                  </Avatar>
                  <Paper sx={{ 
                    p: 2, 
                    background: msg.role === 'user' 
                      ? 'linear-gradient(135deg, #667eea, #764ba2)' 
                      : 'rgba(255,255,255,0.05)',
                    borderRadius: 3,
                    borderTopRightRadius: msg.role === 'user' ? 1 : 3,
                    borderTopLeftRadius: msg.role === 'assistant' ? 1 : 3
                  }}>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {msg.content}
                    </Typography>
                  </Paper>
                </Box>
              </Box>
            </Fade>
          ))}
          {loading && (
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Avatar sx={{ bgcolor: '#667eea', width: 36, height: 36 }}>
                <SmartToy />
              </Avatar>
              <Paper sx={{ p: 2, background: 'rgba(255,255,255,0.05)', borderRadius: 3, borderTopLeftRadius: 1 }}>
                <CircularProgress size={20} sx={{ color: '#667eea' }} />
              </Paper>
            </Box>
          )}
          <div ref={messagesEndRef} />
        </Box>
      </Paper>

      {/* Input Area */}
      <Paper sx={{ 
        p: 2, 
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 2
      }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton onClick={clearChat} sx={{ color: '#b0b0b0' }}>
            <Clear />
          </IconButton>
          <form onSubmit={sendMessage} style={{ flex: 1, display: 'flex', gap: 1 }}>
            <TextField
              fullWidth
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(e)}
              disabled={loading}
              multiline
              maxRows={4}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.05)',
                },
              }}
            />
            <IconButton 
              type="submit" 
              disabled={!input.trim() || loading}
              sx={{ 
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                '&:hover': { background: 'linear-gradient(45deg, #4a5bc8, #5a3a7a)' },
                '&.Mui-disabled': { background: 'rgba(255,255,255,0.1)' }
              }}
            >
              <Send />
            </IconButton>
          </form>
        </Box>
      </Paper>
    </Box>
  );
};

export default AIChat;