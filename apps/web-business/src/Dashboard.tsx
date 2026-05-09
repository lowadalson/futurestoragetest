import { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import { formatCents } from '@future-aistorage/shared';
import { api, loginAsBusiness } from './api.js';
import { LiveOps } from './LiveOps.js';
import { Stats } from './Stats.js';
import { Competitors } from './Competitors.js';

type View = 'live' | 'stats' | 'competitors';

/**
 * Operations console shell.
 *  - Auto-logs in as the demo business account.
 *  - Tabs swap between the live driver/booking map and the manager KPI view.
 */
export function Dashboard() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>('stats');
  const [credits, setCredits] = useState<number>(0);

  useEffect(() => {
    (async () => {
      await loginAsBusiness();
      setReady(true);
    })().catch(console.error);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const refresh = async () => {
      const c = await api<{ balanceCents: number }>('/credits');
      setCredits(c.balanceCents);
    };
    refresh();
    const t = setInterval(refresh, 8000);
    return () => clearInterval(t);
  }, [ready]);

  if (!ready) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
        <Typography color="text.secondary">Signing in as business@demo.local\u2026</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: '1px solid #2a214d' }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            <Box component="span" sx={{ color: 'primary.main' }}>AI</Box>Storage \u2014 Operations
          </Typography>
          <Tabs
            value={view}
            onChange={(_, v: View) => setView(v)}
            sx={{
              minHeight: 38,
              '& .MuiTab-root': { minHeight: 38, color: 'text.secondary', textTransform: 'none', fontWeight: 600 },
              '& .Mui-selected': { color: 'primary.main' },
            }}
          >
            <Tab label="Manager stats" value="stats" />
            <Tab label="Live operations" value="live" />
            <Tab label="Competitor landscape" value="competitors" />
          </Tabs>
          <Box sx={{ flex: 1 }} />
          <Chip label={`Credits: ${formatCents(credits)}`} sx={{ bgcolor: 'primary.main', color: '#fff' }} />
        </Toolbar>
      </AppBar>
      {view === 'stats' && <Stats />}
      {view === 'live' && <LiveOps />}
      {view === 'competitors' && <Competitors />}
    </Box>
  );
}
