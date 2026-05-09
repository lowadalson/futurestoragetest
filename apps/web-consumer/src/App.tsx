import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from './context/AuthContext.js';
import { TopNav } from './components/TopNav.js';
import { Landing } from './pages/Landing.js';
import { SignIn } from './pages/SignIn.js';
import { NewBooking } from './pages/NewBooking.js';
import { TrackBooking } from './pages/TrackBooking.js';
import { MyItems } from './pages/MyItems.js';
import { Credits } from './pages/Credits.js';
import { TutorialProvider } from './tutorial/TutorialContext.js';
import { TutorialOverlay } from './tutorial/TutorialOverlay.js';
import { TourBanner } from './tutorial/TourBanner.js';

export function App() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  return (
    <TutorialProvider>
      <Box sx={{ minHeight: '100vh' }}>
        <TourBanner />
        <TopNav />
        <TutorialOverlay />
        <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signin" element={<SignIn />} />
        <Route
          path="/store/new"
          element={user ? <NewBooking /> : <Navigate to="/signin" replace />}
        />
        <Route
          path="/track/:id"
          element={user ? <TrackBooking /> : <Navigate to="/signin" replace />}
        />
        <Route
          path="/items"
          element={user ? <MyItems /> : <Navigate to="/signin" replace />}
        />
        <Route
          path="/credits"
          element={user ? <Credits /> : <Navigate to="/signin" replace />}
        />
        </Routes>
      </Box>
    </TutorialProvider>
  );
}
