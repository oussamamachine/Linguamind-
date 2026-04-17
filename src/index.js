import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { useTranslation } from 'react-i18next';

function ThemedApp() {
  const { settings } = useSettings();
  const { i18n: i18next } = useTranslation();

  // Detect system preference when selected
  const prefersDark = typeof window !== 'undefined' &&
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  const mode = settings.theme === 'system' ? (prefersDark ? 'dark' : 'light') : settings.theme;

  const direction = i18next.dir();
  const theme = React.useMemo(() => createTheme({
    palette: { mode },
    direction,
    shape: { borderRadius: 10 },
    components: {
      MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
      MuiButton: { styleOverrides: { root: { textTransform: 'none' } } },
    }
  }), [mode, direction]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <ThemedApp />
    </SettingsProvider>
  </React.StrictMode>
);

reportWebVitals();
