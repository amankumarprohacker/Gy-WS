import React, { useState } from 'react';
import { 
  Container, Paper, Typography, Box, Button, Card, 
  CardContent, CardActions, Dialog, DialogTitle, 
  DialogContent, DialogActions, TextField, Alert,
  List, ListItem, ListItemIcon, ListItemText, Grid
} from '@mui/material';
import { CheckCircle, Star, Payment, QrCode, Upload } from '@mui/icons-material-material';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Subscription = () => {
  const { user } = useAuth();
  const [openPayment, setOpenPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const plans = [
    {
      id: 'premium',
      name: 'Premium',
      price: '₹199/month',
      features: [
        'Access to all AI tools',
        '100,000 word AI responses',
        'Image generation (100/month)',
        'Video generation (10/month)',
        'PDF/PPT generation',
        'Priority support',
        'Ad-free experience'
      ],
      color: '#667eea'
    },
    {
      id: 'ultra',
      name: 'Ultra',
      price: '₹499/month',
      features: [
        'All Premium features',
        'Unlimited AI responses',
        'Unlimited image generation',
        'Unlimited video generation',
        'API access',
        'Custom AI models',
        'Dedicated support',
        'Early access to new features'
      ],
      color: '#764ba2',
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: '₹999/month',
      features: [
        'All Ultra features',
        'White-label options',
        'Custom integrations',
        'SLA guarantee',
        'Dedicated server',
        'Custom training',
        '24/7 phone support',
        'On-premise deployment'
      ],
      color: '#00ff88'
    }
  ];

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setOpenPayment(true);
  };

  const handlePaymentUpload = async () => {
    if (!paymentScreenshot) {
      setMessage('Please upload payment screenshot');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('gyws_token');
      const formData = new FormData();
      formData.append('screenshot', paymentScreenshot);
      formData.append('plan', selectedPlan.id);
      formData.append('amount', selectedPlan.price);

      const response = await axios.post('/api/v1/subscription/verify-payment', formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setMessage('Payment verified! Subscription activated.');
        setTimeout(() => setOpenPayment(false), 2000);
      } else {
        setMessage(response.data.message || 'Payment verification pending');
      }
    } catch (error) {
      setMessage('Error uploading payment. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4, mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, textAlign: 'center' }}>
            Upgrade Your Experience
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.7, mb: 4, textAlign: 'center' }}>
            Choose the perfect plan for your needs
          </Typography>
        </motion.div>

        {user?.subscription && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Current Plan: {user.subscription.plan} - Expires: {user.subscription.expires}
          </Alert>
        )}

        <Grid container spacing={3} sx={{ mt: 2 }}>
          {plans.map((plan, index) => (
            <Grid item xs={12} md={4} key={plan.id}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                <Card sx={{ 
                  height: '100%',
                  background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
                  border: plan.popular ? `2px solid ${plan.color}` : '1px solid rgba(102, 126, 234, 0.2)',
                  borderRadius: 3,
                  position: 'relative',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: `0 8px 32px ${plan.color}33`
                  },
                  transition: 'all 0.3s ease'
                }}>
                  {plan.popular && (
                    <Box sx={{
                      position: 'absolute',
                      top: -15,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: `linear-gradient(45deg, ${plan.color}, ${plan.color}88)`,
                      color: '#fff',
                      px: 3,
                      py: 0.5,
                      borderRadius: 3,
                      fontSize: '0.85rem',
                      fontWeight: 'bold'
                    }}>
                      MOST POPULAR
                    </Box>
                  )}

                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: plan.color }}>
                      {plan.name}
                    </Typography>
                    <Typography variant="h2" sx={{ fontWeight: 'bold', mb: 3, color: '#fff' }}>
                      {plan.price}
                    </Typography>

                    <List sx={{ textAlign: 'left', mb: 3 }}>
                      {plan.features.map((feature, idx) => (
                        <ListItem key={idx} sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 35 }}>
                            <CheckCircle sx={{ color: plan.color, fontSize: '1.2rem' }} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={feature}
                            primaryTypographyProps={{ sx: { fontSize: '0.9rem' } }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>

                  <CardActions sx={{ p: 3, pt: 0 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="large"
                      onClick={() => handleSelectPlan(plan)}
                      sx={{
                        background: `linear-gradient(45deg, ${plan.color}, ${plan.color}88)`,
                        '&:hover': {
                          background: `linear-gradient(45deg, ${plan.color}cc, ${plan.color}66)`,
                        },
                        borderRadius: 2,
                        py: 1.5
                      }}
                    >
                      Subscribe Now
                    </Button>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Payment Dialog */}
        <Dialog open={openPayment} onClose={() => setOpenPayment(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ textAlign: 'center' }}>
            Complete Payment
          </DialogTitle>
          <DialogContent>
            {selectedPlan && (
              <Box sx={{ mt: 2 }}>
                <Alert severity="info" sx={{ mb: 2 }}>
                  Selected: {selectedPlan.name} - {selectedPlan.price}
                </Alert>

                <Paper sx={{ p: 3, mb: 2, textAlign: 'center', background: 'rgba(102, 126, 234, 0.1)' }}>
                  <Payment sx={{ fontSize: '3rem', color: '#667eea', mb: 1 }} />
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Pay via UPI
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'monospace', mb: 1 }}>
                    9162415380-3@ybl
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mb: 2 }}>
                    Or scan QR code
                  </Typography>
                  
                  <Box sx={{ 
                    display: 'inline-block', 
                    p: 2, 
                    background: '#fff', 
                    borderRadius: 2 
                  }}>
                    <QrCode sx={{ fontSize: '150px', color: '#000' }} />
                  </Box>
                </Paper>

                <TextField
                  fullWidth
                  type="file"
                  accept="image/*"
                  label="Upload Payment Screenshot"
                  InputLabelProps={{ shrink: true }}
                  sx={{ mb: 2 }}
                  onChange={(e) => setPaymentScreenshot(e.target.files[0])}
                />

                {message && (
                  <Alert severity={message.includes('verified') || message.includes('activated') ? 'success' : 'warning'}>
                    {message}
                  </Alert>
                )}
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setOpenPayment(false)}>Cancel</Button>
            <Button 
              onClick={handlePaymentUpload}
              variant="contained"
              disabled={uploading}
              startIcon={<Upload />}
            >
              {uploading ? 'Uploading...' : 'Upload & Verify'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default Subscription;