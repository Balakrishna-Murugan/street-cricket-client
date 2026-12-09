import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Paper,
  Card,
  CardContent,
  Chip,
  useTheme,
  useMediaQuery,
  Stack,
} from '@mui/material';
import { useToast } from '../components/ToastProvider';
import { useParams, useNavigate } from 'react-router-dom';
import { Match, Team } from '../types';
import { matchService, teamService } from '../services/api.service';
import SummarizeIcon from '@mui/icons-material/Summarize';
import CommentIcon from '@mui/icons-material/Comment';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PlayCircleIcon from '@mui/icons-material/PlayCircle';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SportsIcon from '@mui/icons-material/Sports';

const MatchOverview: React.FC = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [match, setMatch] = useState<Match | null>(null);
  const [teams, setTeams] = useState<{ [key: string]: Team }>({});
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailToSend, setEmailToSend] = useState<string>(() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      return parsed?.email || '';
    } catch (e) {
      return '';
    }
  });
  // emailStatus removed in favor of global toast

  // Get user role for admin buttons
  const userRole = localStorage.getItem('userRole') || 'viewer';
  const currentUserId = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!)._id : null;
  const currentUserEmail = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!).email : '';
  const isAdmin = userRole === 'admin';
  const isSuperAdmin = userRole === 'superadmin';

  useEffect(() => {
    const fetchData = async () => {
      try {
  setLoading(true);

  // Fetching data for matchId (debug log removed)
        
        if (!matchId) {
          toast.showError('No match ID provided');
          setLoading(false);
          return;
        }

        // Fetch match details
  const matchResponse = await matchService.getById(matchId);
  // Match data fetched (debug log removed)
        setMatch(matchResponse.data);

        // Fetch all teams
        const teamsResponse = await teamService.getAll();
        const teamsMap = teamsResponse.data.reduce((acc: any, team: Team) => {
          acc[team._id!] = team;
          return acc;
        }, {});
        setTeams(teamsMap);
      } catch (err) {
        console.error('Error fetching match data:', err);
        const msg = `Failed to load match data: ${err}`;
        toast.showError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Store in sessionStorage that user came from overview (for breadcrumb tracking)
    sessionStorage.setItem('lastMatchNavigation', 'overview');
  }, [matchId, toast]);

  const getTeamName = (team: string | { _id: string; name: string }): string => {
    if (typeof team === 'object' && team.name) {
      return team.name;
    }
    return teams[team as string]?.name || (team as string);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'upcoming': return 'info';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in-progress': return 'Live';
      case 'upcoming': return 'Upcoming';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMatchResult = () => {
    if (!match || match.status !== 'completed') return null;
    
    // You can enhance this based on your match data structure
    if (match.result) {
      return match.result;
    }
    
    return 'Match Completed';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          🏏 <span className="loading-spinner">⏳</span> Loading Match Details...
        </Typography>
      </Box>
    );
  }

  if (!match) {
    return (
      <Box>
        <Typography color="error">Match not found</Typography>
      </Box>
    );
  }

  // Calculate if user can manage this match (inside render where match data is available)
  const matchCreator = match.createdBy as any;
  const matchCreatorId = matchCreator && typeof matchCreator === 'object' ? matchCreator._id : matchCreator;
  const canManageMatch = isAdmin || isSuperAdmin || Boolean(
    currentUserId && matchCreatorId && String(matchCreatorId) === String(currentUserId)
  );

  const isEmailValid = !!emailToSend && /^\S+@\S+\.\S+$/.test(emailToSend);

  return (
  <Box maxWidth="lg" sx={{ py: isMobile ? 0.5 : 3, px: isMobile ? 0.5 : 3, mx: 'auto' }}>
      <Paper 
        elevation={0}
        sx={{ 
          p: isMobile ? 2 : 3,
          mb: 3,
          background: 'linear-gradient(135deg, #103c2d 0%, #176b4d 100%)',
          color: 'white',
          borderRadius: { xs: 3, sm: 4 },
          border: '1px solid rgba(23, 107, 77, 0.12)',
          boxShadow: { xs: '0 2px 12px rgba(16, 60, 45, 0.08)', sm: '0 8px 28px rgba(16, 60, 45, 0.10)' },
        }}
      >
        {/* Match Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography 
            variant={isMobile ? "h5" : "h4"} 
            component="h1" 
            gutterBottom 
            sx={{ fontWeight: 800, color: 'white', letterSpacing: '-.03em' }}
          >
            {getTeamName(match.team1)} vs {getTeamName(match.team2)}
          </Typography>
          
          <Stack 
            direction={isMobile ? "column" : "row"} 
            spacing={2} 
            justifyContent="center" 
            alignItems="center"
            sx={{ mb: 2 }}
          >
            <Chip 
              label={getStatusLabel(match.status)} 
              color={getStatusColor(match.status) as any}
              size="medium"
            />
            {match.result && (
              <Typography 
                variant="subtitle1" 
                sx={{ fontWeight: 700, color: '#d6f5df' }}
              >
                {getMatchResult()}
              </Typography>
            )}
          </Stack>
        </Box>

        {/* Match Details */}
        <Box sx={{ mb: 4 }}>
          <Stack direction={isMobile ? "column" : "row"} spacing={3}>
            <Card variant="outlined" sx={{ flex: 1, borderColor: 'rgba(23, 107, 77, 0.16)' }}>
              <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
                <CalendarTodayIcon color="primary" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" color="textSecondary">
                  Date & Time
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                  {formatDate(match.date)}
                </Typography>
              </CardContent>
            </Card>
            
            <Card variant="outlined" sx={{ flex: 1, borderColor: 'rgba(23, 107, 77, 0.16)' }}>
              <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
                <LocationOnIcon color="primary" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" color="textSecondary">
                  Venue
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                  {match.venue || 'Not specified'}
                </Typography>
              </CardContent>
            </Card>
            
            <Card variant="outlined" sx={{ flex: 1, borderColor: 'rgba(23, 107, 77, 0.16)' }}>
              <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
                <SportsIcon color="primary" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" color="textSecondary">
                  Format
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                  {match.overs} Overs
                </Typography>
              </CardContent>
            </Card>
          </Stack>
        </Box>

        {/* Navigation Buttons */}
        <Box sx={{ textAlign: 'center' }}>
          
          <Stack 
            direction={isMobile ? "column" : "row"} 
            spacing={2} 
            justifyContent="center"
            alignItems="center"
          >
            {/* Admin/Player Actions - For Admins, SuperAdmins, and match creators */}  
            {canManageMatch && (
              <Stack 
                direction={isMobile ? "column" : "row"} 
                spacing={2}
              >
                {match.status === 'upcoming' && (
                  <Button
                    variant="contained"
                    color="success"
                    size="large"
                    startIcon={<PlayArrowIcon />}
                    onClick={() => navigate(`/matches/${matchId}/live`)}
                    sx={{ 
                      minWidth: isMobile ? '100%' : '180px',
                      py: 2,
                      fontSize: '1rem',
                      background: 'linear-gradient(45deg, #4CAF50 30%, #8BC34A 90%)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #388E3C 30%, #689F38 90%)',
                      }
                    }}
                  >
                    ⏳ Start Match
                  </Button>
                )}
                
                {match.status === 'in-progress' && (
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    startIcon={<PlayCircleIcon />}
                    onClick={() => navigate(`/matches/${matchId}/live`)}
                    sx={{ 
                      minWidth: isMobile ? '100%' : '180px',
                      py: 2,
                      fontSize: '1rem',
                      background: 'linear-gradient(45deg, #FF9800 30%, #FFB74D 90%)',
                      '&:hover': {
                        background: 'linear-gradient(45deg, #F57C00 30%, #FFA726 90%)',
                      }
                    }}
                  >
                    ⏳ Continue Match
                  </Button>
                )}
              </Stack>
            )}

            {/* View Options - Always Available */}
            <Stack 
              direction={isMobile ? "column" : "row"} 
              spacing={2}
              sx={{ 
                borderLeft: !isMobile && (isAdmin || isSuperAdmin) ? '2px solid rgba(255,255,255,0.3)' : 'none',
                borderTop: isMobile && (isAdmin || isSuperAdmin) ? '2px solid rgba(255,255,255,0.3)' : 'none',
                pl: !isMobile && (isAdmin || isSuperAdmin) ? 3 : 0,
                pt: isMobile && (isAdmin || isSuperAdmin) ? 3 : 0,
                ml: !isMobile && (isAdmin || isSuperAdmin) ? 3 : 0,
                mt: isMobile && (isAdmin || isSuperAdmin) ? 3 : 0
              }}
            >
              <Button
                variant="outlined"
                size="large"
                startIcon={<CommentIcon />}
                onClick={() => navigate(`/matches/${matchId}/commentary`)}
                sx={{ 
                  minWidth: isMobile ? '100%' : '180px',
                  py: 2,
                  fontSize: '1rem',
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.5)',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }
                }}
              >
                Live Commentary
              </Button>
              
              <Button
                variant="outlined"
                size="large"
                startIcon={<SummarizeIcon />}
                onClick={() => navigate(`/matches/${matchId}/summary`)}
                sx={{ 
                  minWidth: isMobile ? '100%' : '180px',
                  py: 2,
                  fontSize: '1rem',
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.5)',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  }
                }}
              >
                View Summary
              </Button>
              {canManageMatch && (
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<SummarizeIcon />}
                  onClick={() => {
                    setEmailToSend(currentUserEmail || '');
                    setEmailDialogOpen(true);
                  }}
                  sx={{
                    minWidth: isMobile ? '100%' : '180px',
                    py: 2,
                    fontSize: '1rem',
                    color: 'white',
                    borderColor: 'rgba(255,255,255,0.5)',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    }
                  }}
                >
                  Email Summary
                </Button>
              )}
            </Stack>
          </Stack>
          
        </Box>
      </Paper>

      <Dialog open={emailDialogOpen} onClose={() => setEmailDialogOpen(false)}>
        <DialogTitle>Send Match Summary</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1 }}>Enter recipient email address to send a match summary.</Typography>
          <TextField
            fullWidth
            label="Email"
            value={emailToSend}
            onChange={(e) => setEmailToSend(e.target.value)}
            type="email"
            error={!isEmailValid && emailToSend.length > 0}
            helperText={!isEmailValid && emailToSend.length > 0 ? 'Enter a valid email address' : ''}
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setEmailDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!isEmailValid || loading}
            sx={{ '&.Mui-disabled': { backgroundColor: '#e2e8e4', color: '#526159' } }}
            onClick={async () => {
              if (!matchId) return;
              try {
                setLoading(true);
                const resp = await matchService.sendSummary(matchId, emailToSend);
                toast.showSuccess(resp.data?.message || 'Summary sent');
                setEmailDialogOpen(false);
              } catch (err: any) {
                console.error('Failed to send summary:', err);
                const msg = err?.response?.data?.message || err?.message || 'Failed to send summary';
                toast.showError(msg);
              } finally {
                setLoading(false);
              }
            }}
          >
            Send
          </Button>
        </DialogActions>
      </Dialog>
    
    </Box>
  );
};

export default MatchOverview;
