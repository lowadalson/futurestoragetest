import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, CssBaseline, createTheme } from '@mui/material';
import { Dashboard } from './Dashboard.js';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#7C5CFF' },
    secondary: { main: '#3DD9C9' },
    background: { default: '#0E0B26', paper: '#161334' },
    text: { primary: '#F2EFFF', secondary: '#A89FE0' },
  },
  typography: { fontFamily: 'Inter, sans-serif' },
  shape: { borderRadius: 14 },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Dashboard />
    </ThemeProvider>
  </React.StrictMode>,
);
