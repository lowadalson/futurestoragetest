import { Box, Button, Typography, Stack, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useEffect, useState } from 'react';
import { useTutorial, isTourDismissed } from './TutorialContext.js';

/**
 * Announcement banner above the page content. First-time visitors see it
 * automatically. Persists dismissal in localStorage.
 */
export function TourBanner() {
  const { start } = useTutorial();
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    setHidden(isTourDismissed());
  }, []);

  if (hidden) return null;
  return (
    <Box
      sx={{
        background: 'linear-gradient(90deg, #7C5CFF 0%, #5C8BFF 60%, #3DD9C9 100%)',
        color: '#fff',
        py: 1.25,
      }}
    >
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="center"
        sx={{ px: 2, flexWrap: 'wrap' }}
      >
        <AutoAwesomeIcon fontSize="small" sx={{ opacity: 0.85 }} />
        <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
          New here? Take the 60-second tour and see the future of storage.
        </Typography>
        <Button
          size="small"
          variant="contained"
          onClick={start}
          sx={{
            bgcolor: '#fff',
            color: 'primary.main',
            fontWeight: 700,
            '&:hover': { bgcolor: '#F4F1FF' },
          }}
        >
          Start tour
        </Button>
        <IconButton
          size="small"
          onClick={() => {
            localStorage.setItem('aistorage:tour:dismissed', '1');
            setHidden(true);
          }}
          aria-label="Dismiss"
          sx={{ color: '#fff', opacity: 0.85 }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>
    </Box>
  );
}
