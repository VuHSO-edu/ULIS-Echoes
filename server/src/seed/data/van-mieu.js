/**
 * Seed content — mục VĂN MIẾU – QUỐC TỬ GIÁM (Kiến trúc / Di tích lịch sử)
 * Nguồn: docs/content-drafts/items/van-mieu.md (bản nháp chờ review).
 * Ghi chú phiên âm: vi/IPA · zh/Pinyin · ja/Romaji lấy từ draft; en/fr (IPA) và ko
 * (romanization) không có trong draft được điền chuẩn tối thiểu theo mẫu pho.js — chờ review.
 */
export const vanMieuItem = {
  slug: 'van-mieu',
  category: 'architecture',
  subgroup_key: 'historical_site',
  subgroup_label_vi: 'Di tích lịch sử',
  tags: 'di tích lịch sử · trường đại học đầu tiên · bia tiến sĩ',
  image_url: '/images/van-mieu.jpg',
  sort_order: 3,
  locales: {
    vi: {
      name: 'Văn Miếu – Quốc Tử Giám',
      phonetic: '/vɐn˧˧ miəw˧˥ kuək̚˧˥ tɨ˧˩ zaːm˧˥/',
      article:
        'Văn Miếu – Quốc Tử Giám là một quần thể kiến trúc cổ nổi tiếng bậc nhất của Hà Nội, được ví là "trường đại học đầu tiên của Việt Nam". ' +
        'Nơi đây vừa là miếu thờ Khổng Tử và các bậc hiền triết Nho học, vừa là trung tâm giáo dục đào tạo nhân tài qua nhiều triều đại phong kiến.\n\n' +
        'Văn Miếu được xây dựng năm 1070 dưới thời vua Lý Thánh Tông; năm 1076, Quốc Tử Giám được lập ngay sau đó để dạy hoàng tử và con em quan lại — mở đầu cho nền giáo dục bậc cao của đất nước. ' +
        'Năm 1484, vua Lê Thánh Tông cho dựng bia tiến sĩ để ghi danh người đỗ đạt. ' +
        'Trải gần một nghìn năm, di tích là minh chứng sống cho truyền thống hiếu học của dân tộc.\n\n' +
        'Điểm nhấn của quần thể là Khuê Văn Các — biểu tượng của Hà Nội, được in trên tờ tiền 100.000 đồng — cùng 82 tấm bia tiến sĩ đặt trên lưng rùa đá, mỗi tấm khắc ghi tên tuổi, quê quán và khoa thi của người đỗ. ' +
        'Kiến trúc tuân thủ thuyết phong thủy và lối bố trí "nhất tự, nhị tự, tam tự" uy nghiêm, gồm Hồ Văn, giếng Thiên Quang, các lối đi và khu Thái học. ' +
        'Văn Miếu đại diện cho tinh thần "tôn sư trọng đạo" và khát vọng học vấn của người Việt suốt bao đời.\n\n' +
        'Hãy hướng dẫn khách theo thứ tự: Cổng chính → Khuê Văn Các → giếng Thiên Quang → khu bia tiến sĩ → khu Thái học. ' +
        'Kể chuyện "ngày chuẩn bị thi" của học trò xưa để gợi cảm hứng. ' +
        'Nhắc khách đi nhẹ, nói khẽ, bảo vệ di tích. ' +
        'Gợi ý tục "sờ đầu rùa đá" mà nhiều sĩ tử vẫn làm để cầu may trước kỳ thi. ' +
        'Kết bằng một câu: "Đến Văn Miếu, bạn không chỉ ngắm kiến trúc, mà còn chạm vào khát vọng học hành của cả một dân tộc."',
    },
  },
};

/** Bản dịch bài viết theo ngôn ngữ (en/zh/ko/ja/fr). Lang vi đã ở vanMieuItem.locales.vi. */
export const vanMieuArticleLocales = {
  en: {
    name: 'Temple of Literature – Imperial Academy',
    phonetic: 'ˈtɛmpəl əv ˈlɪtərətʃə ɪmˈpɪəriəl əˈkædəmi',
    article:
      'The Temple of Literature – Imperial Academy (Văn Miếu – Quốc Tử Giám) is one of Hanoi\'s most famous ancient architectural complexes, often called "Vietnam\'s first university." ' +
      'It serves both as a temple honoring Confucius and the sages of Confucian learning, and as an education center that nurtured talent through many feudal dynasties.\n\n' +
      'The Temple of Literature was built in 1070 under Emperor Lý Thánh Tông; in 1076 the Imperial Academy (Quốc Tử Giám) was established right behind it to teach princes and the children of officials — marking the start of higher education in Vietnam. ' +
      'In 1484, Emperor Lê Thánh Tông ordered steles to be erected recording the names of successful candidates. ' +
      'Nearly a thousand years on, the site stands as living evidence of the nation\'s love of learning.\n\n' +
      'The highlight is Khuê Văn Các — a pavilion that has become a symbol of Hanoi, printed on the 100,000-đồng banknote — together with 82 doctoral steles resting on the backs of stone tortoises, each engraved with the name, hometown and examination year of its honoree. ' +
      'The architecture follows the principles of geomancy and a solemn "one, two, three courtyard" layout, including Văn Lake, the Well of Heavenly Light, the grand walkways and the Thái Học (Great Study) quarter. ' +
      'The complex embodies the spirit of "respect for teachers and for learning" and the Vietnamese longing for scholarship across the ages.\n\n' +
      'Walk visitors through the site in order: main gate → Khuê Văn Các → the Well of Heavenly Light → the doctoral steles → the Thái Học quarter. ' +
      'Tell the story of how students of old prepared for the imperial exams to inspire your group. ' +
      'Remind guests to walk softly and protect the heritage. ' +
      "Point out the custom of rubbing the stone tortoise's head, which many students still do before exams to wish for luck. " +
      'A closing line: "At the Temple of Literature you don\'t just admire architecture — you touch a whole nation\'s longing to learn."',
  },
  zh: {
    name: '文庙国子监',
    phonetic: 'wén miào guó zǐ jiàn',
    article:
      '文庙国子监是河内最著名的古建筑群之一，被誉为"越南第一所大学"。这里既是供奉孔子与儒家先贤的庙宇，也是历代封建王朝培养人才的教育中心。\n\n' +
      '文庙建于1070年，李圣宗年间；1076年，国子监随后建立，用来教授皇子与官员子弟——开启了越南高等教育的先河。1484年，黎圣宗下诏立进士碑，将及第者的姓名镌刻于石。' +
      '历经近千年，这里成为民族崇尚学习传统的活见证。\n\n' +
      '建筑群的精华是奎文阁——河内的象征，印在10万越南盾纸币上——以及82块进士碑，碑身立于石龟背上，每块都刻有及第者的姓名、籍贯与科考年份。' +
      '建筑遵循风水理念与庄严的"一进、二进、三进院"布局，包括文湖、天光井、宽阔的甬道和太学区。' +
      '文庙体现了"尊师重道"的精神与越南人世代不息的求知渴望。\n\n' +
      '请引导游客依次参观：大门 → 奎文阁 → 天光井 → 进士碑 → 太学区。' +
      '讲述古代学子备考的故事以激发兴致。' +
      '提醒游客轻声慢步，爱护文物。' +
      '不妨建议摸摸石龟头——至今仍有考生在考试前这样做以求好运。' +
      '一句收尾："来到文庙，你不仅是在欣赏建筑，更是在触摸一个民族对学习的渴望。"',
  },
  ko: {
    name: '문묘와 국자감',
    phonetic: 'munmyo-wa gukjagam',
    article:
      '문묘와 국자감은 하노이에서 가장 유명한 고대 건축군으로, \'베트남 최초의 대학\'이라 불립니다. 공자와 유학자들을 모시는 사당이자, 여러 봉건 왕조를 거치며 인재를 양성한 교육의 중심지입니다.\n\n' +
      '문묘는 1070년 리타인똥 황제 때 세워졌으며, 1076년에는 왕자와 관료 자제들을 가르치기 위해 국자감이 뒤이어 세워졌습니다. 이는 베트남 고등 교육의 시초라고 할 수 있습니다. ' +
      '1484년 레타인똥 황제는 합격자들의 이름을 새긴 비석을 세우도록 명했습니다. ' +
      '거의 천 년이 지난 지금도 이곳은 민족의 학구열을 보여주는 살아있는 증거입니다.\n\n' +
      '건축군의 백미는 꾸에반까크 누각입니다. 하노이의 상징으로 10만 동 지폐에도 새겨져 있습니다. 그리고 82기의 진사비가 돌거북 등에 얹혀 있는데, 각 비석에는 합격자의 이름, 고향, 과거 합격 연도가 새겨져 있습니다. ' +
      '건축은 풍수 원리와 엄숙한 \'일자, 이자, 삼자\'의 경내 배치를 따르며, 문호, 천광정, 넓은 통로, 태학 구역을 포함합니다. ' +
      '문묘는 \'스승을 존중하고 학문을 중히 여긴다\'는 정신과 베트남인들의 대대로 이어진 배움에 대한 열망을 구현합니다.\n\n' +
      '관람객을 순서대로 안내하세요. 정문 → 꾸에반까크 → 천광정 → 진사비 → 태학 구역. ' +
      '옛 선비들의 과거 준비 이야기를 들려주어 흥미를 돋우세요. ' +
      '조용히 다니고 문화재를 보호하라는 것을 잊지 말고 당부하세요. ' +
      '돌거북 머리를 만지는 풍습을 소개해 보세요. 지금도 많은 수험생이 시험 전에 행운을 빌며 이렇게 합니다. ' +
      '마무리 한마디: "문묘에서는 건축을 감상하는 것만이 아니라, 한 민족의 배움에 대한 열망을 만지게 됩니다."',
  },
  ja: {
    name: '文廟国子監',
    phonetic: 'bunbyō kokushikan',
    article:
      '文廟国子監(ヴァンミエウ・クオックトゥザム)は、ハノイで最も有名な古建築群の一つで、「ベトナム最初の大学」とも呼ばれます。孔子と儒学者たちを祀る廟であるとともに、幾つもの封建王朝にわたって人材を育成した教育の中心地です。\n\n' +
      '文廟は1070年、李聖宗の治世に建てられました。1076年には続いて国子監が置かれ、皇子や官僚の子弟が学びました。これはベトナムの高等教育の始まりとされます。' +
      '1484年、黎聖宗は科挙及第者の名を刻んだ碑を立てるよう命じました。' +
      'ほぼ一千年を経た今も、この地は民族の好学の伝統を物語る生きた証しです。\n\n' +
      '建築群の見どころは奎文閣(クエ・ヴァン・カック)。ハノイの象徴であり、10万ドン紙幣にも描かれています。そして、石亀の背に据えられた82基の進士碑。それぞれに及第者の氏名、郷里、科挙年が刻まれています。' +
      '建築は風水の理法に従い、「一進・二進・三進」の厳かな配置を取り、文湖、天光井、広い参道、大学区(タイホック)を含みます。' +
      '文廟は「師を尊び学を重んずる」精神と、ベトナム人が代々抱き続けた学問への憧れを体現しています。\n\n' +
      '見学者は順に案内しましょう。正門 → 奎文閣 → 天光井 → 進士碑 → 大学区。' +
      '昔の受験生の物語を語って関心を引きましょう。' +
      '静かに見学し、文化財を守ることを忘れずに伝えてください。' +
      '石亀の頭を撫でる風習を紹介しましょう。今でも多くの受験生が試験前に幸運を願って行います。' +
      '締めの言葉を一つ。「文廟では、建築を眺めるだけでなく、一つの民族の学びへの憧れに触れるのです。」',
  },
  fr: {
    name: 'Văn Miếu – Quốc Tử Giám (Temple de la Littérature – Académie impériale)',
    phonetic: 'vɐn miəw kuək tɨ zaːm',
    article:
      'Le Văn Miếu – Quốc Tử Giám (Temple de la Littérature – Académie impériale) est l\'un des ensembles architecturaux anciens les plus célèbres de Hanoï, souvent appelé « la première université du Vietnam ». ' +
      'Lieu de culte dédié à Confucius et aux sages confucéens, il fut aussi un centre d\'éducation qui forma des talents à travers de nombreuses dynasties féodales.\n\n' +
      'Le Temple de la Littérature fut édifié en 1070 sous le règne de l\'empereur Lý Thánh Tông ; en 1076, l\'Académie impériale (Quốc Tử Giám) fut créée juste après pour instruire les princes et les enfants des mandarins — inaugurant l\'enseignement supérieur du pays. ' +
      'En 1484, l\'empereur Lê Thánh Tông ordonna d\'ériger des stèles consignant les noms des lauréats. ' +
      'Près d\'un millénaire plus tard, le site demeure le témoin vivant de la passion d\'apprendre de la nation.\n\n' +
      'Le joyau de l\'ensemble est le pavillon Khuê Văn Các — symbole de Hanoï, reproduit sur le billet de 100 000 đồng — ainsi que 82 stèles des docteurs posées sur le dos de tortues de pierre, chacune gravée du nom, du village natal et de l\'année d\'examen du lauréat. ' +
      'L\'architecture obéit à la géomancie et à une ordonnance solennelle « en un, deux, trois cours », comprenant le lac Văn, le puits de la Lumière céleste, les grandes allées et le quartier Thái Học. ' +
      'Le Temple incarne l\'esprit de « respect des maîtres et de l\'étude » et l\'immémoriale soif de savoir des Vietnamiens.\n\n' +
      'Faites visiter le site dans l\'ordre : porte principale → Khuê Văn Các → puits de la Lumière céleste → les stèles → le quartier Thái Học. ' +
      'Racontez comment les lettrés d\'autrefois préparaient les examens pour inspirer vos visiteurs. ' +
      'Rappelez-leur de marcher avec calme et de préserver le patrimoine. ' +
      'Signalez la coutume de caresser la tête des tortues de pierre, encore pratiquée par les étudiants avant les examens pour porter chance. ' +
      'Une phrase de conclusion : « Au Temple de la Littérature, on n\'admire pas seulement l\'architecture — on touche l\'aspiration d\'un peuple entier à apprendre. »',
  },
};

/** Từ vựng Văn Miếu — 12 từ × 4 bậc × 6 ngôn ngữ (bám bảng vocab van-mieu.md). */
export const vanMieuVocab = [
  // Bậc 1 — Tên gọi & biến thể
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Văn Miếu', phonetic: '/vɐn˧˧ miəw˧˥/', explanation: 'Miếu thờ Khổng Tử, nơi tôn vinh Nho học.' },
      en: { term: 'Temple of Literature', phonetic: 'ˈtɛmpəl əv ˈlɪtərətʃə', explanation: 'The temple honoring Confucius and the celebration of Confucian learning.' },
      zh: { term: '文庙', phonetic: 'wén miào', explanation: '供奉孔子、尊崇儒学的庙宇。' },
      ko: { term: '문묘', phonetic: 'munmyo', explanation: '공자를 모시고 유학을 기리는 사당입니다.' },
      ja: { term: '文廟', phonetic: 'bunbyō', explanation: '孔子を祀り儒学を尊ぶ廟です。' },
      fr: { term: 'Temple de la Littérature', phonetic: 'tɑ̃pl də la li.te.ʁa.tyʁ', explanation: "Le temple honorant Confucius et la célébration de l'étude confucéenne." },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Quốc Tử Giám', phonetic: '/kuək̚˧˥ tɨ˧˩ zaːm˧˥/', explanation: 'Trường đại học đầu tiên của Việt Nam, lập năm 1076.' },
      en: { term: 'Imperial Academy', phonetic: 'ɪmˈpɪəriəl əˈkædəmi', explanation: "Vietnam's first university, established in 1076." },
      zh: { term: '国子监', phonetic: 'guó zǐ jiàn', explanation: '越南第一所大学，建于1076年。' },
      ko: { term: '국자감', phonetic: 'gukjagam', explanation: '베트남 최초의 대학으로 1076년에 세워졌습니다.' },
      ja: { term: '国子監', phonetic: 'kokushikan', explanation: 'ベトナム最初の大学で、1076年に設けられました。' },
      fr: { term: 'Académie impériale', phonetic: 'a.ka.de.mi ɛ̃.pe.ʁjal', explanation: "La première université du Vietnam, fondée en 1076." },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Khuê Văn Các', phonetic: '/xʷe˧˧ vɐn˧˧ kaːk˧˥/', explanation: 'Biểu tượng của Hà Nội, in trên tờ 100.000 đồng.' },
      en: { term: 'Pavilion of the Constellation of Literature', phonetic: 'pəˈvɪliən əv ðə ˌkɒnstəˈleɪʃən əv ˈlɪtərətʃə', explanation: "Hanoi's symbol, printed on the 100,000-đồng banknote." },
      zh: { term: '奎文阁', phonetic: 'kuí wén gé', explanation: '河内的象征，印在10万越南盾纸币上。' },
      ko: { term: '규문각', phonetic: 'gyumungak', explanation: '하노이의 상징으로 10만 동 지폐에 새겨져 있습니다.' },
      ja: { term: '奎文閣', phonetic: 'keibunkaku', explanation: 'ハノイの象徴で、10万ドン紙幣に描かれています。' },
      fr: { term: 'Pavillon de la Constellation de la Littérature', phonetic: 'pa.vi.jɔ̃ də la kɔ̃s.tɛ.la.sjɔ̃ də la li.te.ʁa.tyʁ', explanation: 'Symbole de Hanoï, reproduit sur le billet de 100 000 đồng.' },
    },
  },

  // Bậc 2 — Công trình / vật thể kiến trúc
  {
    tier: 2,
    tier_label_vi: 'Công trình / vật thể kiến trúc',
    locales: {
      vi: { term: 'Bia đá', phonetic: '/ʔɓiə˧˧ ʔɗaː˧˥/', explanation: 'Tấm đá khắc chữ; ở đây là 82 bia tiến sĩ.' },
      en: { term: 'stone stele', phonetic: 'stəʊn ˈstiːli', explanation: 'A stone slab carved with text; here, the 82 doctoral steles.' },
      zh: { term: '石碑', phonetic: 'shí bēi', explanation: '刻字的石碑；此处指82块进士碑。' },
      ko: { term: '비석', phonetic: 'biseok', explanation: '글자를 새긴 돌비석. 여기서는 82기의 진사비를 가리킵니다.' },
      ja: { term: '石碑', phonetic: 'sekihi', explanation: '文字を刻んだ石碑。ここでは82基の進士碑。' },
      fr: { term: 'stèle de pierre', phonetic: 'stɛl də pjɛʁ', explanation: 'Plaque de pierre gravée ; ici, les 82 stèles des docteurs.' },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Công trình / vật thể kiến trúc',
    locales: {
      vi: { term: 'Rùa đội bia', phonetic: '/zuə˨˩ ʔɗoj˧˨ʔ ʔɓiə˧˧/', explanation: 'Tượng rùa đá đỡ bia; rùa tượng trưng cho sự trường thọ, nhẫn nại.' },
      en: { term: 'tortoise bearing the stele', phonetic: 'ˈtɔːtəs ˈbeərɪŋ ðə ˈstiːli', explanation: 'Stone tortoise bearing the stele; the tortoise symbolizes longevity and patience.' },
      zh: { term: '龟驮碑', phonetic: 'guī tuó bēi', explanation: '驮碑的石龟；龟象征长寿与坚忍。' },
      ko: { term: '거북이 등에 얹힌 비석', phonetic: 'geobugi deunge eonchin biseok', explanation: '비석을 등에 얹은 거북이. 거북은 장수와 인내를 상징합니다.' },
      ja: { term: '亀が背負う石碑', phonetic: 'kame ga seou sekihi', explanation: '石碑を背負う石亀。亀は長寿と忍耐を象徴します。' },
      fr: { term: 'tortue portant la stèle', phonetic: 'tɔʁ.ty pɔʁ.tɑ̃ la stɛl', explanation: 'Tortue de pierre portant la stèle ; la tortue symbolise la longévité et la patience.' },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Công trình / vật thể kiến trúc',
    locales: {
      vi: { term: 'Giếng Thiên Quang', phonetic: '/ziəŋ˧˥ tʰiən˧˧ kʷaːŋ˧˧/', explanation: 'Giếng vuông giữa khu bia tiến sĩ, thanh tao và biểu tượng.' },
      en: { term: 'Well of Heavenly Light', phonetic: 'wɛl əv ˈhɛvnli laɪt', explanation: 'A square well at the center of the doctoral steles, elegant and symbolic.' },
      zh: { term: '天光井', phonetic: 'tiān guāng jǐng', explanation: '进士碑区中央的方形井，清雅而富有象征意义。' },
      ko: { term: '천광정', phonetic: 'cheon-gwang-jeong', explanation: '진사비 구역 한가운데 있는 사각 우물로, 청아하고 상징적입니다.' },
      ja: { term: '天光井', phonetic: 'tenkō sei', explanation: '進士碑の中央にある正方形の井戸。端麗で象徴的です。' },
      fr: { term: 'puits de la Lumière céleste', phonetic: 'pɥi də la ly.mjɛʁ se.lɛst', explanation: "Puits carré au centre des stèles des docteurs, élégant et symbolique." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Công trình / vật thể kiến trúc',
    locales: {
      vi: { term: 'Khu Thái học', phonetic: '/xʷu˧˧ tʰaːj˧˥ hawk˨˩/', explanation: 'Khu dạy học của Quốc Tử Giám, nay là nơi trưng bày.' },
      en: { term: 'Great Study quarter', phonetic: 'ɡreɪt ˈstʌdi ˈkwɔːtə', explanation: "The teaching quarter of the Imperial Academy, now an exhibition space." },
      zh: { term: '太学区', phonetic: 'tài xué qū', explanation: '国子监的教学区，现为陈列展示之所。' },
      ko: { term: '태학 구역', phonetic: 'taehak guyeok', explanation: '국자감의 교육 구역으로, 지금은 전시 공간입니다.' },
      ja: { term: '大学区', phonetic: 'daigakku', explanation: '国子監の教学の区画で、現在は展示の場となっています。' },
      fr: { term: 'quartier Thái Học', phonetic: 'kaʁ.tje tʰaːj hawk', explanation: 'Le quartier d\'enseignement de l\'Académie impériale, désormais un espace d\'exposition.' },
    },
  },

  // Bậc 3 — Động từ / hoạt động
  {
    tier: 3,
    tier_label_vi: 'Động từ / hoạt động',
    locales: {
      vi: { term: 'Khắc bia tiến sĩ', phonetic: '/xak̚˧˥ ʔɓiə˧˧ tiən˧˥ siʔ˧˥/', explanation: 'Ghi khắc tên người đỗ tiến sĩ lên đá để lưu danh muôn đời.' },
      en: { term: 'to carve doctoral steles', phonetic: 'tə kɑːv ˈdɒktərəl ˈstiːliz', explanation: 'Carving the names of successful candidates into stone to honor them for posterity.' },
      zh: { term: '刻进士碑', phonetic: 'kè jìnshì bēi', explanation: '将及第进士之名刻于石上，流芳百世。' },
      ko: { term: '진사비를 새기다', phonetic: 'jinsabireul saegida', explanation: '진사 합격자들의 이름을 돌에 새겨 후세에 길이 남기는 일입니다.' },
      ja: { term: '進士碑を刻む', phonetic: 'shinshihi o kizamu', explanation: '及第者の名を石に刻み、末永く讃えることです。' },
      fr: { term: 'graver les stèles des docteurs', phonetic: 'ɡʁa.ve le stɛl de dɔk.tœʁ', explanation: "Graver les noms des lauréats dans la pierre pour les honorer à jamais." },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / hoạt động',
    locales: {
      vi: { term: 'Chiêm bái', phonetic: '/ciəm˧˧ ʔɓaːj˧˥/', explanation: 'Thăm viếng, bày tỏ lòng kính với bậc tiền nhân.' },
      en: { term: 'to pay homage', phonetic: 'tə peɪ ˈhɒmɪdʒ', explanation: 'Visiting and showing reverence to those who came before.' },
      zh: { term: '瞻拜', phonetic: 'zhān bài', explanation: '瞻仰拜谒，表达对先贤的敬意。' },
      ko: { term: '참배하다', phonetic: 'chambaeda', explanation: '선현을 찾아가 존경을 표하는 일입니다.' },
      ja: { term: '参拝する', phonetic: 'sanpai suru', explanation: '先人を訪ねて敬意を表すことです。' },
      fr: { term: 'se recueillir', phonetic: 'sə ʁə.kœ.jiʁ', explanation: 'Visiter et témoigner son respect aux prédécesseurs.' },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / hoạt động',
    locales: {
      vi: { term: 'Tế lễ', phonetic: '/te˧˥ leʔ˧˥/', explanation: 'Nghi lễ tưởng niệm và cúng tế tổ chức tại di tích.' },
      en: { term: 'to perform a ritual', phonetic: 'tə pəˈfɔːm ə ˈrɪtʃuəl', explanation: 'Ceremonies of commemoration and offerings held at the site.' },
      zh: { term: '祭祀', phonetic: 'jì sì', explanation: '在古迹举行的纪念与祭奠仪式。' },
      ko: { term: '제례를 지내다', phonetic: 'jeryereul jinaeda', explanation: '유적지에서 열리는 추모와 제사 의례입니다.' },
      ja: { term: '祭祀を行う', phonetic: 'saishi o okonau', explanation: '史跡で行われる追悼と供えの儀式です。' },
      fr: { term: 'accomplir un rite', phonetic: 'a.kɔ̃.pliʁ œ̃ ʁit', explanation: 'Rites de commémoration et d\'offrande célébrés sur le site.' },
    },
  },

  // Bậc 4 — Thuật ngữ văn hóa
  {
    tier: 4,
    tier_label_vi: 'Thuật ngữ văn hóa',
    locales: {
      vi: { term: 'Tiến sĩ', phonetic: '/tiən˧˥ siʔ˧˥/', explanation: 'Học vị cao nhất trong khoa cử Nho học thời phong kiến.' },
      en: { term: 'Doctor (degree)', phonetic: 'ˈdɒktə dɪˈɡriː', explanation: 'The highest degree in the Confucian examination system of feudal times.' },
      zh: { term: '进士', phonetic: 'jìnshì', explanation: '封建时代科举儒学中最高的学位。' },
      ko: { term: '진사', phonetic: 'jinsa', explanation: '봉건 시대 유학 과거제에서 가장 높은 학위입니다.' },
      ja: { term: '進士', phonetic: 'shinshi', explanation: '封建時代の科挙における最高の学位です。' },
      fr: { term: 'docteur (ès lettres)', phonetic: 'dɔk.tœʁ ɛs lɛtʁ', explanation: 'Le plus haut grade du système d\'examens confucéens de l\'époque féodale.' },
    },
  },
  {
    tier: 4,
    tier_label_vi: 'Thuật ngữ văn hóa',
    locales: {
      vi: { term: 'Khoa cử Nho học', phonetic: '/xʷaː˧˧ kɨ˧˩ ɲɔ˧˧ hawk˨˩/', explanation: 'Chế độ thi cử tuyển chọn nhân tài dưới thời phong kiến.' },
      en: { term: 'Confucian examination system', phonetic: 'kənˈfjuːʃən ɪɡˌzæmɪˈneɪʃən ˈsɪstəm', explanation: 'The examination system used to select talent under the feudal dynasties.' },
      zh: { term: '科举', phonetic: 'kē jǔ', explanation: '封建时代选拔人才的科举考试制度。' },
      ko: { term: '과거 시험', phonetic: 'gwageo siheom', explanation: '봉건 시대 인재를 선발하던 과거 시험 제도입니다.' },
      ja: { term: '科挙', phonetic: 'kakyo', explanation: '封建王朝時代に人材を選抜するための科挙制度です。' },
      fr: { term: 'système des examens confucéens', phonetic: 'sis.tɛm de ɛɡ.za.mɛ̃ kɔ̃.fy.se.ɛ̃', explanation: "Le système d'examens servant à sélectionner les talents sous les dynasties féodales." },
    },
  },
];
