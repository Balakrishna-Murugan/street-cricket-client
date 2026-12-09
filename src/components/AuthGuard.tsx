import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { authService, setAccessToken } from '../services/api.service';
import { CircularProgress, Box } from '@mui/material';

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('isAuthenticated') === 'true');

  useEffect(() => {
    if (!isAuthenticated) {
      authService.refresh().then(({ data }) => {
        setAccessToken(data.accessToken);
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('userRole', data.user.userRole || 'player');
        localStorage.setItem('username', data.user.username || data.user.name);
        setIsAuthenticated(true);
      }).catch(() => setIsAuthenticated(false)).finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, [isAuthenticated]);

  if (checking) return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
};

export default AuthGuard;
