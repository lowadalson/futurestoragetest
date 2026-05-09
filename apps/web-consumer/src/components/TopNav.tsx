import { AppBar, Toolbar, Box, Button, Typography, Chip, IconButton, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { formatCents } from '@future-aistorage/shared';
import { useTutorial } from '../tutorial/TutorialContext.js';

export function TopNav() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const tour = useTutorial();
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'rgba(11,13,26,0.75)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(167,139,250,0.12)',
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <Typography
          variant="h6"
          component={RouterLink}
          to="/"
          sx={{ color: 'text.primary', textDecoration: 'none', fontWeight: 700 }}
        >
          <Box component="span" sx={{ color: 'primary.main' }}>Future</Box>Storage
        </Typography>
        <Chip
          size="small"
          label="SG \u2022 MY"
          sx={{ bgcolor: 'rgba(167,139,250,0.15)', color: 'primary.main', fontWeight: 600, border: '1px solid rgba(167,139,250,0.25)' }}
          data-tour="sg-my-chip"
        />
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Replay product tour">
          <Button
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<HelpOutlineIcon />}
            onClick={tour.start}
            sx={{ borderRadius: 999 }}
            data-tour="tour-button"
          >
            Tour
          </Button>
        </Tooltip>
        {user && (
          <>
            <Button component={RouterLink} to="/items" sx={{ color: 'text.primary' }} data-tour="items-link">
              My items
            </Button>
            <Button
              component={RouterLink}
              to="/credits"
              sx={{ color: 'text.primary' }}
              data-tour="credits-link"
            >
              Credits {formatCents(user.creditBalanceCents)}
            </Button>
            <Button onClick={() => { signOut(); navigate('/'); }} sx={{ color: 'text.secondary' }}>
              Sign out
            </Button>
          </>
        )}
        {!user && (
          <Button variant="contained" component={RouterLink} to="/signin">
            Sign in
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
