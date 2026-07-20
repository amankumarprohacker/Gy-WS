import React, { useState, useEffect } from 'react';
import { 
  Box, Paper, Typography, Button, Container, 
  Grid, Card, CardContent, CardActions, Dialog,
  DialogContent, IconButton 
} from '@mui/material';
import { 
  AutoAwesome, 
  SportsEsports, 
  Build, 
  Security, 
  Speed,
  PlayArrow,
  Close
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [openVideo, setOpenVideo] = useState(false);

  const features = [
    {
      title: 'AI Brain',
      description: 'Powered by Ollama, capable of answering any question with 100,000+ word responses',
      icon: <AutoAwesome sx={{ fontSize: '3rem', color: '#667eea' }} />,
      color: '#667eea'
    },
    {
      title: '100+ Games',
      description: 'Enjoy hundreds of games from arcade classics to modern puzzles',
      icon: <SportsEsports sx={{ fontSize: '3rem', color: '#00ff88' }} />,
      color: '#00ff88'
    },
    {
      title: 'Powerful Tools',
      description: 'Generate images, videos, PDFs, code, and more with AI assistance',
      icon: <Build sx={{ fontSize: '3rem', color: '#764ba2' }} />,
      color: '#764ba2'
    },
    {
      title: 'Secure Platform',
      description: 'Hacking-proof system with advanced security layers',
      icon: <Security sx={{ fontSize: '3rem', color: '#ffaa00' }} />,
      color: '#ffaa00'
    },
    {
      title: 'Lightning Fast',
      description: 'C++ and Go backend for maximum performance',
      icon: <Speed sx={{ fontSize: '3rem', color: '#00ccff' }} />,
      color: '#00ccff'
    },
    {
      title: 'AI-Powered',
      description: 'Advanced AI with 100,000+ word responses and multi-modal capabilities',
      icon: <AutoAwesome sx={{ fontSize: '3rem', color: '#ff4444' }} />,
      color: '#ff4444'
    },
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated background particles */}
      <Box sx={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0, 
        opacity: 0.1,
        backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                         radial-gradient(circle at 80% 20%, white 1px, transparent 1px),
                         radial-gradient(circle at 40% 80%, white 1px, transparent 1px)`,
        backgroundSize: '100px 100px, 150px 150px, 200px 200px'
      }} />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section */}
        <Box sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          py: 8
        }}>
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, type: 'spring' }}
          >
            <img 
              src="/gyws-logo.png" 
              alt="Gy WS Logo" 
              style={{ 
                width: '200px', 
                height: '200px', 
                marginBottom: '2rem',
                borderRadius: '20px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
              }} 
            />
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Typography variant="h3" sx={{ 
              mb: 2,
              fontWeight: 600,
              color: '#fff'
            }}>
              Gyan Work Space
            </Typography>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <Typography variant="h6" sx={{ 
              mb: 4,
              color: 'rgba(255,255,255,0.9)',
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6
            }}>
              The World's Most Powerful AI Platform. Built with Cutting-Edge Technology.
            </Typography>
          </motion.div>

          {/* Watch Intro Video Button */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrow />}
              onClick={() => setOpenVideo(true)}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                background: 'rgba(255,255,255,0.95)',
                color: '#667eea',
                fontWeight: 700,
                borderRadius: 3,
                mb: 3,
                '&:hover': {
                  background: '#fff',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
                }
              }}
            >
              Watch Intro Video
            </Button>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/login')}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #4a5bc8, #5a3a7a)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                  },
                  borderRadius: 3
                }}
              >
                Get Started
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/register')}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  borderColor: 'rgba(255,255,255,0.5)',
                  color: '#fff',
                  fontWeight: 600,
                  borderRadius: 3,
                  '&:hover': {
                    borderColor: '#fff',
                    background: 'rgba(255,255,255,0.1)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                Create Account
              </Button>
            </Box>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
          >
            <Box sx={{ mt: 6, display: 'flex', justifyContent: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                Developer: Gyanendra Gaurav
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                |
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                Bihar, India
              </Typography>
            </Box>
          </motion.div>
        </Box>

        {/* Features Section */}
        <Box sx={{ py: 8 }}>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Typography variant="h3" sx={{ 
              textAlign: 'center', 
              mb: 2, 
              fontWeight: 700,
              color: '#fff'
            }}>
              Powerful Features
            </Typography>
            <Typography variant="body1" sx={{ 
              textAlign: 'center', 
              mb: 6, 
              color: 'rgba(255,255,255,0.8)',
              maxWidth: '600px',
              mx: 'auto'
            }}>
              Everything you need in one platform
            </Typography>
          </motion.div>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Card sx={{ 
                    height: '100%',
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 3,
                    '&:hover': {
                      background: 'rgba(255,255,255,0.15)',
                      border: `1px solid ${feature.color}44`,
                      boxShadow: `0 8px 32px ${feature.color}33`
                    },
                    transition: 'all 0.3s ease'
                  }}>
                    <CardContent sx={{ textAlign: 'center', py: 4 }}>
                      <Box sx={{ mb: 2 }}>
                        {feature.icon}
                      </Box>
                      <Typography variant="h6" sx={{ mb: 1, color: '#fff', fontWeight: 600 }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
                        {feature.description}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Footer */}
        <Box sx={{ 
          py: 4, 
          textAlign: 'center',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            © 2024 Gy WS - Gyan Work Space. Developed by Gyanendra Gaurav. All rights reserved.
          </Typography>
        </Box>
      </Container>

      {/* Intro Video Dialog */}
      <Dialog 
        open={openVideo} 
        onClose={() => setOpenVideo(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <IconButton
            onClick={() => setOpenVideo(false)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'white',
              background: 'rgba(0,0,0,0.5)',
              '&:hover': {
                background: 'rgba(0,0,0,0.7)'
              },
              zIndex: 1
            }}
          >
            <Close />
          </IconButton>
          <video
            src="/intro.mp4"
            controls
            autoPlay
            style={{
              width: '100%',
              height: 'auto',
              maxHeight: '80vh'
            }}
          >
            Your browser does not support the video tag.
          </video>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Home;