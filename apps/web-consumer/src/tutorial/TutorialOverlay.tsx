import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Box,
  Button,
  Stack,
  Typography,
  IconButton,
  Switch,
  FormControlLabel,
  LinearProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import { useTutorial } from './TutorialContext.js';
import { exportTutorialPdf } from './pdf.js';

const SPOTLIGHT_PADDING = 10;

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Overlay that dims the page, cuts a "spotlight" hole over the targeted element,
 * and renders a tooltip card with title, body, controls and a progress bar.
 *
 * Re-positions on resize, scroll, and route change.
 */
export function TutorialOverlay() {
  const tour = useTutorial();
  const [rect, setRect] = useState<Rect | null>(null);

  useEffect(() => {
    if (!tour.active) return;
    const step = tour.current;
    if (!step) return;
    let cancelled = false;
    let attempts = 0;

    function locate() {
      if (cancelled) return;
      if (!step?.target) {
        setRect(null);
        return;
      }
      const el = document.querySelector(step.target) as HTMLElement | null;
      if (!el) {
        attempts++;
        if (attempts < 30) setTimeout(locate, 100);
        return;
      }
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    locate();
    const onResize = () => locate();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
    };
  }, [tour.active, tour.current]);

  if (!tour.active || !tour.current) return null;
  const step = tour.current;
  const total = tour.steps.length;
  const progress = ((tour.index + 1) / total) * 100;

  const tooltip = computeTooltipPosition(rect, step.align);

  return createPortal(
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        pointerEvents: 'none',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: rect
            ? 'transparent'
            : 'rgba(13, 9, 36, 0.6)',
          pointerEvents: 'auto',
          transition: 'background .3s',
        }}
        onClick={tour.stop}
      />
      {rect && (
        <>
          <Box onClick={tour.stop}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: rect.top - SPOTLIGHT_PADDING,
              background: 'rgba(13, 9, 36, 0.65)',
              pointerEvents: 'auto',
              cursor: 'pointer',
            }}
          />
          <Box onClick={tour.stop}
            sx={{
              position: 'absolute',
              top: rect.top + rect.height + SPOTLIGHT_PADDING,
              left: 0,
              width: '100%',
              bottom: 0,
              background: 'rgba(13, 9, 36, 0.65)',
              pointerEvents: 'auto',
              cursor: 'pointer',
            }}
          />
          <Box onClick={tour.stop}
            sx={{
              position: 'absolute',
              top: rect.top - SPOTLIGHT_PADDING,
              left: 0,
              width: rect.left - SPOTLIGHT_PADDING,
              height: rect.height + SPOTLIGHT_PADDING * 2,
              background: 'rgba(13, 9, 36, 0.65)',
              pointerEvents: 'auto',
              cursor: 'pointer',
            }}
          />
          <Box onClick={tour.stop}
            sx={{
              position: 'absolute',
              top: rect.top - SPOTLIGHT_PADDING,
              left: rect.left + rect.width + SPOTLIGHT_PADDING,
              right: 0,
              height: rect.height + SPOTLIGHT_PADDING * 2,
              background: 'rgba(13, 9, 36, 0.65)',
              pointerEvents: 'auto',
              cursor: 'pointer',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: rect.top - SPOTLIGHT_PADDING,
              left: rect.left - SPOTLIGHT_PADDING,
              width: rect.width + SPOTLIGHT_PADDING * 2,
              height: rect.height + SPOTLIGHT_PADDING * 2,
              borderRadius: 3,
              border: '2px solid #7C5CFF',
              boxShadow: '0 0 0 4px rgba(124,92,255,.35), 0 0 50px rgba(124,92,255,.6)',
              pointerEvents: 'none',
              animation: 'tour-pulse 1.6s ease-in-out infinite',
              '@keyframes tour-pulse': {
                '0%, 100%': { boxShadow: '0 0 0 4px rgba(124,92,255,.25), 0 0 30px rgba(124,92,255,.4)' },
                '50%': { boxShadow: '0 0 0 8px rgba(124,92,255,.45), 0 0 60px rgba(124,92,255,.7)' },
              },
            }}
          />
        </>
      )}
      <Box
        sx={{
          position: 'absolute',
          ...tooltip,
          width: 380,
          maxWidth: 'calc(100vw - 32px)',
          background: '#fff',
          borderRadius: 3,
          boxShadow: '0 24px 60px rgba(13,9,36,.35)',
          padding: 3,
          pointerEvents: 'auto',
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="overline" color="primary">
              Step {tour.index + 1} of {total}
            </Typography>
            <Typography variant="h6" sx={{ mt: 0.5 }}>{step.title}</Typography>
          </Box>
          <IconButton size="small" onClick={tour.stop} aria-label="Close tour">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
        <LinearProgress variant="determinate" value={progress} sx={{ mt: 1.5, height: 6, borderRadius: 3 }} />
        <Typography sx={{ mt: 2, fontSize: 14, lineHeight: 1.55, color: 'text.primary' }}>
          {step.body}
        </Typography>
        {step.hint && (
          <Typography
            sx={{
              mt: 1.5,
              fontSize: 13,
              color: 'text.secondary',
              background: 'rgba(124,92,255,.08)',
              borderLeft: '3px solid #7C5CFF',
              padding: '8px 12px',
              borderRadius: 1,
            }}
          >
            Tip — {step.hint}
          </Typography>
        )}
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
          <FormControlLabel
            sx={{ m: 0 }}
            control={
              <Switch
                size="small"
                checked={tour.autoplay}
                onChange={(e) => tour.setAutoplay(e.target.checked)}
              />
            }
            label={<Typography variant="caption">Auto-play</Typography>}
          />
          <Stack direction="row" spacing={1} alignItems="center">
            <Button size="small" sx={{ color: 'text.secondary' }} onClick={tour.stop}>Skip tour</Button>
            <Button size="small" onClick={tour.prev} disabled={tour.index === 0}>Back</Button>
            {tour.index < total - 1 ? (
              <Button size="small" variant="contained" onClick={tour.next}>
                Next
              </Button>
            ) : (
              <Button size="small" variant="contained" color="success" onClick={tour.stop}>
                Done
              </Button>
            )}
          </Stack>
        </Stack>
        <Button
          fullWidth
          size="small"
          startIcon={<DownloadIcon />}
          sx={{ mt: 1.5 }}
          onClick={() => exportTutorialPdf(tour.steps)}
        >
          Download tour as PDF
        </Button>
      </Box>
    </Box>,
    document.body,
  );
}

function computeTooltipPosition(
  rect: Rect | null,
  align: 'top' | 'bottom' | 'left' | 'right' | 'centre' = 'centre',
): React.CSSProperties {
  if (!rect) {
    return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  }
  const margin = 24;
  const tooltipWidth = 380;
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;

  if (align === 'right' && rect.left + rect.width + tooltipWidth + margin < viewportW) {
    return { top: rect.top, left: rect.left + rect.width + margin };
  }
  if (align === 'left' && rect.left - tooltipWidth - margin > 0) {
    return { top: rect.top, left: rect.left - tooltipWidth - margin };
  }
  if (align === 'top' && rect.top > 200) {
    return { top: rect.top - 200, left: clamp(rect.left, margin, viewportW - tooltipWidth - margin) };
  }
  // default: bottom of element, fall back to top if not enough room
  if (rect.top + rect.height + 200 < viewportH) {
    return { top: rect.top + rect.height + margin, left: clamp(rect.left, margin, viewportW - tooltipWidth - margin) };
  }
  return { top: Math.max(margin, rect.top - 220), left: clamp(rect.left, margin, viewportW - tooltipWidth - margin) };
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
