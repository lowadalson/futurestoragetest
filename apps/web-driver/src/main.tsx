import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, CssBaseline, createTheme } from '@mui/material';
import { App } from './App.js';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#7C5CFF' },
    secondary: { main: '#3DD9C9' },
    background: { default: '#0E0B26', paper: '#161334' },
  },
  typography: { fontFamily: 'Inter, sans-serif' },
  shape: { borderRadius: 16 },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
