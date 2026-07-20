import React, { useState, useEffect } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, 
  CardActions, Button, Chip, Avatar, Tabs, Tab 
} from '@mui/material';
import { 
  Image as ImageIcon, 
  VideoLibrary as VideoIcon, 
  PictureAsPdf as PdfIcon,
  Code as CodeIcon,
  Analytics as AnalyticsIcon,
  Translate as TranslateIcon,
  Search as SearchIcon,
  Brush as BrushIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import axios from 'axios';

const Tools = () => {
  const [tools, setTools] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTools();
  }, []);

  const loadTools = async () => {
    try {
      const token = localStorage.getItem('gyws_token');
      const response = await axios.get('/api/v1/tools/list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTools(response.data.tools || []);
    } catch (error) {
      console.error('Failed to load tools:', error);
      // Fallback tools
      setTools([
        { id: 'chat', name: 'AI Chat', description: 'General AI assistant', category: 'ai', icon: '💬' },
        { id: 'image_gen', name: 'Image Generator', description: 'Generate images from text', category: 'generation', icon: '🎨' },
        { id: 'video_gen', name: 'Video Generator', description: 'Generate videos from text', category: 'generation', icon: '🎬' },
        { id: 'pdf_gen', name: 'PDF Generator', description: 'Generate PDF documents', category: 'generation', icon: '📄' },
        { id: 'code_gen', name: 'Code Generator', description: 'Generate code in multiple languages', category: 'development', icon: '💻' },
        { id: 'data_analysis', name: 'Data Analysis', description: 'Analyze data and generate insights', category: 'analysis', icon: '📊' },
        { id: 'web_search', name: 'Web Search', description: 'Search the web for information', category: 'research', icon: '🔍' },
        { id: 'translation', name: 'Translation', description: 'Translate text between languages', category: 'language', icon: '🌐' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'all', label: 'All Tools' },
    { value: 'ai', label: 'AI & Chat' },
    { value: 'generation', label: 'Content Generation' },
    { value: 'development', label: 'Development' },
    { value: 'analysis', label: 'Analysis' },
    { value: 'research', label: 'Research' },
    { value: 'language', label: 'Language' },
  ];

  const filteredTools = selectedCategory === 'all' 
    ? tools 
    : tools.filter(tool => tool.category === selectedCategory);

  const getCategoryColor = (category) => {
    switch (category) {
      case 'ai': return '#667eea';
      case 'generation': return '#764ba2';
      case 'development': return '#00ff88';
      case 'analysis': return '#ffaa00';
      case 'research': return '#ff4444';
      case 'language': return '#00ccff';
      default: return '#667eea';
    }
  };

  const ToolCard = ({ tool }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card sx={{ 
        height: '100%',
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: 3,
        transition: 'all 0.3s ease',
        '&:hover': {
          border: '1px solid rgba(102, 126, 234, 0.5)',
          transform: 'translateY(-4px)',
          boxShadow: '0 8px 24px rgba(102, 126, 234, 0.2)'
        }
      }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ 
              bgcolor: `${getCategoryColor(tool.category)}22`,
              color: getCategoryColor(tool.category),
              width: 48,
              height: 48,
              fontSize: '1.5rem',
              mr: 2
            }}>
              {tool.icon || '🔧'}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                {tool.name}
              </Typography>
              <Chip 
                label={tool.category} 
                size="small"
                sx={{ 
                  height: 20,
                  fontSize: '0.7rem',
                  background: `${getCategoryColor(tool.category)}22`,
                  color: getCategoryColor(tool.category)
                }}
              />
            </Box>
          </Box>
          <Typography variant="body2" sx={{ opacity: 0.7, mb: 2 }}>
            {tool.description}
          </Typography>
        </CardContent>
        <CardActions sx={{ p: 2, pt: 0 }}>
          <Button 
            size="small" 
            variant="contained"
            fullWidth
            sx={{
              background: `linear-gradient(45deg, ${getCategoryColor(tool.category)}, ${getCategoryColor(tool.category)}88)`,
              '&:hover': {
                background: `linear-gradient(45deg, ${getCategoryColor(tool.category)}cc, ${getCategoryColor(tool.category)}66)`,
              },
              borderRadius: 2
            }}
          >
            Use Tool
          </Button>
        </CardActions>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Typography>Loading tools...</Typography>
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
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            🛠️ AI Tools
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.7 }}>
            Explore our powerful AI tools to boost your productivity
          </Typography>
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

      {/* Tools Grid */}
      <Grid container spacing={3}>
        {filteredTools.map((tool) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={tool.id}>
            <ToolCard tool={tool} />
          </Grid>
        ))}
      </Grid>

      {filteredTools.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" sx={{ opacity: 0.5 }}>
            No tools found in this category
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Tools;