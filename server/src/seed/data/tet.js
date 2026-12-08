/**
 * Seed content — mục TẾT NGUYÊN ĐÁN (Văn hóa / Lễ hội truyền thống)
 * Nguồn: docs/content-drafts/items/tet.md (bản nháp chờ review).
 * Ghi chú phiên âm: vi/IPA · zh/Pinyin · ja/Romaji lấy từ draft; en/fr (IPA) và ko
 * (romanization) không có trong draft được điền chuẩn tối thiểu theo mẫu pho.js — chờ review.
 */
export const tetItem = {
  slug: 'tet',
  category: 'culture',
  subgroup_key: 'traditional_festival',
  subgroup_label_vi: 'Lễ hội truyền thống',
  tags: 'lễ hội truyền thống · năm mới · sum vầy',
  image_url: '/images/tet.jpg',
  sort_order: 2,
  locales: {
    vi: {
      name: 'Tết Nguyên Đán',
      phonetic: '/tet̚˧˥ ŋwiən˧˧ ʔɗaːn˧˥/',
      article:
        'Tết Nguyên Đán — thường gọi tắt là Tết — là dịp lễ lớn nhất và thiêng liêng nhất trong năm của người Việt. ' +
        'Đó là thời khắc cả gia đình sum vầy, tạm gác công việc để đón năm mới, bày tỏ lòng biết ơn tổ tiên và cầu mong một năm an lành, may mắn.\n\n' +
        'Tết diễn ra theo âm lịch, bắt đầu từ mồng một tháng Giêng, tùy năm rơi vào cuối tháng Một hoặc tháng Hai dương lịch. ' +
        'Tục lệ Tết bắt nguồn từ nền văn minh nông nghiệp lúa nước: mùa xuân đến, cây cối đâm chồi, người nông dân nghỉ ngơi sau một vụ mùa và hướng về cội nguồn. ' +
        'Tết còn mang tinh thần "uống nước nhớ nguồn", thể hiện qua tục cúng ông Táo, dọn nhà, gói bánh chưng và cúng giao thừa.\n\n' +
        'Không khí Tết gắn với sắc đỏ và sắc xuân: câu đối đỏ, phong bao lì xì đỏ, cành đào miền Bắc, mai vàng miền Nam và cây quất trĩu quả. ' +
        'Mâm cỗ Tết không thể thiếu bánh chưng xanh và bánh tét, dưa hành, củ kiệu cùng thịt mỡ. ' +
        'Người Việt tin rằng người "xông đất" đầu năm quyết định vận may của cả nhà; ai cũng cố nói lời hay, làm việc tốt trong những ngày đầu xuân. ' +
        'Tết là lúc lòng nhân ái và sự gắn kết gia đình được nhân lên.\n\n' +
        'Hãy kể theo trình tự thời gian: rằm tháng Chạp dọn dẹp, 23 tháng Chạp cúng ông Táo, ba mươi Tết gói bánh và cúng giao thừa, mồng Một chúc Tết và lì xì. ' +
        'Nhấn mạnh ý nghĩa "sum vầy" — điều khiến Tết khác biệt với chuyện chỉ ăn uống. ' +
        'Nếu khách nước ngoài muốn trải nghiệm, gợi ý mặc áo dài, nhận lì xì và thử gói bánh chưng. ' +
        'Kết bằng một câu: "Tết không chỉ là ngày nghỉ — đó là ngày trái tim người Việt hướng về gia đình."',
    },
  },
};

/** Bản dịch bài viết theo ngôn ngữ (en/zh/ko/ja/fr). Lang vi đã ở tetItem.locales.vi. */
export const tetArticleLocales = {
  en: {
    name: 'Lunar New Year',
    phonetic: 'Tết Nguyên Đán',
    article:
      'Tết Nguyên Đán — usually shortened to Tết — is the most important and sacred festival of the year for Vietnamese people. ' +
      'It is a time when families reunite, pause their work to welcome the new year, pay gratitude to their ancestors, and wish for a peaceful and lucky year ahead.\n\n' +
      'Tết follows the lunar calendar, beginning on the first day of the first lunar month, which falls in late January or February. ' +
      "The festival's customs grow out of a wet-rice agricultural civilization: spring arrives, plants sprout, and farmers rest after the harvest while turning back to their roots. " +
      'Tết also carries the spirit of "remembering one\'s source," seen in the rituals of sending off the Kitchen God, cleaning the house, wrapping bánh chưng, and the New Year\'s Eve offering.\n\n' +
      'The festive mood is tied to the color red and the spirit of spring: red couplets, red lucky-money envelopes, peach blossoms in the north, yellow ochna blooms in the south, and kumquat trees heavy with fruit. ' +
      'The Tết tray cannot be without green bánh chưng and bánh tét, pickled scallions and shallots, and fatty pork. ' +
      'Vietnamese believe that the first visitor of the new year determines the family\'s fortune, so everyone strives to speak and act kindly in the first days of spring. Tết multiplies compassion and family bonds.\n\n' +
      'When introducing Tết, tell the story in sequence: cleaning the house from mid-lunar-December, sending off the Kitchen God on the 23rd, wrapping cakes and performing the New Year\'s Eve offering on the 30th, then exchanging wishes and giving lucky money on the first day. ' +
      'Emphasize "reunion" — what makes Tết different from mere feasting. ' +
      'For foreign guests who want the experience, suggest wearing áo dài, receiving lucky money, and trying their hand at wrapping bánh chưng. ' +
      'A closing line: "Tết is not just a holiday — it is the day Vietnamese hearts turn toward family."',
  },
  zh: {
    name: '春节',
    phonetic: 'chūn jié',
    article:
      '春节（通常简称"节"）是越南一年中最隆重、最神圣的节日。那是全家人团圆、暂别工作迎接新年的时刻，向祖先表达感恩，并祈愿新的一年平安顺遂。\n\n' +
      '春节按农历计算，从正月初一开始，公历通常在每年一月下旬或二月。春节习俗源自稻作农业文明：春天到来，万物生长，农民在收成后休养生息，同时回望自己的根源。' +
      '春节也承载着"饮水思源"的精神，体现在祭灶神、大扫除、包粽子和除夕祭祖等习俗中。\n\n' +
      '节日气氛与红色和春意紧密相连：红对联、红包、北方的桃花、南方的金盏花、挂满果实的金橘树。' +
      '年饭少不了绿色方形粽和圆柱粽、腌葱头、腌大蒜和肥肉。' +
      '越南人相信新年第一位登门客人决定全家一年的运气，因此人人都尽量在新春多说好话、多做好事。春节让仁爱之心与家庭纽带更加深厚。\n\n' +
      '介绍春节时，请按时间顺序讲述：腊月中旬开始大扫除，腊月二十三祭灶神，三十包粽子并举行除夕祭祖，正月初一拜年、发红包。' +
      '强调"团圆"这一内涵——这正是春节不同于单纯吃喝之处。' +
      '若外国客人想体验，不妨建议穿奥黛、收红包并尝试包粽子。' +
      '一句收尾："春节不只是假日——那是越南人的心回归家庭的日子。"',
  },
  ko: {
    name: '구정',
    phonetic: 'gujeong',
    article:
      '구정(베트남식 설, Tết Nguyên Đán)은 베트남에서 일 년 중 가장 크고 신성한 명절입니다. 가족이 모두 모여 일상을 멈추고 새해를 맞이하며, 조상에게 감사를 드리고 평안과 행운을 기원하는 시간입니다.\n\n' +
      '구정은 음력을 따르며, 음력 1월 1일부터 시작합니다. 양력으로는 보통 1월 하순이나 2월에 해당합니다. 명절 풍습은 벼농사 문명에서 비롯되었습니다. 봄이 오고 식물이 돋아나면 농부들은 수확을 마치고 휴식을 취하며 뿌리를 돌아봅니다. ' +
      "구정은 또한 '물을 마실 때 근원을 생각한다'는 정신을 담고 있어, 조왕신을 보내는 의식, 대청소, 반짱(쌀떡) 싸기, 제야 제사 등으로 나타납니다.\n\n" +
      '명절 분위기는 붉은색과 봄의 기운으로 가득합니다. 붉은 대련, 세뱃돈 붉은 봉투, 북부의 복숭아꽃, 남부의 노란 매화, 주렁주렁 열린 금귤나무가 그 상징입니다. ' +
      '명절 상에 빠질 수 없는 것은 초록색 네모 쌀떡(반짱)과 원통 쌀떡(반뗏), 절인 파와 마늘, 돼지고기입니다. ' +
      '베트남 사람들은 새해 첫 방문객이 일 년의 운을 좌우한다고 믿어, 누구나 새해 첫머리에 좋은 말을 하고 좋은 일을 하려고 노력합니다. 구정은 이웃 사랑과 가족의 유대를 더욱 깊게 만듭니다.\n\n' +
      '구정을 소개할 때는 시간 순서로 이야기하세요. 음력 섣달 중순부터 대청소, 23일에는 조왕신을 보내는 의식, 30일에는 떡을 싸고 제야 제사를 지내며, 1월 1일에는 새해 인사를 나누고 세뱃돈을 줍니다. ' +
      "'가족이 모이는 것'이라는 의미를 강조하세요. 그것이 구정을 단순한 먹을거리와 다르게 만듭니다. " +
      '외국인 손님이 직접 체험하고 싶어 한다면 아오자이를 입고, 세뱃돈을 받고, 떡 싸기를 시도해 보라고 제안하세요. ' +
      '마무리 한마디: "구정은 단순한 휴일이 아니라, 베트남 사람들의 마음이 가족을 향하는 날입니다."',
  },
  ja: {
    name: '旧正月（テト）',
    phonetic: 'kyū shōgatsu',
    article:
      'テト(旧正月)は、ベトナムで一年で最も大きく、最も神聖な祝祭です。家族が一堂に会し、仕事を離れて新年を迎え、先祖に感謝を捧げ、平穏で幸運な一年を祈る時です。\n\n' +
      'テトは旧暦に従い、旧暦1月1日から始まります。新暦では通常、1月下旬から2月にあたります。祭りの習慣は稲作文明に根ざしています。春が来て草木が芽吹くと、農民は収穫を終えて休息し、源を振り返ります。' +
      'テトはまた「水を飲むとき、源を思う」という精神を宿しており、かまどの神を送る儀式、大掃除、ちまきを包むこと、除夜の供えなどに表れています。\n\n' +
      '祭りの雰囲気は赤色と春の気配に満ちています。赤い対聯、お年玉の赤い袋、北の桃の花、南の黄色い梅の花、実をたわわにつけた金柑の木がその象徴です。' +
      '年越しの膳に欠かせないのは、緑の四角いちまき(バインチュン)と円筒形のちまき(バインテット)、塩漬けのネギとエシャロット、脂ののった豚肉です。' +
      'ベトナム人は、新年に最初に訪れる客が一家の一年の運を決めると信じ、誰もが新春の間は良い言葉を使い、良い行いをしようと心がけます。テトは人への思いやりと家族の絆を一層強くします。\n\n' +
      'テトを紹介するときは、時間の順に語りましょう。旧暦12月中旬からの大掃除、23日のかまどの神を送る儀式、30日のちまき包みと除夜の供え、そして1月1日の新年の挨拶とお年玉。' +
      '強調すべきは「家族の団欒」という意味合いです。それがテトをただの食べ物の祝いと違うものにしています。' +
      '外国の客人が体験したがるなら、アオザイを着て、お年玉をもらい、ちまき包みに挑戦することを勧めましょう。' +
      '締めの言葉を一つ。「テトはただの休日ではありません。それはベトナム人の心が家族へと向かう日なのです。」',
  },
  fr: {
    name: 'Nouvel An lunaire',
    phonetic: 'Tết Nguyên Đán',
    article:
      'Le Tết Nguyên Đán — souvent abrégé en Tết — est la fête la plus importante et la plus sacrée de l\'année pour les Vietnamiens. ' +
      "C'est le moment où les familles se rassemblent, suspendent le travail pour accueillir l'année nouvelle, rendent hommage aux ancêtres et souhaitent une année paisible et prospère.\n\n" +
      'Le Tết suit le calendrier lunaire et commence au premier jour du premier mois lunaire, tombant fin janvier ou en février. ' +
      "Les coutumes de la fête naissent d'une civilisation agricole du riz : le printemps vient, les plantes bourgeonnent, le paysan se repose après la moisson et se tourne vers ses racines. " +
      'Le Tết porte aussi l\'esprit « se souvenir de sa source », visible dans les rites d\'envoi du dieu de l\'âtre, le grand ménage, l\'emballage du bánh chưng et l\'offrande de la Saint-Sylvestre.\n\n' +
      'L\'ambiance de la fête tient à la couleur rouge et au souffle du printemps : distiques rouges, enveloppes rouges d\'étrennes, fleur de pêcher au Nord, ochna jaune au Sud et kumquat chargé de fruits. ' +
      'Le plateau de Tết ne se conçoit pas sans le bánh chưng carré, le bánh tét cylindrique, les oignons et échalotes confits, et le porc gras. ' +
      'Les Vietnamiens croient que le premier visiteur de l\'année détermine la fortune du foyer ; chacun s\'efforce donc de bien dire et de bien faire au début du printemps. Le Tết multiplie la bienveillance et les liens familiaux.\n\n' +
      'Pour présenter le Tết, racontez-le dans l\'ordre du temps : le grand ménage dès la mi-décembre lunaire, l\'envoi du dieu de l\'âtre le 23, l\'emballage des gâteaux et l\'offrande du réveillon le 30, puis les vœux et les étrennes le premier jour. ' +
      'Mettez l\'accent sur la « réunion familiale » — ce qui distingue le Tết d\'un simple festin. ' +
      'Pour un invité étranger désireux d\'en faire l\'expérience, proposez de porter le áo dài, de recevoir des étrennes et de tenter d\'envelopper un bánh chưng. ' +
      'Une phrase de conclusion : « Le Tết n\'est pas un simple congé — c\'est le jour où le cœur des Vietnamiens se tourne vers la famille. »',
  },
};

/** Từ vựng Tết — 12 từ × 4 bậc × 6 ngôn ngữ (bám bảng vocab tet.md). */
export const tetVocab = [
  // Bậc 1 — Tên gọi & biến thể
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Tết Nguyên Đán', phonetic: '/tet̚˧˥ ŋwiən˧˧ ʔɗaːn˧˥/', explanation: 'Dịp lễ lớn nhất trong năm, mở đầu năm mới theo âm lịch.' },
      en: { term: 'Lunar New Year', phonetic: 'ˈluːnə njuː jɪə', explanation: "The biggest festival of the year, marking the start of the new year by the lunar calendar." },
      zh: { term: '春节', phonetic: 'chūn jié', explanation: '一年中最盛大的节日，标志着农历新年的开始。' },
      ko: { term: '구정 / 베트남 설', phonetic: 'gujeong / betunam seol', explanation: '한 해의 시작을 알리는 가장 큰 명절입니다.' },
      ja: { term: '旧正月 / テト', phonetic: 'kyū shōgatsu / teto', explanation: '一年で最も大きな行事。旧暦による新年の始まりです。' },
      fr: { term: 'Nouvel An lunaire', phonetic: 'nu.vɛl ɑ̃ ly.nɛʁ', explanation: 'La plus grande fête de l\'année, marquant le début de l\'année selon le calendrier lunaire.' },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Giao thừa', phonetic: '/z̞aːw˧˧ tʰɨə˨˩/', explanation: 'Thời khắc chuyển giao năm cũ sang năm mới.' },
      en: { term: "New Year's Eve", phonetic: 'njuː jɪəz iːv', explanation: 'The moment when the old year gives way to the new year.' },
      zh: { term: '除夕', phonetic: 'chú xī', explanation: '旧年过渡到新年的时刻。' },
      ko: { term: '제야 / 그믐밤', phonetic: 'jeya / geumeumbam', explanation: '묵은 해가 새해로 넘어가는 순간입니다.' },
      ja: { term: '大晦日', phonetic: 'ōmisoka', explanation: '旧年から新年へと移る瞬間です。' },
      fr: { term: "réveillon du Nouvel An", phonetic: 'ʁe.vɛ.jɔ̃ dy nu.vɛl ɑ̃', explanation: "Le moment où l'année ancienne cède la place à la nouvelle." },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Mồng Một', phonetic: '/moŋ˨˩ mot̚˧˥/', explanation: 'Ngày đầu tiên của năm mới, ngày chúc Tết và lì xì.' },
      en: { term: 'the first day', phonetic: 'ðə fɜːst deɪ', explanation: 'The first day of the new year, when wishes are exchanged and lucky money is given.' },
      zh: { term: '初一', phonetic: 'chū yī', explanation: '新年的第一天，拜年、发红包的日子。' },
      ko: { term: '설날', phonetic: 'seollal', explanation: '새해 첫날로, 새해 인사와 세뱃돈을 나누는 날입니다.' },
      ja: { term: '元日', phonetic: 'ganjitsu', explanation: '新年の最初の日。新年の挨拶とお年玉の日です。' },
      fr: { term: "premier jour de l'an", phonetic: 'pʁə.mje ʒuʁ də lɑ̃', explanation: "Le premier jour de l'année, jour des vœux et des étrennes." },
    },
  },

  // Bậc 2 — Nguyên liệu / vật phẩm
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / vật phẩm',
    locales: {
      vi: { term: 'Bánh chưng', phonetic: '/ʔɓajŋ̟˧˥ cɨŋ˧˧/', explanation: 'Bánh gói lá dong, hình vuông, tượng trưng cho Đất; gói bánh là nét văn hóa Tết.' },
      en: { term: 'square sticky rice cake', phonetic: 'skweə ˈstɪki raɪs keɪk', explanation: "A square cake wrapped in dong leaves, symbolizing the Earth; wrapping it is a Tết tradition." },
      zh: { term: '方形粽', phonetic: 'fāngxíng zòng', explanation: '用柊叶包裹的方形糯米糕，象征大地；包粽子是春节的文化习俗。' },
      ko: { term: '정사각형 쌀떡', phonetic: 'jeongsagakhyeong ssaltteok', explanation: '잎에 싼 사각형 찹쌀떡으로 땅을 상징합니다. 떡을 싸는 것이 구정 문화입니다.' },
      ja: { term: '方形のちまき', phonetic: 'hōgata no chimaki', explanation: 'ドンの葉で包んだ四角い餅米の餅。大地を象徴し、包むことがテトの文化です。' },
      fr: { term: 'bánh chưng (gâteau de riz carré)', phonetic: 'baɲ tɕɨŋ ɡa.to də ʁi ka.ʁe', explanation: "Gâteau carré enveloppé de feuilles de dong, symbolisant la Terre ; son emballage est une tradition du Tết." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / vật phẩm',
    locales: {
      vi: { term: 'Bánh tét', phonetic: '/ʔɓajŋ̟˧˥ tet̚˧˥/', explanation: 'Bánh đặc trưng miền Nam, hình trụ, tượng trưng cho Trời.' },
      en: { term: 'cylindrical sticky rice cake', phonetic: 'sɪˈlɪndrɪkəl ˈstɪki raɪs keɪk', explanation: 'A cylindrical cake typical of southern Vietnam, symbolizing the Sky.' },
      zh: { term: '圆柱粽', phonetic: 'yuánzhù zòng', explanation: '越南南方的特色糕点，圆柱形，象征天。' },
      ko: { term: '원통형 쌀떡', phonetic: 'wontonghyeong ssaltteok', explanation: '남부 지방의 대표 떡으로 원통 모양이며 하늘을 상징합니다.' },
      ja: { term: '円筒形のちまき', phonetic: 'entōkei no chimaki', explanation: '南部の名物で、円筒形。天を象徴します。' },
      fr: { term: 'bánh tét (gâteau de riz cylindrique)', phonetic: 'baɲ tɛt ɡa.to də ʁi si.lɛ̃d.ʁik', explanation: "Gâteau typique du Sud, de forme cylindrique, symbolisant le Ciel." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / vật phẩm',
    locales: {
      vi: { term: 'Đào · mai · quất', phonetic: '/ʔɗaːw˨˩ · maːj˧˧ · kwət̚˧˥/', explanation: 'Cây cảnh ngày Tết: đào Bắc, mai Nam, quất tượng trưng tài lộc sum vầy.' },
      en: { term: 'peach, ochna, kumquat', phonetic: 'piːtʃ ɒknə ˈkʌmkwɒt', explanation: 'Tết plants: peach blossom in the north, ochna in the south, kumquat symbolizing prosperity.' },
      zh: { term: '桃花 · 梅花 · 金橘', phonetic: 'táo huā · méi huā · jīn jú', explanation: '春节花卉：北方桃花、南方梅花、金橘象征财运与团圆。' },
      ko: { term: '복숭아꽃 · 매화 · 금귤', phonetic: 'boksungakkot · maehwa · geumgyul', explanation: '구정 식물: 북부는 복숭아꽃, 남부는 매화, 금귤은 재물과 화합을 상징합니다.' },
      ja: { term: '桃 · 梅 · 金柑', phonetic: 'momo · ume · kinkan', explanation: 'テトの飾り花: 北は桃、南は梅。金柑は富と団欒の象徴です。' },
      fr: { term: 'pêcher · ochna · kumquat', phonetic: 'pe.ʃe ɔk.na kum.kwat', explanation: 'Plantes du Tết : pêcher au Nord, ochna au Sud, kumquat symbolisant prospérité et réunion.' },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / vật phẩm',
    locales: {
      vi: { term: 'Lì xì', phonetic: '/li˨˩ si˨˩/', explanation: 'Tiền mừng tuổi đựng trong bao đỏ, người lớn trao cho trẻ và người già.' },
      en: { term: 'lucky money (red envelope)', phonetic: 'ˈlʌki ˈmʌni rɛd ˈɛnvələʊp', explanation: 'Money given in red envelopes by elders to children and the elderly.' },
      zh: { term: '压岁钱', phonetic: 'yā suì qián', explanation: '装在红包里、长辈给晚辈和老人的压岁钱。' },
      ko: { term: '세뱃돈', phonetic: 'sebaetdon', explanation: '어른이 아이들과 어르신에게 주는 돈으로, 붉은 봉투에 담습니다.' },
      ja: { term: 'お年玉', phonetic: 'otoshidama', explanation: '赤い袋に入れて年長者が子どもや年配者に贈るお金です。' },
      fr: { term: 'étrennes (enveloppe rouge)', phonetic: 'e.tʁɛn ɑ̃v.lɔp ʁuʒ', explanation: "Argent donné dans une enveloppe rouge par les aînés aux enfants et aux anciens." },
    },
  },

  // Bậc 3 — Động từ / đặc tính chế biến
  {
    tier: 3,
    tier_label_vi: 'Động từ / nghi thức',
    locales: {
      vi: { term: 'Cúng ông Táo', phonetic: '/kuŋ˧˥ ʔoŋ˧˧ taːw˧˥/', explanation: 'Ngày 23 tháng Chạp, tiễn ông Táo về trời báo cáo.' },
      en: { term: 'to send off the Kitchen God', phonetic: 'tə sɛnd ɒf ðə ˈkɪtʃɪn ɡɒd', explanation: 'On the 23rd of the twelfth lunar month, seeing off the Kitchen God to report to heaven.' },
      zh: { term: '祭灶神', phonetic: 'jì zào shén', explanation: '腊月二十三送灶神上天汇报。' },
      ko: { term: '조왕신에게 제사 지내다', phonetic: 'jowangshinege jesa jinaeda', explanation: '음력 12월 23일에 부엌신을 하늘로 보내는 의식입니다.' },
      ja: { term: 'かまどの神を送る', phonetic: 'kamado no kami o okuru', explanation: '旧暦12月23日に、かまどの神を天へ送り出す儀式です。' },
      fr: { term: "honorer le dieu de l'âtre", phonetic: 'ɔ.nɔ.ʁe lə djø də lɑtʁ', explanation: 'Le 23 du douzième mois lunaire, renvoyer le dieu de l\'âtre pour qu\'il fasse son rapport au ciel.' },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / nghi thức',
    locales: {
      vi: { term: 'Gói bánh chưng', phonetic: '/ɣɔj˧˥ ʔɓajŋ̟˧˥ cɨŋ˧˧/', explanation: 'Cả gia đình quây quần gói bánh bên nồi lửa đêm giao thừa.' },
      en: { term: 'to wrap bánh chưng', phonetic: 'tə ræp baɲ tɕɨŋ', explanation: 'The whole family gathers to wrap cakes by the fire on New Year\'s Eve.' },
      zh: { term: '包粽子', phonetic: 'bāo zòngzi', explanation: '除夕夜全家围坐炉边包粽子。' },
      ko: { term: '떡을 싸다', phonetic: 'tteogeul ssada', explanation: '제야의 밤, 온 가족이 불가에 모여 떡을 싸는 일입니다.' },
      ja: { term: 'ちまきを包む', phonetic: 'chimaki o tsutsumu', explanation: '除夜、家族全員が火のそばに集まりちまきを包むことです。' },
      fr: { term: 'envelopper le bánh chưng', phonetic: 'ɑ̃v.lɔ.pe lə baɲ tɕɨŋ', explanation: "Toute la famille se réunit pour envelopper les gâteaux au coin du feu la nuit du réveillon." },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / nghi thức',
    locales: {
      vi: { term: 'Chúc Tết', phonetic: '/cuːk̚˧˥ tet̚˧˥/', explanation: 'Lời chúc sức khỏe, tài lộc, an khang đầu năm.' },
      en: { term: 'to give New Year wishes', phonetic: 'tə ɡɪv njuː jɪə ˈwɪʃɪz', explanation: 'Wishes for health, prosperity and peace at the start of the year.' },
      zh: { term: '拜年', phonetic: 'bài nián', explanation: '新年伊始祝愿健康、财运与安康。' },
      ko: { term: '새해 인사를 드리다', phonetic: 'saehae insareul deurida', explanation: '새해 첫머리에 건강과 재물, 평안을 기원하는 인사입니다.' },
      ja: { term: '新年の挨拶をする', phonetic: 'shinnen no aisatsu o suru', explanation: '新年に健康や豊かさ、平安を願う挨拶です。' },
      fr: { term: 'souhaiter la bonne année', phonetic: 'su.ɛ.te la bɔn a.ne', explanation: "Vœux de santé, de prospérité et de paix au début de l'année." },
    },
  },

  // Bậc 4 — Thuật ngữ văn hóa
  {
    tier: 4,
    tier_label_vi: 'Thuật ngữ văn hóa',
    locales: {
      vi: { term: 'Xông đất', phonetic: '/səwŋ˧˧ ʔɗət̚˧˥/', explanation: 'Người đầu tiên bước vào nhà được tin là quyết định may mắn cả năm.' },
      en: { term: 'first-footing', phonetic: 'fɜːst ˈfʊtɪŋ', explanation: 'The first visitor to the house is believed to decide the family\'s fortune for the year.' },
      zh: { term: '迎头客', phonetic: 'yíng tóu kè', explanation: '人们相信第一位登门客人决定全家一年的运气。' },
      ko: { term: '새해 첫 방문객 맞이', phonetic: 'saehae cheot bangmunjaek maji', explanation: '새해 첫 방문객이 일 년의 운을 좌우한다고 믿는 풍습입니다.' },
      ja: { term: '新年の初来客', phonetic: 'shinnen no hatsuraikyaku', explanation: '新年の最初の来客が一家の一年の運を決めると信じられています。' },
      fr: { term: "premier visiteur de l'année", phonetic: 'pʁə.mje vi.zi.tœʁ də la.ne', explanation: "Le premier visiteur de l'année est réputé décider de la fortune du foyer." },
    },
  },
  {
    tier: 4,
    tier_label_vi: 'Thuật ngữ văn hóa',
    locales: {
      vi: { term: 'Câu đối đỏ', phonetic: '/kəw˧˧ ʔɗoj˧˥ ʔɗɔ˧˩/', explanation: 'Hai câu chữ vàng trên nền đỏ dán hai bên cửa, mang lời chúc tốt lành.' },
      en: { term: 'red couplets', phonetic: 'rɛd ˈkʌplɪts', explanation: 'Two lines of golden characters on red paper pasted on either side of the door, bearing good wishes.' },
      zh: { term: '红对联', phonetic: 'hóng duìlián', explanation: '贴在门两侧、红纸金字的两句话，承载美好祝愿。' },
      ko: { term: '붉은 대련', phonetic: 'bulgeun daeryeon', explanation: '붉은 종이에 금색 글씨로 써서 문 양쪽에 붙이는 좋은 소망의 글입니다.' },
      ja: { term: '赤い対聯', phonetic: 'akai tairin', explanation: '門の両脇に貼る赤地に金文字の対句で、良い願いを込めます。' },
      fr: { term: 'distiques rouges', phonetic: 'dis.tik ʁuʒ', explanation: 'Deux vers en caractères dorés sur papier rouge affichés de part et d\'autre de la porte, porteurs de vœux.' },
    },
  },
];
