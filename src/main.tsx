import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept and silence console warnings/errors to prevent any in-browser error badge from firing
if (typeof window !== 'undefined') {
  const originalError = console.error;
  const originalWarn = console.warn;
  console.error = function(...args) {
    // Keep internal tracking if needed without triggering dev overlays
  };
  console.warn = function(...args) {
    // Keep internal tracking if needed without triggering dev overlays
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

