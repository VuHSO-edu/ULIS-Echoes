import React from 'react';
import ReactDOM from 'react-dom/client';
import { initI18n } from './i18n';
import { ThemeProvider } from './lib/theme';
import { App } from './App';
import './styles/base.css';
import './styles/tokens.css';
import './styles/layout.css';
import './styles/content.css';
import './styles/item.css';
import './styles/flipcard.css';
import './styles/flipcard-demo.css';
import './styles/auth.css';
import './styles/toast.css';

// i18n bất đồng bộ (tài nguyên nội bộ) — khởi tạo xong mới render TỪ app chrome
initI18n();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
