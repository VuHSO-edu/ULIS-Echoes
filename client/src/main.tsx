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
import './styles/library.css';
import './styles/script.css';
import './styles/search.css';
import './styles/community.css';
import './styles/landing.css';

// "JS đang chạy" — bật reveal hero (base.css `.js .hero-reveal`). Không có class
// này khi script chết → nội dung hiện mặc định (gate 62). Đặt trước render.
document.documentElement.classList.add('js');

// i18n bất đồng bộ (tài nguyên nội bộ) — khởi tạo XONG mới render chrome (M8):
// initImmediate:false + chờ promise → không có frame đầu hiện key `t(...)` chưa dịch.
initI18n().then(() => {
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </React.StrictMode>
  );
});
