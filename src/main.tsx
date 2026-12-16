import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyTheme, SITE_THEME_STORAGE_KEY } from './lib/siteThemes';

const savedTheme = localStorage.getItem(SITE_THEME_STORAGE_KEY);
if (savedTheme) {
  applyTheme(savedTheme);
}

createRoot(document.getElementById('root')!).render(<App />);
