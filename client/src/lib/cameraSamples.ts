import type { Locale } from '../i18n';

/**
 * 3 mẫu ảnh cho popup tìm bằng ảnh (ticket 22 · §6.3/§6.15 · US4–6).
 * Nguồn: seed THẬT `server/src/seed/data/{pho,tet,van-mieu}.js` — tên + phiên âm
 * theo từng locale copy nguyên (không bịa); nhãn taxonomy theo
 * `server/src/content/taxonomy.js`. Cả 3 mục đều `image_url: null` (chưa có ảnh
 * thật — §5/line 875 placeholder), nên tile hiển thị placeholder cục bộ với tên
 * thật của mục (đúng quy ước PreviewCard `.card-preview__ph`).
 */
export interface CameraSample {
  slug: string;
  imageUrl: string;
  /** items.category — cuisine · culture · architecture */
  category: 'cuisine' | 'culture' | 'architecture';
  /** items.subgroup_key — khớp taxonomy */
  subgroup: 'traditional_dish' | 'traditional_festival' | 'historical_site';
  name: Record<Locale, string>;
  phonetic: Record<Locale, string>;
  /** Nhãn danh mục theo locale (taxonomy labels) */
  categoryLabel: Record<Locale, string>;
  /** Nhãn nhóm con theo locale (taxonomy labels) */
  subgroupLabel: Record<Locale, string>;
}

const c = (vi: string, en: string, zh: string, ko: string, ja: string, fr: string): Record<Locale, string> => ({
  vi, en, zh, ko, ja, fr,
});

export const CAMERA_SAMPLES: CameraSample[] = [
  {
    slug: 'pho',
    imageUrl: '/images/pho.jpg',
    category: 'cuisine',
    subgroup: 'traditional_dish',
    name: c('Phở', 'Phở', '河粉', '포', 'フォー', 'Phở'),
    phonetic: c('/fɤː˧˩/', '/fəː/', 'hé fěn', 'po', 'fō', '/fɔ/'),
    categoryLabel: c('Ẩm thực', 'Cuisine', '饮食', '요리', '料理', 'Cuisine'),
    subgroupLabel: c('Món truyền thống', 'Traditional dishes', '传统菜肴', '전통 요리', '伝統料理', 'Plats traditionnels'),
  },
  {
    slug: 'tet',
    imageUrl: '/images/tet.jpg',
    category: 'culture',
    subgroup: 'traditional_festival',
    name: c('Tết Nguyên Đán', 'Lunar New Year', '春节', '구정', '旧正月（テト）', 'Nouvel An lunaire'),
    phonetic: c('/tet̚˧˥ ŋwiən˧˧ ʔɗaːn˧˥/', 'Tết Nguyên Đán', 'chūn jié', 'gujeong', 'kyū shōgatsu', 'Tết Nguyên Đán'),
    categoryLabel: c('Văn hóa', 'Culture', '文化', '문화', '文化', 'Culture'),
    subgroupLabel: c('Lễ hội', 'Festivals', '节日', '축제', '祭り', 'Fêtes'),
  },
  {
    slug: 'van-mieu',
    imageUrl: '/images/van-mieu.jpg',
    category: 'architecture',
    subgroup: 'historical_site',
    name: c(
      'Văn Miếu – Quốc Tử Giám',
      'Temple of Literature – Imperial Academy',
      '文庙国子监',
      '문묘와 국자감',
      '文廟国子監',
      'Văn Miếu – Quốc Tử Giám (Temple de la Littérature – Académie impériale)',
    ),
    phonetic: c(
      '/vɐn˧˧ miəw˧˥ kuək̚˧˥ tɨ˧˩ zaːm˧˥/',
      'ˈtɛmpəl əv ˈlɪtərətʃə ɪmˈpɪəriəl əˈkædəmi',
      'wén miào guó zǐ jiàn',
      'munmyo-wa gukjagam',
      'bunbyō kokushikan',
      'vɐn miəw kuək tɨ zaːm',
    ),
    categoryLabel: c('Kiến trúc', 'Architecture', '建筑', '건축', '建築', 'Architecture'),
    subgroupLabel: c('Di tích', 'Historic sites', '历史古迹', '유적지', '史跡', 'Sites historiques'),
  },
];

/** Tra mẫu theo slug — null nếu không phải 1 trong 3 mục (phục vụ no-match demo). */
export function findCameraSample(slug: string): CameraSample | undefined {
  return CAMERA_SAMPLES.find((s) => s.slug === slug);
}
