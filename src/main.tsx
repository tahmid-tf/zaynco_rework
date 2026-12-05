import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import './styles/index.css';

declare global {
  interface Window {
    __zayncoSplashDone?: () => void;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Let the splash screen in index.html fade out once the first frame has painted. Background
// tabs pause animation frames, so a timer gives the same signal there.
requestAnimationFrame(() => requestAnimationFrame(() => window.__zayncoSplashDone?.()));
window.setTimeout(() => window.__zayncoSplashDone?.(), 250);
