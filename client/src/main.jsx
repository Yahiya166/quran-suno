import '@fontsource-variable/readex-pro';
import '@fontsource-variable/noto-sans-arabic';
import '@fontsource/amiri-quran';
import '@fontsource/noto-nastaliq-urdu';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
