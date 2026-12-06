/**
 * Smoke test ticket 04 — frontend skeleton.
 * Theo SPEC testing decisions: đúng tối thiểu, không test UI dày:
 *  1. 4 route + 404 render được, giữ header/footer (Layout).
 *  2. Đổi ngôn ngữ dịch chrome (mặc định vi, lưu lựa chọn).
 *  3. Theme tri-state chuyển + lưu, không flash (data-theme).
 *  4. title/meta/OG/favicon hiện diện ở index.html.
 */
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { App } from './App';
import { ThemeProvider } from './lib/theme';
import { STORAGE_KEY as LANG_KEY } from './i18n';
import { THEME_STORAGE_KEY } from './lib/themeService';
import { fetchCatalog } from './lib/catalog';
import { fetchItem } from './lib/item';
import { fetchSuggestions as fetchCommunity } from './lib/community';
import { fetchMe, logout } from './lib/authApi';

// Auth (ticket 12): AuthProvider chạy fetchMe khi mount. Smoke test chỉ cần
// chrome — không gọi backend; promise treo giữ status=loading (không popup).
vi.mock('./lib/authApi', () => ({
  fetchMe: vi.fn(),
  logout: vi.fn(),
}));

// Landing (ticket 06) mount MainContentSection → mock catalog để smoke test
// chrome không phụ thuộc network. Mock KHONG resolve: hành vi loading/data/
// error của catalog được test riêng ở MainContentSection.test.tsx; ở đây một
// promise treo tránh state update ngoài act() và giữ test chrome khép kín.
vi.mock('./lib/catalog', () => ({
  fetchCatalog: vi.fn(),
}));

// ItemPage (ticket 08) mount hook useItem → mock tương tự catalog. Smoketest
// chỉ cần wrapper `data-testid="item"` + `data-slug`; nội dung/payload được
// test riêng ở ItemPage.test.tsx.
vi.mock('./lib/item', () => ({
  fetchItem: vi.fn(),
}));

// Landing + ItemPage (ticket 24) mount CommunitySection → mock community để
// smoke test chrome không phụ thuộc network (giống catalog/item).
vi.mock('./lib/community', () => ({
  fetchSuggestions: vi.fn(),
  fetchComments: vi.fn(),
  createSuggestion: vi.fn(),
  createComment: vi.fn(),
  deleteComment: vi.fn(),
  upvoteSuggestion: vi.fn(),
  unvoteSuggestion: vi.fn(),
}));

function neverResolve() {
  return new Promise<import('./lib/catalog').CatalogData>(() => {});
}

function neverResolveItem() {
  return new Promise<import('./lib/item').ItemData>(() => {});
}

function neverResolveMe() {
  return new Promise<{ user: null }>(() => {});
}

function neverResolveCommunity() {
  return new Promise<{ suggestions: import('./lib/community').Suggestion[] }>(() => {});
}

function renderApp(entry = '/') {
  return render(
    <ThemeProvider>
      <App initialEntries={[entry]} />
    </ThemeProvider>
  );
}

describe('Ticket 04 — skeleton frontend (Sắc Việt)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'light';
    vi.mocked(fetchCatalog).mockReset();
    vi.mocked(fetchCatalog).mockImplementation(neverResolve);
    vi.mocked(fetchItem).mockReset();
    vi.mocked(fetchItem).mockImplementation(neverResolveItem);
    vi.mocked(fetchMe).mockReset();
    vi.mocked(fetchMe).mockImplementation(neverResolveMe);
    vi.mocked(logout).mockReset();
    vi.mocked(logout).mockResolvedValue({ loggedOut: true });
    vi.mocked(fetchCommunity).mockReset();
    vi.mocked(fetchCommunity).mockImplementation(neverResolveCommunity);
  });

  it('trang chủ render: wordmark (không slogan cạnh logo) + footer', async () => {
    renderApp('/');

    // Wordmark hiện qua header; slogan ngắn đã BỎ cạnh logo theo yêu cầu client
    // (deviation R6-F1/US65). Assert vắng mặt để khóa hành vi hiện tại.
    const header = within(screen.getByTestId('header'));
    expect(header.getByText('Sắc Việt')).toBeInTheDocument();
    expect(header.queryByText('Tinh hoa ẩm thực & văn hóa Việt')).not.toBeInTheDocument();

    // Header + Footer đều hiện qua Layout
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
    expect(screen.getByTestId('landing')).toBeInTheDocument();
  });

  it.each([
    ['/', 'landing'],
    ['/search?q=pho', 'search'],
    ['/my-library', 'my-library'],
    ['/item/pho', 'item'],
    ['/khong-ton-tai', 'not-found'],
  ])('route %s render được (giữ header/footer)', async (path, testId) => {
    renderApp(path);
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });

  it('item route truyền slug vào page', async () => {
    renderApp('/item/banh-mi');
    expect(screen.getByTestId('item')).toHaveAttribute('data-slug', 'banh-mi');
  });

  it('search route giữ q từ URL', async () => {
    renderApp('/search?q=phở');
    const search = screen.getByTestId('search');
    expect(search).toHaveTextContent('phở');
  });

  it('đổi ngôn ngữ dịch chrome (mặc định vi → lưu localStorage)', async () => {
    renderApp('/');

    // Mặc định vi — chuỗi dịch chrome (nav + footer, dùng getAllByText)
    expect(screen.getAllByText('Ẩm thực').length).toBeGreaterThan(0);

    // Mở dropdown -> chọn English (bấm trực tiếp vào nút trong option; nút có
    // aria-label "Chọn ngôn ngữ English")
    const langTrigger = screen.getByRole('button', { name: /Ngôn ngữ: VI/i });
    await userEvent.click(langTrigger);
    const englishOption = screen.getByRole('button', { name: /Chọn ngôn ngữ English/ });
    await userEvent.click(englishOption);

    // Chrome dịch sang en
    expect(screen.getAllByText('Cuisine').length).toBeGreaterThan(0);
    expect(localStorage.getItem(LANG_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('theme tri-state: chuyển Tối/Sáng + lưu lựa chọn', async () => {
    renderApp('/');

    // Mặc định system -> dataset light (mock matches=false)
    const themeTrigger = screen.getByRole('button', { name: /Giao diện: Theo hệ thống/i });
    await userEvent.click(themeTrigger);

    const darkOption = screen.getByRole('menuitemradio', { name: 'Tối' });
    await userEvent.click(darkOption);

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // Mở lại -> chọn Sáng
    await userEvent.click(screen.getByRole('button', { name: /Giao diện: Tối/i }));
    const lightOption = screen.getByRole('menuitemradio', { name: 'Sáng' });
    await userEvent.click(lightOption);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('nav tab (Ẩm thực) cuộn mượt tới section #cuisine — không bấm chết (hash-scroll)', async () => {
    // Catalog resolve để landing mount .cat-block#cuisine (Layout hash-scroll).
    vi.mocked(fetchCatalog).mockResolvedValue({
      locale: 'vi',
      categories: [
        {
          key: 'cuisine',
          label: 'Ẩm thực',
          subgroups: [
            {
              key: 'traditional_dish',
              label: 'Món truyền thống',
              empty: false,
              items: [
                {
                  slug: 'pho',
                  name: 'Phở',
                  tags: 'chủ đề mẫu',
                  image_url: null,
                  subgroup_label: 'Món truyền thống',
                },
              ],
            },
          ],
        },
      ],
    } as never);
    // jsdom không implement scrollIntoView — stub để ghi nhận + tránh nổ.
    const spy = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    try {
      renderApp('/');
      const cuisineLink = within(screen.getByTestId('header')).getByRole('link', {
        name: 'Ẩm thực',
      });
      expect(cuisineLink).toHaveAttribute('href', '/#cuisine');
      await userEvent.click(cuisineLink);
      await waitFor(() => expect(spy).toHaveBeenCalled());
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'smooth', block: 'start' }),
      );
      expect(document.getElementById('cuisine')).toBeTruthy();
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('index.html có title/meta/OG/favicon (bootstrap không flash)', () => {
    // CheckLIST ticket 04 mục 4: title · meta description · OG · favicon hiện diện.
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

    expect(html).toMatch(/<title>Sắc Việt: Tinh hoa ẩm thực & văn hóa Việt<\/title>/);
    expect(html).toMatch(/name="description"/);
    expect(html).toMatch(/property="og:title"/);
    expect(html).toMatch(/property="og:image"/);
    expect(html).toMatch(/rel="icon"/);
    expect(html).toMatch(/data-theme|dataset\.theme/); // inline script chống flash
    expect(html).toMatch(/fonts\.googleapis\.com/); // font-display swap
  });
});
