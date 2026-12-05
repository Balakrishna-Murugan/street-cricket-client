import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme, Box, Toolbar } from '@mui/material';
import HomePage from './pages/HomePage';
import TeamList from './pages/TeamList';
import PlayerList from './pages/PlayerList';
import MatchList from './pages/MatchList';
import MatchOverview from './pages/MatchOverview';
import LiveScoring from './pages/LiveScoring';
import MatchAccessGuard from './components/MatchAccessGuard';
import MatchSummary from './pages/MatchSummary';
import MatchCommentaryPage from './pages/MatchCommentaryPage';
import Login from './pages/Login';
import Header from './components/Header';
import AuthGuard from './components/AuthGuard';

const theme = createTheme({
  palette: {
    mode: 'light',
    background: { default: '#f3f6f4', paper: '#ffffff' },
    primary: {
      main: '#176b4d',
      dark: '#10543b',
      light: '#e7f3ed',
    },
    secondary: {
      main: '#e9a23b',
    },
    text: { primary: '#172b24', secondary: '#64736c' },
    divider: '#e3eae5',
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #e5ebe7',
          borderRadius: 18,
          boxShadow: '0 8px 28px rgba(24, 48, 37, 0.05)',
          transition: 'transform .18s ease, box-shadow .18s ease',
          '@media (hover: hover)': {
            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 12px 30px rgba(24, 48, 37, 0.09)' },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: '44px', // Minimum touch target size
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 700,
          '@media (max-width:600px)': {
            minHeight: '48px', // Larger touch targets on mobile
            fontSize: '1rem',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: '44px',
          minHeight: '44px',
          '@media (max-width:600px)': {
            minWidth: '48px',
            minHeight: '48px',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            padding: '8px 4px',
            fontSize: '0.75rem',
          },
        },
        head: {
          fontWeight: 800,
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          margin: 16,
          '@media (max-width:600px)': {
            width: 'calc(100% - 24px)',
            maxHeight: 'calc(100% - 24px)',
            margin: 12,
            borderRadius: 16,
            '& .MuiDialogTitle-root': { padding: '16px 20px' },
            '& .MuiDialogContent-root': { padding: '16px !important' },
            '& .MuiDialogActions-root': {
              padding: '8px 16px calc(16px + env(safe-area-inset-bottom)) !important',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: 8,
              '& > :not(style) ~ :not(style)': { margin: '0 !important' },
              '& .MuiButton-root': { width: '100%', minHeight: 48 },
            },
          },
          '&.MuiDialog-paperFullScreen': {
            width: '100%',
            maxHeight: 'none',
            margin: 0,
            borderRadius: 0,
          },
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          gap: 8,
          '& .MuiButton-root': {
            minHeight: 44,
            borderRadius: 10,
            fontWeight: 700,
            textTransform: 'none',
            fontSize: '0.95rem',
          },
        },
      },
    },
    MuiAccordion: { styleOverrides: { root: { border: '1px solid #e3eae5', boxShadow: '0 6px 20px rgba(24, 48, 37, 0.045)' } } },
    MuiChip: {
      styleOverrides: {
        root: {
          '@media (max-width:600px)': {
            minHeight: '28px',
            fontSize: '0.75rem',
          },
        },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined', size: 'medium' } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12 } } },
  },
  typography: {
    h3: {
      '@media (max-width:600px)': {
        fontSize: '1.8rem',
      },
    },
    h4: {
      '@media (max-width:600px)': {
        fontSize: '1.5rem',
      },
    },
    h5: {
      '@media (max-width:600px)': {
        fontSize: '1.25rem',
      },
    },
    h6: {
      '@media (max-width:600px)': {
        fontSize: '1.1rem',
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={
              <AuthGuard>
                <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
                  <Header />
                  <Toolbar /> {/* Spacer for fixed header */}
                  <Box sx={{ 
                    p: { xs: 0.5, sm: 2, md: 3 },
                    pb: { xs: 11, md: 3 },
                    flexGrow: 1,
                    width: '100%',
                    maxWidth: 1440,
                    mx: 'auto',
                    boxSizing: 'border-box'
                  }}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/teams" element={<TeamList />} />
                      <Route path="/players" element={<PlayerList />} />
                      <Route path="/matches" element={<MatchList />} />
                      <Route path="/matches/:matchId" element={<MatchOverview />} />
                      <Route path="/matches/:matchId/overview" element={<MatchOverview />} />
                      <Route path="/matches/:matchId/live" element={<MatchAccessGuard><LiveScoring /></MatchAccessGuard>} />
                      <Route path="/matches/:matchId/summary" element={<MatchSummary />} />
                      <Route path="/matches/:matchId/commentary" element={<MatchCommentaryPage />} />
                    </Routes>
                  </Box>
                </Box>
              </AuthGuard>
            }
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
