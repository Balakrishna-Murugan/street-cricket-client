import React, { useEffect, useState } from 'react';
import {
	Box, Button, Card, CardActionArea, CardContent, Chip, CircularProgress,
	Stack, Typography, ToggleButton, ToggleButtonGroup
} from '@mui/material';
import SportsCricketIcon from '@mui/icons-material/SportsCricket';
import GroupsIcon from '@mui/icons-material/Groups';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import ScoreboardIcon from '@mui/icons-material/Scoreboard';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { teamService, playerService, matchService } from '../services/api.service';
import { Match } from '../types';

type RecentMatch = {
	_id?: string;
	date?: string;
	status?: string;
	team1?: { name?: string } | string;
	team2?: { name?: string } | string;
};

const HomePage: React.FC = () => {
	const navigate = useNavigate();
	const [loading, setLoading] = useState(true);
	const [counts, setCounts] = useState({ teams: 0, players: 0, matches: 0 });
	const [recentMatches, setRecentMatches] = useState<RecentMatch[]>([]);
	const [allMatches, setAllMatches] = useState<Match[]>([]);
	const [chartMetric, setChartMetric] = useState<'runs' | 'wickets'>('runs');
	const [chartFilter, setChartFilter] = useState<'all' | 'in-progress' | 'completed'>('all');

	useEffect(() => {
		let active = true;
		const fetchData = async () => {
			try {
				const [teams, players, matches] = await Promise.all([
					teamService.getAll(), playerService.getAll(), matchService.getAll(),
				]);
				if (!active) return;
				const sortedMatches = (matches.data || []).slice().sort(
					(a: RecentMatch, b: RecentMatch) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
				);
				setCounts({ teams: teams.data.length || 0, players: players.data.length || 0, matches: matches.data.length || 0 });
				setAllMatches(sortedMatches);
				setRecentMatches(sortedMatches.slice(0, 4));
			} catch (err) {
				console.error('HomePage: failed to fetch dashboard data', err);
			} finally {
				if (active) setLoading(false);
			}
		};
		fetchData();
		return () => { active = false; };
	}, []);

	const statCards = [
		{ label: 'Matches', count: counts.matches, icon: <ScoreboardIcon />, color: '#176b4d', path: '/matches' },
		{ label: 'Teams', count: counts.teams, icon: <GroupsIcon />, color: '#b46a18', path: '/teams' },
		{ label: 'Players', count: counts.players, icon: <PeopleAltIcon />, color: '#4266a1', path: '/players' },
	];

	const teamName = (team?: { name?: string } | string) => typeof team === 'object' ? team?.name || 'Team' : team || 'Team';
	const chartMatches = allMatches
		.filter(match => chartFilter === 'all' || match.status === chartFilter)
		.filter(match => (match.innings || []).length > 0)
		.slice(0, 5)
		.reverse();
	const chartValues = chartMatches.flatMap(match => (match.innings || []).slice(0, 2).map(inning => chartMetric === 'runs' ? inning.totalRuns || 0 : inning.wickets || 0));
	const chartMax = Math.max(1, ...chartValues);
	const chartLabels = chartFilter === 'all' ? 'All matches' : chartFilter === 'completed' ? 'Completed matches' : 'Live matches';

	return (
		<Stack spacing={{ xs: 2.5, md: 3 }} sx={{ maxWidth: 1180, mx: 'auto', p: { xs: 1, sm: 2 }, borderRadius: { xs: 3, sm: 4 }, background: 'radial-gradient(circle at 8% 4%, rgba(44, 138, 97, 0.08), transparent 32%), linear-gradient(135deg, #edf5ef 0%, #f4f7f4 52%, #eaf2ec 100%)' }}>
			<Box sx={{
				position: 'relative', overflow: 'hidden', borderRadius: { xs: 4, md: 5 },
				p: { xs: 2.5, sm: 4, md: 5 }, color: 'common.white',
				background: 'linear-gradient(120deg, #103c2d 0%, #176b4d 55%, #2c8a61 100%)',
				'&:after': { content: '""', position: 'absolute', width: 260, height: 260, borderRadius: '50%', border: '1px solid rgba(255,255,255,.14)', right: { xs: -100, md: 10 }, top: -130, boxShadow: '0 0 0 34px rgba(255,255,255,.035), 0 0 0 68px rgba(255,255,255,.025)' }
			}}>
				<SportsCricketIcon aria-hidden="true" sx={{ position: 'absolute', right: { xs: -18, md: 30 }, bottom: { xs: -36, md: -78 }, fontSize: { xs: 150, md: 290 }, color: 'white', opacity: 0.07, transform: 'rotate(-18deg)', pointerEvents: 'none' }} />
				<Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2, position: 'relative', zIndex: 1 }}>
					<SportsCricketIcon fontSize="small" />
					<Typography variant="overline" sx={{ letterSpacing: 1.8, fontWeight: 800, lineHeight: 1 }}>STREET CRICKET</Typography>
				</Stack>
				<Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-.04em', maxWidth: 680, position: 'relative', zIndex: 1 }}>
					Your game. Your scoreboard.
				</Typography>
				<Typography sx={{ mt: 1.25, mb: 3, color: 'rgba(255,255,255,.78)', maxWidth: 520, position: 'relative', zIndex: 1 }}>
					Set up teams, manage players, and follow every ball as the match unfolds.
				</Typography>
				<Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ position: 'relative', zIndex: 1 }}>
					<Button variant="contained" color="secondary" size="large" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/matches')} sx={{ color: '#233226', px: 2.5 }}>
						Open matches
					</Button>
					<Button variant="outlined" size="large" onClick={() => navigate('/teams')} sx={{ color: 'white', borderColor: 'rgba(255,255,255,.42)', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,.08)' } }}>
						Set up teams
					</Button>
				</Stack>
			</Box>

			<Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
				{statCards.map((stat) => (
					<Card key={stat.label} sx={{ borderRadius: 3, overflow: 'hidden' }}>
						<CardActionArea onClick={() => navigate(stat.path)} sx={{ height: '100%' }}>
							<CardContent sx={{ p: 2.25, display: 'flex', alignItems: 'center', gap: 1.75, '&:last-child': { pb: 2.25 } }}>
								<Box sx={{ width: 48, height: 48, display: 'grid', placeItems: 'center', borderRadius: 2.5, bgcolor: `${stat.color}12`, color: stat.color }}>{stat.icon}</Box>
								<Box sx={{ flex: 1 }}>
									<Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.1 }}>{loading ? '—' : stat.count}</Typography>
									<Typography variant="body2" color="text.secondary" sx={{ mt: .35 }}>{stat.label}</Typography>
								</Box>
								<ArrowForwardIcon sx={{ color: 'text.secondary', fontSize: 19 }} />
							</CardContent>
						</CardActionArea>
					</Card>
				))}
			</Box>

			<Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
				<CardContent sx={{ p: { xs: 2, sm: 2.75 }, '&:last-child': { pb: { xs: 2, sm: 2.75 } } }}>
					<Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} spacing={1.5} sx={{ mb: 1.5 }}>
						<Box>
							<Typography variant="h6" sx={{ fontWeight: 800 }}>Match statistics</Typography>
							<Typography variant="body2" color="text.secondary">Compare innings at a glance · {chartLabels.toLowerCase()}</Typography>
						</Box>
						<Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: .25 }}>
							<ToggleButtonGroup size="small" exclusive value={chartFilter} aria-label="Filter statistics by match status" onChange={(_, value) => value && setChartFilter(value)} sx={{ flexShrink: 0, '& .MuiToggleButton-root': { textTransform: 'none', px: 1.25 } }}>
								<ToggleButton value="all">All</ToggleButton>
								<ToggleButton value="in-progress">Live</ToggleButton>
								<ToggleButton value="completed">Completed</ToggleButton>
							</ToggleButtonGroup>
							<ToggleButtonGroup size="small" exclusive value={chartMetric} aria-label="Choose chart metric" onChange={(_, value) => value && setChartMetric(value)} sx={{ flexShrink: 0, '& .MuiToggleButton-root': { textTransform: 'none', px: 1.25 } }}>
								<ToggleButton value="runs">Runs</ToggleButton>
								<ToggleButton value="wickets">Wickets</ToggleButton>
							</ToggleButtonGroup>
						</Stack>
					</Stack>
					{loading ? <Box sx={{ minHeight: 190, display: 'grid', placeItems: 'center' }}><CircularProgress size={26} /></Box> : chartMatches.length === 0 ? (
						<Box sx={{ minHeight: 190, display: 'grid', placeItems: 'center', textAlign: 'center', px: 2, bgcolor: '#f6f8f6', borderRadius: 2.5 }}>
							<Box><ScoreboardIcon sx={{ color: 'primary.main', fontSize: 30, mb: .5 }} /><Typography sx={{ fontWeight: 700 }}>No innings to chart yet</Typography><Typography variant="body2" color="text.secondary">Scores will appear here when a match starts.</Typography></Box>
						</Box>
					) : (
						<Box sx={{ width: '100%', overflowX: 'auto' }}>
							<svg viewBox="0 0 640 230" role="img" aria-label={`${chartMetric === 'runs' ? 'Runs' : 'Wickets'} per innings for ${chartLabels.toLowerCase()}`} style={{ display: 'block', width: '100%', minWidth: 320, height: 'auto' }}>
								<title>{chartMetric === 'runs' ? 'Runs' : 'Wickets'} by innings</title>
								{[0, 1, 2, 3].map(index => {
									const y = 174 - index * 48;
									return <g key={index}><line x1="42" x2="625" y1={y} y2={y} stroke="#e5ebe6" strokeWidth="1" /><text x="34" y={y + 4} textAnchor="end" fill="#738078" fontSize="10">{Math.round(chartMax * index / 3)}</text></g>;
								})}
								{chartMatches.map((match, matchIndex) => {
									const first = match.innings?.[0];
									const second = match.innings?.[1];
									const firstValue = first ? (chartMetric === 'runs' ? first.totalRuns || 0 : first.wickets || 0) : 0;
									const secondValue = second ? (chartMetric === 'runs' ? second.totalRuns || 0 : second.wickets || 0) : 0;
									const x = 58 + matchIndex * 112;
									const firstHeight = first ? Math.max(firstValue ? 3 : 0, firstValue / chartMax * 144) : 0;
									const secondHeight = second ? Math.max(secondValue ? 3 : 0, secondValue / chartMax * 144) : 0;
									const label = `${teamName(match.team1)} vs ${teamName(match.team2)}`;
									return <g key={match._id || matchIndex}>
										<rect x={x} y={174 - firstHeight} width="28" height={firstHeight} rx="5" fill="#176b4d"><title>{label} · innings 1: {firstValue} {chartMetric}</title></rect>
										{first && <text x={x + 14} y={Math.max(20, 169 - firstHeight)} textAnchor="middle" fill="#355246" fontSize="10" fontWeight="700">{firstValue}</text>}
										<rect x={x + 34} y={174 - secondHeight} width="28" height={secondHeight} rx="5" fill="#d5a54a"><title>{label} · innings 2: {secondValue} {chartMetric}</title></rect>
										{second && <text x={x + 48} y={Math.max(20, 169 - secondHeight)} textAnchor="middle" fill="#73531b" fontSize="10" fontWeight="700">{secondValue}</text>}
										<text x={x + 31} y="195" textAnchor="middle" fill="#65736b" fontSize="10">{`Match ${matchIndex + 1}`}</text>
									</g>;
								})}
							</svg>
							<Stack direction="row" justifyContent="center" spacing={2.5} sx={{ mt: -.5 }}>
								<Typography variant="caption" sx={{ color: '#176b4d', fontWeight: 700 }}>● Innings 1</Typography>
								<Typography variant="caption" sx={{ color: '#a57824', fontWeight: 700 }}>● Innings 2</Typography>
							</Stack>
						</Box>
					)}
				</CardContent>
			</Card>

			<Card sx={{ borderRadius: 3 }}>
				<CardContent sx={{ p: { xs: 2, sm: 2.75 }, '&:last-child': { pb: { xs: 2, sm: 2.75 } } }}>
					<Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
						<Box>
							<Typography variant="h6" sx={{ fontWeight: 800 }}>Recent matches</Typography>
							<Typography variant="body2" color="text.secondary">Pick up where the action is</Typography>
						</Box>
						<Button endIcon={<ArrowForwardIcon />} onClick={() => navigate('/matches')} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>All matches</Button>
					</Stack>
					{loading ? <Box sx={{ py: 4, display: 'grid', placeItems: 'center' }}><CircularProgress size={26} /></Box> : recentMatches.length === 0 ? (
						<Box sx={{ textAlign: 'center', py: { xs: 3, sm: 4 }, px: 2, borderRadius: 2.5, bgcolor: '#f6f8f6' }}>
							<SportsCricketIcon sx={{ color: 'primary.main', fontSize: 32, mb: .5 }} />
							<Typography sx={{ fontWeight: 700 }}>Ready for the first ball?</Typography>
							<Typography variant="body2" color="text.secondary" sx={{ mt: .5, mb: 1.5 }}>Create a match to start keeping score.</Typography>
							<Button variant="contained" onClick={() => navigate('/matches')}>Go to matches</Button>
						</Box>
					) : (
						<Stack divider={<Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }} />}>
							{recentMatches.map((match, index) => (
								<Box key={match._id || `${match.date || 'match'}-${index}`} onClick={() => match._id && navigate(`/matches/${match._id}/overview`)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' && match._id) navigate(`/matches/${match._id}/overview`); }} sx={{ py: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', '&:hover': { bgcolor: '#f8faf8' } }}>
									<Box sx={{ minWidth: 0, flex: 1 }}>
										<Typography sx={{ fontWeight: 700 }} noWrap>{teamName(match.team1)} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500 }}>vs</Box> {teamName(match.team2)}</Typography>
										<Typography variant="caption" color="text.secondary">{match.date ? new Date(match.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date not set'}</Typography>
									</Box>
									<Chip size="small" label={(match.status || 'upcoming').replace('-', ' ')} sx={{ textTransform: 'capitalize', bgcolor: match.status === 'in-progress' ? '#e3f4e9' : '#f0f2f1', color: match.status === 'in-progress' ? '#176b4d' : 'text.secondary', fontWeight: 700 }} />
									<ArrowForwardIcon sx={{ color: 'text.secondary', fontSize: 19, display: { xs: 'none', sm: 'block' } }} />
								</Box>
							))}
						</Stack>
					)}
				</CardContent>
			</Card>
		</Stack>
	);
};

export default HomePage;
