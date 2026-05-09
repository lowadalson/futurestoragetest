import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TUTORIAL_STEPS, type TutorialStep } from './steps.js';

interface TutorialCtx {
  steps: TutorialStep[];
  active: boolean;
  index: number;
  current: TutorialStep | null;
  autoplay: boolean;
  start: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  goTo: (i: number) => void;
  setAutoplay: (v: boolean) => void;
}

const Ctx = createContext<TutorialCtx | null>(null);

const STORAGE_KEY = 'aistorage:tour:dismissed';
const AUTOPLAY_MS = 7000;

export function TutorialProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const start = useCallback(() => {
    setIndex(0);
    setActive(true);
  }, []);

  const stop = useCallback(() => {
    setActive(false);
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, '1');
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const next = useCallback(() => {
    setIndex((i) => Math.min(i + 1, TUTORIAL_STEPS.length - 1));
  }, []);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);
  const goTo = useCallback((i: number) => setIndex(Math.max(0, Math.min(i, TUTORIAL_STEPS.length - 1))), []);

  // Drive route navigation when a step has a route different to current.
  useEffect(() => {
    if (!active) return;
    const step = TUTORIAL_STEPS[index];
    if (!step) return;
    if (step.route && step.route !== location.pathname) {
      navigate(step.route);
    }
  }, [active, index, navigate, location.pathname]);

  // Auto-advance when autoplay is on. Stops at the final step.
  useEffect(() => {
    if (!active || !autoplay) return;
    if (index >= TUTORIAL_STEPS.length - 1) return;
    timer.current = setTimeout(() => setIndex((i) => i + 1), AUTOPLAY_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [active, autoplay, index]);

  const value = useMemo<TutorialCtx>(
    () => ({
      steps: TUTORIAL_STEPS,
      active,
      index,
      current: active ? TUTORIAL_STEPS[index] ?? null : null,
      autoplay,
      start,
      stop,
      next,
      prev,
      goTo,
      setAutoplay,
    }),
    [active, index, autoplay, start, stop, next, prev, goTo],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTutorial() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTutorial must be inside TutorialProvider');
  return v;
}

export function isTourDismissed(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEY) === '1';
}
