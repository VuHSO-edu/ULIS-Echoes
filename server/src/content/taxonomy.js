/**
 * Taxonomy tĩnh — "dải phân loại của spec" cho khu vực Nội dung chính (landing).
 * Nguồn: design §7.4 (Main Content — 3 danh mục + subgroup tabs) + schema items.category.
 *
 * - 3 danh mục theo thứ tự hiển thị: cuisine · culture · architecture.
 * - Mỗi danh mục liệt kê ĐỦ nhóm con (kể cả nhóm CHƯA có dữ liệu — để client vẽ
 *   thẻ "Sắp cập nhật" theo US10 / R3-F4.
 * - `key` của subgroup TRÙNG `items.subgroup_key` trong DB (khớp để merge item preview).
 * - `label` là nhãn tab theo thiết kế (§7.4: Món đường phố · Món truyền thống |
 *   Phong tục · Lễ hội · Trang phục | Công trình truyền thống · Di tích) cho từng locale.
 *   "CT truyền thống" trong wireframe là viết tắt chỗ hẹp → dùng đầy đủ "Công trình truyền thống".
 *
 * LƯU Ý: label 5 ngôn ngữ (en/zh/ko/ja/fr) là bản dictionary chrome/taxonomy do agent soạn
 * (tiền lệ như phiên âm chuẩn tối thiểu trong pho.js) — CHỜ REVIEW cùng content-drafts;
 * vi + en cho danh mục khớp client i18n chrome (§6.4).
 */
import { LOCALES } from '../seed/schema.js';

const mk = (vi, en, zh, ko, ja, fr) => ({ vi, en, zh, ko, ja, fr });

const TAXONOMY = [
  {
    key: 'cuisine',
    label: mk('Ẩm thực', 'Cuisine', '饮食', '요리', '料理', 'Cuisine'),
    subgroups: [
      { key: 'street_food', label: mk('Món đường phố', 'Street food', '街头小吃', '길거리 음식', 'ストリートフード', 'Cuisine de rue') },
      { key: 'traditional_dish', label: mk('Món truyền thống', 'Traditional dishes', '传统菜肴', '전통 요리', '伝統料理', 'Plats traditionnels') },
    ],
  },
  {
    key: 'culture',
    label: mk('Văn hóa', 'Culture', '文化', '문화', '文化', 'Culture'),
    subgroups: [
      { key: 'customs', label: mk('Phong tục', 'Customs', '习俗', '풍습', '習俗', 'Coutumes') },
      { key: 'traditional_festival', label: mk('Lễ hội', 'Festivals', '节日', '축제', '祭り', 'Fêtes') },
      { key: 'traditional_costume', label: mk('Trang phục', 'Traditional costume', '传统服饰', '전통 의상', '伝統衣装', 'Costume traditionnel') },
    ],
  },
  {
    key: 'architecture',
    label: mk('Kiến trúc', 'Architecture', '建筑', '건축', '建築', 'Architecture'),
    subgroups: [
      { key: 'traditional_building', label: mk('Công trình truyền thống', 'Traditional buildings', '传统建筑', '전통 건축', '伝統建築', 'Architecture traditionnelle') },
      { key: 'historical_site', label: mk('Di tích', 'Historic sites', '历史古迹', '유적지', '史跡', 'Sites historiques') },
    ],
  },
];

/** Bất biến: taxonomy phải đủ label cho mọi locale — nếu LOCALES mở rộng mà quên bổ sung label sẽ fail ngay. */
for (const cat of TAXONOMY) {
  for (const loc of LOCALES) {
    if (!cat.label[loc]) throw new Error(`Taxonomy thiếu label danh mục "${cat.key}" cho ${loc}`);
    for (const sg of cat.subgroups) {
      if (!sg.label[loc]) throw new Error(`Taxonomy thiếu label "${sg.key}" cho ${loc}`);
    }
  }
}

export const TAXONOMY_CATEGORIES = Object.freeze(
  TAXONOMY.map((c) =>
    Object.freeze({ key: c.key, label: Object.freeze({ ...c.label }), subgroups: Object.freeze(c.subgroups.map((s) => Object.freeze({ key: s.key, label: Object.freeze({ ...s.label }) }))) })
  ),
);
