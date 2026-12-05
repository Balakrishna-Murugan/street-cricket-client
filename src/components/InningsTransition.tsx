import React from 'react';
import { Box, Paper, Typography, Button, Stack } from '@mui/material';

interface Props {
  title: string;
  message?: string;
  matchId?: string | null;
  primaryLabel?: string;
  onPrimary?: () => void;
  onClose?: () => void;
  isMobile?: boolean;
  // Accept children for richer content (details panel)
  children?: React.ReactNode;
}

const InningsTransition: React.FC<Props> = ({ title, message, matchId, primaryLabel, onPrimary, onClose, isMobile, children }) => {
  return (
    <Box sx={{ maxWidth: 'lg', py: isMobile ? 1 : 3, px: isMobile ? 1 : 3, mx: 'auto' }}>
      <Box sx={{ p: isMobile ? 0 : 2 }}>
        <Paper elevation={0} sx={{ p: { xs: 2.5, sm: 4 }, border: '1px solid', borderColor: 'divider', borderRadius: 4, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ mb: 3, color: 'text.primary', fontWeight: 800 }}>{title}</Typography>

          {message && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ color: '#444' }}>{message}</Typography>
            </Box>
          )}

          {/* Render richer content if provided */}
          {children && (
            <Box sx={{ mb: 3, textAlign: 'left' }}>
              {children}
            </Box>
          )}

          <Stack direction={isMobile ? 'column' : 'row'} spacing={2} justifyContent="center">
            {onPrimary && (
              <Button variant="contained" onClick={onPrimary}>
                {primaryLabel || 'Continue'}
              </Button>
            )}
            {onClose && (
              <Button variant="outlined" onClick={onClose}>Close</Button>
            )}
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
};

export default InningsTransition;
