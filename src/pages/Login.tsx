import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Container,
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { authService, LoginRequest, RegisterRequest, GuestLoginRequest, setAccessToken } from '../services/api.service';
import internalLogo from '../assets/internal_logo_bala_saro.svg';
import { useToast } from '../components/ToastProvider';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  // Error-to-toast mirroring removed; server/client errors use toast directly where appropriate.
  
  // Guest login state
  const [guestName, setGuestName] = useState('');
  const [showGuestDialog, setShowGuestDialog] = useState(false);
  
  // Registration state for Google login
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showRegisterConfirmPassword, setShowRegisterConfirmPassword] = useState(false);

  // Validate email format
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError('Email is required');
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError(null);
    return true;
  };

  // Validate password confirmation in real-time
  const validatePasswordConfirmation = (confirmPassword: string) => {
    if (confirmPassword && registerData.password !== confirmPassword) {
      setPasswordError('Passwords do not match');
    } else {
      setPasswordError(null);
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const handleLogin = async () => {
    if (!username || !password) {
      toast.showError('Please enter both username and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
  // Attempting login (debug log removed)
      const loginData: LoginRequest = { username, password };
      const response = await authService.login(loginData);
      setAccessToken(response.data.accessToken);
  // Login response received (debug log removed)
      
      // Store user data in localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('userRole', response.data.user.userRole || 'player');
      localStorage.setItem('username', response.data.user.username || response.data.user.name);
      
      navigate('/');
    } catch (error: any) {
      console.error('Client: Login error:', error);
      console.error('Client: Error response:', error.response?.data);
      console.error('Client: Error status:', error.response?.status);
      toast.showError(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle guest login
  const handleGuestLogin = async () => {
    if (!guestName.trim()) {
      toast.showError('Please enter your name for guest login');
      return;
    }

    setLoading(true);
    setError(null);

    try {
  // Attempting guest login (debug log removed)
      const guestData: GuestLoginRequest = { name: guestName.trim() };
      const response = await authService.guestLogin(guestData);
      setAccessToken(response.data.accessToken);
  // Guest login response received (debug log removed)
      
      // Store user data in localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('userRole', response.data.user.userRole || 'viewer');
      localStorage.setItem('username', response.data.user.name);
      
      navigate('/');
    } catch (error: any) {
      console.error('Client: Guest login error:', error);
      console.error('Client: Guest error response:', error.response?.data);
      console.error('Client: Guest error status:', error.response?.status);
      toast.showError(error.response?.data?.message || 'Guest login failed. Please try again.');
    } finally {
      setLoading(false);
      setShowGuestDialog(false);
      setGuestName('');
    }
  };

  // Handle user registration
  const handleRegister = async () => {
    const name = registerData.name.trim();
    const email = registerData.email.trim().toLowerCase();
    const username = registerData.username.trim().toLowerCase();
    const { password, confirmPassword } = registerData;

    if (!name || !email || !username || !password || !confirmPassword) {
      setRegisterError('Please complete all required fields.');
      return;
    }
    if (!validateEmail(email)) return;
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(username)) {
      setUsernameError('Use 3–24 letters, numbers, periods, dashes, or underscores.');
      setRegisterError('Please check the highlighted fields.');
      return;
    }
    if (password.length < 8) {
      setRegisterError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      setRegisterError('Please check the highlighted fields.');
      return;
    }

    setLoading(true);
    setRegisterError(null);

    try {
      const emailCheckResponse = await authService.checkEmail(email);
      if (emailCheckResponse.data.exists) {
        const message = 'An account with this email already exists. Sign in or use another email.';
        setEmailError(message);
        setRegisterError(message);
        return;
      }

      const registerRequest: RegisterRequest = {
        name,
        email,
        username,
        password,
        age: 25,
        role: 'batsman',
        userRole: 'player'
      };
      const response = await authService.register(registerRequest);
      setAccessToken(response.data.accessToken);

      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('userRole', response.data.user.userRole || 'player');
      localStorage.setItem('username', response.data.user.username || response.data.user.name);

      setShowRegisterDialog(false);
      setRegisterData({ name: '', email: '', username: '', password: '', confirmPassword: '' });
      setEmailError(null);
      setUsernameError(null);
      setPasswordError(null);
      navigate('/');
    } catch (error: any) {
      const status = error.response?.status;
      const code = error.response?.data?.code;
      const message = String(error.response?.data?.message || '');

      if (status === 409 && (code === 'EMAIL_EXISTS' || /email/i.test(message))) {
        const emailMessage = 'An account with this email already exists. Sign in or use another email.';
        setEmailError(emailMessage);
        setRegisterError(emailMessage);
      } else if (status === 409 && (code === 'USERNAME_EXISTS' || /username/i.test(message))) {
        const usernameMessage = 'That username is already taken. Please choose another.';
        setUsernameError(usernameMessage);
        setRegisterError(usernameMessage);
      } else {
        setRegisterError(message || 'Registration failed. Please try again.');
      }
    } finally {
      // Keep entered values and the dialog open after validation or server errors.
      setLoading(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #103c2d 0%, #176b4d 100%)',
        py: 3,
      }}
    >
  <Container maxWidth="sm">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Logo/Brand Section */}
          <Box
            sx={{
              mb: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Box
              component="img"
              src={internalLogo}
              alt="Internal Logo"
              sx={{
                height: isMobile ? 80 : 100,
                width: isMobile ? 80 : 100,
                borderRadius: '50%',
                objectFit: 'cover',
                mb: 2,
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                border: '4px solid white',
              }}
            />
            <Typography
              variant={isMobile ? "h4" : "h3"}
              sx={{
                color: 'white',
                fontWeight: 'bold',
                textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
                textAlign: 'center',
              }}
            >
              Cricket
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                color: 'rgba(255,255,255,0.9)',
                mt: 0.5,
                textAlign: 'center',
              }}
            >
              Scorer Application
            </Typography>
          </Box>

          {/* Login Form */}
          <Paper
            elevation={10}
            sx={{
              p: isMobile ? 1 : 4,
              width: '100%',
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Typography
              variant="h5"
              gutterBottom
              textAlign="center"
              sx={{
                fontWeight: 600,
                color: theme.palette.primary.main,
                mb: 3,
              }}
            >
              Welcome Back
            </Typography>

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 2,
                  borderRadius: 2,
                }}
                onClose={() => setError(null)}
              >
                {error}
              </Alert>
            )}

            <TextField
              label="Username"
              fullWidth
              margin="normal"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              autoComplete="username"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                },
              }}
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              autoComplete="current-password"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                },
              }}
            />

            <Button
              variant="contained"
              fullWidth
              size="large"
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #103c2d 0%, #176b4d 100%)',
                boxShadow: '0 4px 12px rgba(2, 14, 67, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #176b4d 0%, #103c2d 100%)',
                  boxShadow: '0 6px 16px rgba(118, 75, 162, 0.6)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>

            {/* Divider */}
            <Box sx={{ display: 'flex', alignItems: 'center', my: 2 }}>
              <Divider sx={{ flex: 1 }} />
              <Typography variant="body2" sx={{ px: 2, color: 'text.secondary' }}>
                or
              </Typography>
              <Divider sx={{ flex: 1 }} />
            </Box>

            {/* Alternative Login Options */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                variant="outlined"
                fullWidth
                size="large"
                startIcon={<PersonAddIcon />}
                sx={{
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  fontWeight: 500,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  '&:hover': {
                    borderColor: theme.palette.primary.dark,
                    backgroundColor: theme.palette.primary.light + '10',
                  },
                }}
                onClick={() => setShowGuestDialog(true)}
                disabled={loading}
              >
                Continue as Guest
              </Button>
            </Box>

            {/* Registration Link */}
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Don't have an account?{' '}
                <Button
                  variant="text"
                  sx={{
                    textTransform: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                    p: 0,
                    minWidth: 'auto',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      textDecoration: 'underline',
                    },
                  }}
                  onClick={() => setShowRegisterDialog(true)}
                  disabled={loading}
                >
                  Sign up here
                </Button>
              </Typography>
            </Box>
          </Paper>

          {/* Footer */}
          <Typography
            variant="body2"
            sx={{
              mt: 3,
              color: 'rgba(255,255,255,0.8)',
              textAlign: 'center',
            }}
          >
            © {new Date().getFullYear()} Cricket Scorer. All rights reserved.
          </Typography>
        </Box>
      </Container>

      {/* Guest Login Dialog */}
      <Dialog 
        open={showGuestDialog} 
        onClose={() => setShowGuestDialog(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            background: 'white',
            color: 'black',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #103c2d 0%, #176b4d 100%)',
          color: 'white',
          fontWeight: 'bold',
          borderRadius: '16px 16px 0 0'
        }}>
          Continue as Guest
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            autoFocus
            margin="dense"
            label="Your Name"
            fullWidth
            variant="outlined"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleGuestLogin()}
            sx={{
              mt: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setShowGuestDialog(false)}
            variant="outlined"
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1.1rem',
              fontWeight: 600,
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: 'primary.dark',
                backgroundColor: 'action.hover',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleGuestLogin} 
            variant="contained" 
            disabled={loading || !guestName.trim()}
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1.1rem',
              fontWeight: 600,
              backgroundColor: 'primary.main',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(16, 60, 45, 0.22)',
              '&:hover': {
                backgroundColor: 'primary.dark',
                boxShadow: '0 6px 16px rgba(16, 60, 45, 0.28)',
              },
              '&.Mui-disabled': { backgroundColor: '#e2e8e4', color: '#526159', boxShadow: 'none' },
              transition: 'all 0.3s ease',
            }}
          >
            {loading ? 'Creating Guest Account...' : 'Continue'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Registration Dialog for Google Login */}
      <Dialog 
        open={showRegisterDialog}
        onClose={() => { if (!loading) setShowRegisterDialog(false); }}
        fullScreen={isMobile}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: '16px' },
            background: 'white',
            color: 'black',
          }
        }}
      >
        <DialogTitle sx={{ 
          background: 'linear-gradient(135deg, #103c2d 0%, #176b4d 100%)',
          color: 'white',
          fontWeight: 'bold',
          borderRadius: { xs: 0, sm: '16px 16px 0 0' }
        }}>
          Create your Street Cricket account
          <Typography component="p" variant="body2" sx={{ mt: 0.75, color: 'rgba(255,255,255,0.82)', fontWeight: 400 }}>
            Set up your sign-in details to manage your cricket activity.
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          {registerError && (
            <Alert severity="error" sx={{ mb: 2, backgroundColor: 'rgba(255, 255, 255, 0.9)', color: '#d32f2f' }}>
              {registerError}
            </Alert>
          )}

          <TextField
            margin="dense"
            label="Full Name"
            fullWidth
            required
            autoComplete="name"
            variant="outlined"
            value={registerData.name}
            onChange={(e) => {
              setRegisterData(prev => ({ ...prev, name: e.target.value }));
              setRegisterError(null);
            }}
            sx={{
              mb: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
          />
          
          <TextField
            margin="dense"
            label="Email address"
            type="email"
            fullWidth
            required
            autoComplete="email"
            variant="outlined"
            value={registerData.email}
            onChange={(e) => {
              setRegisterData(prev => ({ ...prev, email: e.target.value }));
              validateEmail(e.target.value);
              setRegisterError(null);
            }}
            error={!!emailError}
            helperText={emailError || 'Used for account access and recovery.'}
            sx={{
              mb: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
              '& .MuiFormHelperText-root': {
                color: emailError ? theme.palette.error.main : theme.palette.text.secondary,
                backgroundColor: 'transparent',
                margin: 0,
                padding: '4px 0',
                borderRadius: 0,
              }
            }}
          />
          
          <TextField
            margin="dense"
            label="Username"
            fullWidth
            required
            autoComplete="username"
            variant="outlined"
            value={registerData.username}
            onChange={(e) => {
              const value = e.target.value;
              setRegisterData(prev => ({ ...prev, username: value }));
              setRegisterError(null);
              setUsernameError(value && !/^[a-zA-Z0-9._-]{3,24}$/.test(value.trim())
                ? 'Use 3–24 letters, numbers, periods, dashes, or underscores.'
                : null);
            }}
            error={!!usernameError}
            helperText={usernameError || '3–24 characters; letters, numbers, . _ and - are allowed.'}
            sx={{
              mb: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
          />
          
          <TextField
            margin="dense"
            label="Password"
            type={showRegisterPassword ? 'text' : 'password'}
            fullWidth
            required
            autoComplete="new-password"
            variant="outlined"
            value={registerData.password}
            onChange={(e) => {
              const value = e.target.value;
              setRegisterData(prev => ({ ...prev, password: value }));
              setRegisterError(null);
              setPasswordError(registerData.confirmPassword && value !== registerData.confirmPassword
                ? 'Passwords do not match.'
                : null);
            }}
            helperText="Use at least 8 characters."
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowRegisterPassword(value => !value)}
                    edge="end"
                  >
                    {showRegisterPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
            sx={{
              mb: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
          />
          
          <TextField
            margin="dense"
            label="Confirm password"
            type={showRegisterConfirmPassword ? 'text' : 'password'}
            fullWidth
            required
            autoComplete="new-password"
            variant="outlined"
            value={registerData.confirmPassword}
            onChange={(e) => {
              setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }));
              validatePasswordConfirmation(e.target.value);
              setRegisterError(null);
            }}
            error={!!passwordError}
            helperText={passwordError}
            onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showRegisterConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    onClick={() => setShowRegisterConfirmPassword(value => !value)}
                    edge="end"
                  >
                    {showRegisterConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
              '& .MuiFormHelperText-root': {
                color: '#f44336',
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                margin: 0,
                padding: '4px 8px',
                borderRadius: '4px',
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setShowRegisterDialog(false)}
            variant="outlined"
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1.1rem',
              fontWeight: 600,
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              '&:hover': {
                borderColor: 'primary.dark',
                backgroundColor: 'action.hover',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleRegister} 
            variant="contained" 
            disabled={loading}
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1.1rem',
              fontWeight: 600,
              backgroundColor: 'primary.main',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(16, 60, 45, 0.22)',
              '&:hover': {
                backgroundColor: 'primary.dark',
                boxShadow: '0 6px 16px rgba(16, 60, 45, 0.28)',
              },
              '&.Mui-disabled': { backgroundColor: '#e2e8e4', color: '#526159', boxShadow: 'none' },
              transition: 'all 0.3s ease',
            }}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Login;