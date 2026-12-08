/**
 * Seed content — Community: bài đề xuất bản dịch + bình luận + user mẫu.
 * Nguồn: docs/content-drafts/community-seed.md (bản nháp chờ review).
 * - 4 bài (Phở→en, Tết→fr, Văn Miếu→ja: reviewed · Tết→ko: pending).
 *   Bài 4 cố ý để `pending` để demo trạng thái "Đang chờ rà soát" khi có dữ liệu.
 * - `target_lang` dùng mã locale (en/fr/ja/ko) thay cho tên tiếng đầy đủ trong draft.
 * - Voter lấy số `upvotes` trong draft; seed tạo user placeholder "Khách N" cho từng vote.
 * - User là placeholder sinh viên/khách/giảng viên — hiển thị avatar chữ cái đầu theo display_name.
 */
export const communityUsers = {
  demo:      { email: 'demo@sacviet.vn',        display_name: 'Khách demo',      is_demo: 1 },
  ngoc_linh: { email: 'sv.ngoclinh@sacviet.vn', display_name: 'Ngọc Linh',       is_demo: 1 },
  thanh_tu:  { email: 'sv.thanhtu@sacviet.vn',  display_name: 'Thanh Tú',        is_demo: 1 },
  gv_ulis:   { email: 'gv.ulis@sacviet.vn',     display_name: 'Giảng viên ULIS', is_demo: 1 },
  camille:   { email: 'khach.camille@sacviet.vn', display_name: 'Camille (du khách)', is_demo: 1 },
};

/** authors/comments tham chiếu user theo key của communityUsers. */
export const communitySuggestions = [
  {
    // Bài 1 — 🍜 Phở → 🇬🇧 English (ĐÃ DUYỆT ✓ ULIS)
    author: 'ngoc_linh',
    term: 'Nước béo',
    translation: 'the rich golden fat cap of the broth',
    target_lang: 'en',
    context:
      'Lớp váng béo óng ánh trên mặt nước dùng Phở. Dịch sát sẽ thành "fat water" — người nước ngoài không hình dung được và dễ hiểu nhầm là dầu mỡ khó ăn. Cần gợi được vẻ "hấp dẫn, quý giá" của lớp béo này.',
    status: 'reviewed',
    upvotes: 12,
    comments: [
      {
        user: 'ngoc_linh',
        message:
          "Dịch 'fat cap' rất chuẩn — gợi đúng hình ảnh như 'golden fat cap of the broth' trên menu phở sang.",
      },
      {
        user: 'gv_ulis',
        message: 'Tôi đã kiểm tra với cụm từ này trong hướng dẫn du lịch tiếng Anh; chấp nhận được.',
      },
    ],
  },
  {
    // Bài 2 — 🧧 Tết → 🇫🇷 French (ĐÃ DUYỆT ✓ ULIS)
    author: 'thanh_tu',
    term: 'Xông đất',
    translation: "le premier visiteur de l'année",
    target_lang: 'fr',
    context:
      "Tục người đầu tiên bước vào nhà đầu năm gieo may mắn cho cả gia đình. Khó dịch vì là khái niệm văn hóa; cần giải thích ngắn kèm để người Pháp hiểu được tầng nghĩa tâm linh.",
    status: 'reviewed',
    upvotes: 9,
    comments: [
      {
        user: 'camille',
        message:
          "J'aime beaucoup cette idée — c'est presque comme la 'bûche de Noël', tout est dans la symbolique !",
      },
    ],
  },
  {
    // Bài 3 — 🏛️ Văn Miếu → 🇯🇵 Japanese (ĐÃ DUYỆT ✓ ULIS)
    author: 'ngoc_linh',
    term: 'Bia tiến sĩ',
    translation: '進士碑（しんしひ）',
    target_lang: 'ja',
    context:
      'Tấm bia đá khắc tên người đỗ tiến sĩ thời khoa cử. Tiếng Nhật có thuật ngữ Hán-Nhật tương ứng (しんし + ひ) nên dùng được từ Hán — gọn và chuẩn học thuật.',
    status: 'reviewed',
    upvotes: 7,
    comments: [
      {
        user: 'gv_ulis',
        message:
          "Dùng '進士碑' đúng với văn cảnh khoa cử; đã đối chiếu với văn bản nghiên cứu về Văn Miếu bản tiếng Nhật.",
      },
    ],
  },
  {
    // Bài 4 — 🧧 Tết → 🇰🇷 Korean (CHỜ RÀ SOÁT ⏳) — cố ý pending
    author: 'thanh_tu',
    term: 'Mâm ngũ quả',
    translation: '오색 과일 상 (giữ nguyên "오색" cho đủ sắc)',
    target_lang: 'ko',
    context:
      'Mâm năm loại quả bày ngày Tết, tượng trưng ngũ hành và ước nguyện. Tôi băn khoăn giữa dịch "오색 과일" (năm màu quả) hay giải thích truyền thống; mong giảng viên góp ý.',
    status: 'pending',
    upvotes: 2,
    comments: [
      {
        user: 'thanh_tu',
        message:
          'Mình nghĩ nên thêm chú thích ngắn về ngũ hành để người Hàn hiểu vì sao phải "ngũ" quả.',
      },
    ],
  },
];
