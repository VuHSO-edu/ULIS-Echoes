import { useMemo } from 'react';
import {
  createBrowserRouter,
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LoginPopup } from './components/auth/LoginPopup';
import { AuthProvider } from './lib/auth';
import { ToastProvider } from './lib/toast';
import { LandingPage } from './pages/LandingPage';
import { SearchPage } from './pages/SearchPage';
import { MyLibraryPage } from './pages/MyLibraryPage';
import { ItemPage } from './pages/ItemPage';
import { NotFoundPage } from './pages/NotFoundPage';

/**
 * Routes — 4 route theo SPEC quy ước URL: `/` · `/search?q=` · `/my-library` ·
 * `/item/:slug` + 404. Export riêng để test dựng router riêng (memory) hoặc
 * ticket sau nhúng khi cần.
 */
export const APP_ROUTES: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/my-library', element: <MyLibraryPage /> },
      { path: '/item/:slug', element: <ItemPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

interface AppProps {
  /**
   * Test dùng memory router với entries cho dấu sẵn URL (jsdom không cần
   * browser history). Ở runtime không truyền → createBrowserRouter.
   */
  initialEntries?: string[];
}

/**
 * App render được export cho ticket sau. Router dựng lazily — `/` mặc định
 * dùng browser history; truyền `initialEntries` để chạy với memory router.
 */
export function App({ initialEntries }: AppProps = {}) {
  const router = useMemo(
    () =>
      initialEntries
        ? createMemoryRouter(APP_ROUTES, { initialEntries })
        : createBrowserRouter(APP_ROUTES),
    [initialEntries]
  );

  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider router={router} future={{ v7_startTransition: true }} />
        {/* Popup login + toast render toàn cục (header/gating đều mở được). */}
        <LoginPopup />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
