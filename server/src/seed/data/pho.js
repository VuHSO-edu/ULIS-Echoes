/**
 * Seed content — mục PHỞ (Ẩm thực / Món truyền thống)
 * Nguồn: docs/content-drafts/items/pho.md (bản nháp đã chốt tone, chờ review chi tiết).
 */
export const phoItem = {
  slug: 'pho',
  category: 'cuisine',
  subgroup_key: 'traditional_dish',
  subgroup_label_vi: 'Món truyền thống',
  tags: 'món truyền thống · ăn sáng · nước dùng',
  image_url: '/images/pho.jpg',
  sort_order: 1,
  locales: {
    vi: {
      name: 'Phở',
      phonetic: '/fɤː˧˩/',
      article:
        'Phở là món ăn truyền thống nổi tiếng nhất của Việt Nam: một tô nước dùng nóng hổi, ' +
        'trong vàng, với bánh phở trắng mềm, thịt bò hoặc gà thái lát mỏng, điểm hành lá, rau thơm và một lát chanh tươi. ' +
        'Được dùng phổ biến nhất vào bữa sáng, Phở không chỉ là món ăn mà đã trở thành biểu tượng của ẩm thực Việt vang danh năm châu.\n\n' +
        'Nguồn gốc của Phở gắn với làng Vân Cù (Nam Định) và những phố cổ Hà Nội thời Pháp thuộc đầu thế kỷ XX, ' +
        'khi người Việt tiếp biến cách nấu của ẩm thực Pháp và Trung Hoa để tạo nên món canh mì thịt bò đặc biệt. ' +
        'Từ một món ăn bình dị của người lao động, Phở dần lan tỏa vào miền Nam qua làn sóng di cư năm 1954, ' +
        'trở thành món ăn quốc dân, lọt vào từ điển ẩm thực thế giới với tên "pho" và trở thành niềm tự hào văn hóa Việt.\n\n' +
        'Đặc trưng của Phở nằm ở nồi nước dùng: được ninh từ xương bò hoặc gà cùng gừng, hành nướng, quế, hồi, thảo quả ' +
        'suốt nhiều giờ để đạt vị thanh ngọt, sâu mà không gắt. Người Hà Nội ăn Phở với rau mùi và quẩy; ' +
        'người Sài Gòn ăn kèm giá, tía tô, húng quế và tương ớt. Phở gợi nhắc sự tỉ mỉ, nhẫn nại và nét thanh tao của người Việt. ' +
        'Buổi sáng ăn một tô Phở là nhịp sống quen thuộc — một "văn hóa bát phở" nơi hàng quán bình dân.\n\n' +
        'Hãy mô tả thứ tự thưởng thức: trộn đều bánh phở với nước dùng nóng, thêm chút chanh và ớt theo khẩu vị, ' +
        'rồi húp một thìa nước dùng để cảm nhận vị ngọt từ xương. Nhấn mạnh hai biến thể lớn Phở Bắc – Phở Nam về hương vị và cách ăn. ' +
        'Nếu khách chưa quen đũa, gợi ý dùng thìa để gắp bánh. Kết bằng một câu ấn tượng: ' +
        '"Ăn một tô Phở là hiểu cách người Việt chậm rãi và trân trọng hương vị cuộc sống."',
    },
  },
};

/** Bản dịch bài viết theo ngôn ngữ (en/zh/ko/ja/fr). Lang vi đã ở phoItem.locales.vi nên không lặp lại. */
export const phoArticleLocales = {
  en: {
    name: 'Phở',
    phonetic: '/fəː/',
    article:
      'Phở is Vietnam\'s most famous traditional dish: a steaming bowl of clear golden broth with soft white rice noodles, ' +
      'thin slices of beef or chicken, topped with scallions, fresh herbs and a wedge of lime. ' +
      'Eaten mainly for breakfast, Phở has grown from a humble meal into a symbol of Vietnamese cuisine known around the world.\n\n' +
      'Its origin is linked to Vân Cù village (Nam Định) and the old streets of Hanoi in the early 20th-century French colonial era, ' +
      'when Vietnamese cooks blended French and Chinese cooking techniques to create a distinctive noodle-and-beef soup. ' +
      'Once a simple worker\'s meal, Phở spread southward with the 1954 migration, became a national dish, ' +
      'entered the world\'s culinary dictionaries as "pho," and is now a point of national pride.\n\n' +
      'The soul of Phở lies in its broth: beef or chicken bones simmered for hours with charred ginger, shallots, cinnamon, ' +
      'star anise and cardamom to reach a clear, sweet, deeply savory taste. In Hanoi people eat it with coriander and fried dough sticks; ' +
      'in Saigon they add bean sprouts, perilla, Thai basil and chili sauce. Phở reflects Vietnamese meticulousness, patience and elegance. ' +
      'A morning bowl of Phở is a daily rhythm—a true "noodle-bowl culture" found in humble street stalls.\n\n' +
      'When introducing Phở, walk guests through the ritual: stir the noodles through the hot broth, add lime and chili to taste, ' +
      'then sip a spoonful of broth to savor the bone-sweet depth. Highlight the two great regional styles—Hanoi (northern) and Saigon (southern)—' +
      'in flavor and toppings. If guests struggle with chopsticks, suggest a spoon to lift the noodles. ' +
      'A memorable closing line: "To eat a bowl of Phở is to understand how the Vietnamese savor life slowly, with respect."',
  },
  zh: {
    name: '河粉',
    phonetic: 'hé fěn',
    article:
      '河粉是越南最负盛名的传统美食：一碗热气腾腾、汤清呈琥珀色的河粉，配上洁白柔软的米粉，薄切的牛肉或鸡肉，' +
      '点缀葱花、香草和一块青柠。河粉主要在早餐时食用，早已从朴素的一餐演变为越南饮食文化的象征，享誉世界。\n\n' +
      '河粉的起源与南定省云阙村以及二十世纪初法国殖民时期的河内古街密切相关，当时越南厨师融合了法国菜与中国料理的技法，' +
      '创造出这道独特的河粉牛肉汤。它最初是劳动人民的简餐，随着1954年的迁徙浪潮传至南方，逐渐成为国民美食，' +
      '并进入世界烹饪词典（pho），成为越南引以为豪的文化名片。\n\n' +
      '河粉的灵魂在于汤底：用牛骨或鸡骨，配以烤姜、烤洋葱、桂皮、八角、草果，慢火熬数小时，汤清味甜、层次深厚而不油腻。' +
      '河内人吃河粉配香菜和油条，西贡人则加豆芽、紫苏、罗勒和辣椒酱。河粉体现了越南人的细致、耐心与温雅。' +
      '清晨吃一碗河粉是生活的节奏，是街边小摊里一道独特的"河粉文化"。\n\n' +
      '向客人介绍河粉时，请引导他们按顺序品尝：将河粉在热汤中拌匀，按口味加青柠和辣椒，先啜一口汤感受骨汤的清甜。' +
      '强调河粉两大流派——北派（河内）与南派（西贡）在风味与配料上的差异。若客人不会用筷子，建议用勺子捞起河粉。' +
      '一句令人印象深刻的收尾："吃一碗河粉，就是读懂越南人如何从容而珍重地品味生活。"',
  },
  ko: {
    name: '포',
    phonetic: 'po',
    article:
      '포는 베트남에서 가장 유명한 전통 음식입니다. 뜨겁고 맑은 황금빛 국물에 부드러운 흰 쌀국수가 들어 있고, ' +
      '얇게 썬 소고기나 닭고기 위에 파, 향신채, 라임 조각이 곁들여집니다. 주로 아침 식사로 먹으며, ' +
      '소박한 한 끼에서 세계적으로 알려진 베트남 음식 문화의 상징으로 자리 잡았습니다.\n\n' +
      '포의 기원은 남딘성 반꾸 마을과 20세기 초 프랑스 식민 시절 하노이 구시가지에서 찾습니다. ' +
      '당시 베트남 요리사들이 프랑스와 중국 요리 기법을 융합해 독특한 쌀국수 소고기국을 만들어 냈습니다. ' +
      '처음에는 노동자들의 간단한 음식이었지만, 1954년 이주 물결과 함께 남부로 퍼져 민족 음식이 되었고, ' +
      '세계 음식 사전에 \'pho\'로 등재될 만큼 베트남을 대표하는 문화적 자부심이 되었습니다.\n\n' +
      '포의 핵심은 국물입니다. 소뼈나 닭뼈를 생강, 구운 양파, 계피, 팔각, 초과와 함께 몇 시간 동안 우려내어 맑고 달콤하며 깊은 맛을 냅니다. ' +
      '하노이에서는 고수와 꽈이(튀긴 반죽)를 곁들여 먹고, 사이공에서는 콩나물, 깻잎, 바질, 칠리소스를 더합니다. ' +
      '포는 베트남 사람들의 정성, 인내, 우아함을 보여줍니다. 아침에 포 한 그릇을 먹는 것은 생활의 리듬이자, ' +
      '길거리 노점에서 피어나는 \'포 문화\'입니다.\n\n' +
      '손님에게 포를 소개할 때는 먹는 순서를 안내하세요. 뜨거운 국물에 면을 잘 섞고, 취향에 맞게 라임과 고추를 넣은 뒤, ' +
      '국물을 한 숟갈 떠서 뼈에서 우러난 단맛을 느끼게 합니다. 하노이(북부)와 사이공(남부)의 두 가지 큰 스타일을 맛과 재료 면에서 강조하세요. ' +
      '젓가락에 서툰 손님이라면 숟가락으로 면을 건지도록 권하세요. 인상적인 마무리 한마디: ' +
      '"포 한 그릇을 먹는 것은 베트남 사람들이 삶의 맛을 천천히, 소중히 음미하는 방식을 이해하는 일입니다."',
  },
  ja: {
    name: 'フォー',
    phonetic: 'fō',
    article:
      'フォーはベトナムで最も有名な伝統料理です。熱々で澄んだ琥珀色のスープに、白く柔らかい米粉の麺、薄切りの牛肉または鶏肉が入り、' +
      '青ネギ、ハーブ、ライムが添えられます。主に朝食として食べられ、素朴な一皿から世界に知られるベトナム食文化の象徴へと成長しました。\n\n' +
      'フォーの起源はナムディン省のヴァンクー村、そして20世紀初頭のフランス植民地時代のハノイ旧市街にあります。' +
      '当時、ベトナムの料理人たちはフランス料理と中国料理の技法を融合させ、独自の麺と牛肉のスープを作り出しました。' +
      '労働者たちの素朴な食事だったフォーは、1954年の移住の波とともに南部へ広まり、国民食となり、' +
      '世界の料理辞典に「pho」として登録されるまでに、ベトナムの誇りとなりました。\n\n' +
      'フォーの真髄はスープにあります。牛骨または鶏骨を、焦がししょうが、玉ねぎ、シナモン、スターアニス、カルダモンとともに何時間も煮込み、' +
      '澄んで甘く、深い味わいを引き出します。ハノイではパクチーと揚げパンを添え、サイゴンではもやし、エゴマ、バジル、チリソースを加えます。' +
      'フォーはベトナム人の几帳面さ、忍耐、優雅さを映し出しています。朝にフォーを一杯食べることは生活のリズムであり、' +
      '路地の屋台に息づく「フォー文化」なのです。\n\n' +
      'フォーを紹介するときは、味わい方の順序を案内しましょう。熱いスープに麺をよく絡め、好みでライムとチリを加え、まずスープを一口すくって骨の甘みを感じてもらいます。' +
      'ハノイ系（北）とサイゴン系（南）の二大スタイルを味と具材の違いで強調してください。' +
      '箸に慣れない客にはスプーンで麺をすくうことを勧めましょう。印象的な締めの言葉を一つ。' +
      '「フォーを一杯食べることは、ベトナム人がいかにゆっくりと、大切に人生の味を味わうかを理解することです。」',
  },
  fr: {
    name: 'Phở',
    phonetic: '/fɔ/',
    article:
      'Le phở est le plat traditionnel le plus célèbre du Vietnam : un bol de bouillon chaud et limpide, doré, ' +
      'garni de nouilles de riz blanches et tendres, de fines tranches de bœuf ou de poulet, parsemées de ciboule, ' +
      'd\'herbes fraîches et d\'un quartier de citron vert. Consommé surtout au petit-déjeuner, ' +
      'le phở est devenu un symbole de la cuisine vietnamienne, connu dans le monde entier.\n\n' +
      'L\'origine du phở est liée au village de Vân Cù (Nam Định) et aux vieilles rues de Hanoï à l\'époque coloniale française, ' +
      'au début du XXe siècle, lorsque les cuisiniers vietnamiens mêlèrent les techniques des cuisines française et chinoise ' +
      'pour créer ce bouillon de nouilles au bœuf singulier. Plat modeste d\'abord, le phở gagna le Sud avec la migration de 1954, ' +
      'devint un plat national, entra dans les dictionnaires culinaires du monde sous le nom de « pho » et devint une fierté culturelle du Vietnam.\n\n' +
      'L\'âme du phở tient à son bouillon : os de bœuf ou de poulet mijotés pendant des heures avec du gingembre et des oignons grillés, ' +
      'de la cannelle, de l\'anis étoilé et de la cardamome, pour un goût limpide, doux et profond. ' +
      'À Hanoï, on le mange avec de la coriandre et des beignets frits ; à Saigon, on ajoute des pousses de soja, de la pérille, du basilic thaï et de la sauce pimentée. ' +
      'Le phở reflète le soin, la patience et l\'élégance des Vietnamiens. Manger un bol de phở le matin, c\'est suivre le rythme de la vie, ' +
      'une véritable « culture du bol » au cœur des échoppes populaires.\n\n' +
      'Pour présenter le phở, guidez vos convives à travers le rituel : mélangez les nouilles dans le bouillon brûlant, ' +
      'ajoutez citron vert et piment selon le goût, puis goûtez une cuillère de bouillon pour en saisir la douceur des os. ' +
      'Soulignez les deux grandes écoles — le phở du Nord (Hanoï) et celui du Sud (Saigon) — en saveur et en garniture. ' +
      'Si vos convives ne savent pas manier les baguettes, proposez une cuillère pour attraper les nouilles. ' +
      'Une phrase de conclusion marquante : « Manger un bol de phở, c\'est comprendre comment les Vietnamiens savourent lentement et respectueusement la vie. »',
  },
};

/** Từ vựng Phở — 12 từ × 4 bậc × 6 ngôn ngữ. */
export const phoVocab = [
  // Bậc 1 — Tên gọi & biến thể
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Phở', phonetic: '/fɤː˧˩/', explanation: 'Món mì nước dùng đặc trưng của Việt Nam; tên đã vào từ điển quốc tế là "pho".' },
      en: { term: 'Phở', phonetic: '/fəː/', explanation: "Vietnam's signature noodle soup; the name has entered international dictionaries as 'pho'." },
      zh: { term: '河粉', phonetic: 'hé fěn', explanation: "越南最具代表性的汤粉；名称已进入国际词典，作'pho'。" },
      ko: { term: '포', phonetic: 'po', explanation: "베트남을 대표하는 국수 요리. 이름은 국제 사전에 'pho'로 등재되었습니다." },
      ja: { term: 'フォー', phonetic: 'fō', explanation: 'ベトナムを代表する麺料理。名称は国際辞典に「pho」として登録されています。' },
      fr: { term: 'Phở', phonetic: '/fɔ/', explanation: "La soupe de nouilles emblématique du Vietnam ; le nom est entré dans les dictionnaires internationaux sous « pho »." },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Phở bò', phonetic: '/fɤː˧˩ ʔɓɔ˨˩/', explanation: 'Biến thể dùng thịt bò — phổ biến nhất, nước dùng ninh từ xương bò.' },
      en: { term: 'Beef phở', phonetic: '/biːf fəː/', explanation: 'The beef version — the most common, with broth simmered from beef bones.' },
      zh: { term: '牛肉河粉', phonetic: 'niúròu hé fěn', explanation: '牛肉版本——最常见，汤底由牛骨慢熬。' },
      ko: { term: '쇠고기 포', phonetic: 'soegogi po', explanation: '소고기를 쓰는 가장 대중적인 변형이며 국물은 소뼈로 우려냅니다.' },
      ja: { term: '牛フォー', phonetic: 'gyū fō', explanation: '牛肉を使う最も一般的なタイプ。スープは牛骨で煮出します。' },
      fr: { term: 'phở au bœuf', phonetic: '/fɔ o bœf/', explanation: "La version au bœuf — la plus courante, bouillon mijoté à partir d'os de bœuf." },
    },
  },
  {
    tier: 1,
    tier_label_vi: 'Tên gọi & biến thể',
    locales: {
      vi: { term: 'Phở gà', phonetic: '/fɤː˧˩ ɣaː˨˩/', explanation: 'Biến thể dùng thịt gà; nước dùng ngọt thanh, nhẹ hơn phở bò.' },
      en: { term: 'Chicken phở', phonetic: '/ˈtʃɪkɪn fəː/', explanation: 'The chicken version; a lighter, refreshingly sweet broth.' },
      zh: { term: '鸡肉河粉', phonetic: 'jīròu hé fěn', explanation: '鸡肉版本；汤头清甜，比牛肉河粉更清爽。' },
      ko: { term: '닭고기 포', phonetic: 'dalgogi po', explanation: '닭고기를 쓰는 변형입니다. 국물이 담백하고 맑습니다.' },
      ja: { term: '鶏フォー', phonetic: 'tori fō', explanation: '鶏肉を使うタイプ。スープはあっさりとして軽やかです。' },
      fr: { term: 'phở au poulet', phonetic: '/fɔ o pulɛ/', explanation: 'La version au poulet ; bouillon plus léger et doux.' },
    },
  },

  // Bậc 2 — Nguyên liệu / thành phần
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / thành phần',
    locales: {
      vi: { term: 'Bánh phở', phonetic: '/ʔɓajŋ̟˧˥ fɤː˧˩/', explanation: 'Sợi bánh dẹt làm từ bột gạo, trắng, mềm, trụng qua nước sôi trước khi chan nước dùng.' },
      en: { term: 'Rice noodle', phonetic: 'raɪs ˈnuːdəl', explanation: 'Flat white soft noodles made from rice flour, blanched before the broth is poured.' },
      zh: { term: '河粉 / 米粉', phonetic: 'hé fěn / mǐ fěn', explanation: '米浆制成、白色柔软且略扁的粉条，先焯水再浇汤。' },
      ko: { term: '쌀국수', phonetic: 'ssalguksu', explanation: '쌀가루로 만든 납작하고 부드러운 국수. 데친 뒤 국물을 부어 먹습니다.' },
      ja: { term: '米粉の麺', phonetic: 'beifun no men', explanation: '米粉で作る平たい白い麺。湯通ししてからスープを注ぎます。' },
      fr: { term: 'nouilles de riz', phonetic: 'nuj də ʁi', explanation: "Nouilles plates, blanches et tendres, faites de farine de riz, blanchies avant d'être nappées de bouillon." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / thành phần',
    locales: {
      vi: { term: 'Nước dùng', phonetic: '/nɨək˧˥ z̞uŋ˨˩/', explanation: 'Phần nước ninh từ xương — cốt lõi ra hồn món Phở.' },
      en: { term: 'Broth', phonetic: 'brɒθ', explanation: 'The bone-simmered liquid — the soul of Phở.' },
      zh: { term: '汤底', phonetic: 'tāng dǐ', explanation: '以骨头熬成的汤——河粉的灵魂所在。' },
      ko: { term: '국물', phonetic: 'gukmul', explanation: '뼈를 우려낸 국물 — 포의 영혼이라고 할 수 있습니다.' },
      ja: { term: 'スープ', phonetic: 'sūpu', explanation: '骨で煮出したスープ — フォーの魂ともいえる部分です。' },
      fr: { term: 'bouillon', phonetic: 'bujɔ̃', explanation: "Le liquide mijoté à partir des os — l'âme du phở." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / thành phần',
    locales: {
      vi: { term: 'Thịt bò', phonetic: '/tʰit̚˧˥ ʔɓɔ˨˩/', explanation: 'Nguyên liệu chính của Phở bò; có thể chín, tái hoặc nạm.' },
      en: { term: 'Beef', phonetic: 'biːf', explanation: 'The main ingredient of beef Phở; served cooked, rare, or as brisket.' },
      zh: { term: '牛肉', phonetic: 'niúròu', explanation: '牛肉河粉的主要食材；可做全熟、半熟或牛腩。' },
      ko: { term: '쇠고기', phonetic: 'soegogi', explanation: '쇠고기 포의 주재료로 익힘, 설익음, 양지 등으로 먹습니다.' },
      ja: { term: '牛肉', phonetic: 'gyūniku', explanation: '牛フォーの主役。火を通したもの、レア、ブリスケットなどがあります。' },
      fr: { term: 'bœuf', phonetic: 'bœf', explanation: "L'ingrédient principal du phở au bœuf ; cuit, saignant ou en gîte." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / thành phần',
    locales: {
      vi: { term: 'Rau thơm', phonetic: '/z̞aw˧˧ tʰəːm˧˧/', explanation: 'Hành, mùi tàu, húng quế, tía tô… tạo hương thơm đặc trưng.' },
      en: { term: 'Fresh herbs', phonetic: 'frɛʃ hɜːbz', explanation: 'Scallions, coriander, Thai basil, perilla… giving the distinctive aroma.' },
      zh: { term: '香草', phonetic: 'xiāng cǎo', explanation: '葱、香菜、九层塔、紫苏……带来独特香气。' },
      ko: { term: '향신채', phonetic: 'hyangsinchae', explanation: '파, 고수, 타이바질, 깻잎 등 — 특유의 향을 만듭니다.' },
      ja: { term: 'ハーブ', phonetic: 'hābu', explanation: '青ネギ、パクチー、タイバジル、エゴマなど — 独特の香りを生みます。' },
      fr: { term: 'herbes fraîches', phonetic: 'ɛʁb fʁɛʃ', explanation: "Ciboule, coriandre, basilic thaï, pérille… qui donnent l'arôme si particulier." },
    },
  },
  {
    tier: 2,
    tier_label_vi: 'Nguyên liệu / thành phần',
    locales: {
      vi: { term: 'Chanh', phonetic: '/cajŋ̟˧˧/', explanation: 'Vắt thêm chanh để nước dùng thanh, cân bằng vị béo.' },
      en: { term: 'Lime', phonetic: 'laɪm', explanation: 'A squeeze of lime brightens the broth and balances the richness.' },
      zh: { term: '青柠', phonetic: 'qīng níng', explanation: '挤入青柠使汤更清爽，平衡油腻。' },
      ko: { term: '라임', phonetic: 'raim', explanation: '라임을 짜 넣으면 국물이 산뜻해지고 느끼함이 잡힙니다.' },
      ja: { term: 'ライム', phonetic: 'raimu', explanation: 'ライムを絞るとスープが爽やかになり、こってり感が和らぎます。' },
      fr: { term: 'citron vert', phonetic: 'sitʁɔ̃ vɛʁ', explanation: 'Un filet de citron vert éclaircit le bouillon et équilibre le gras.' },
    },
  },

  // Bậc 3 — Động từ / đặc tính chế biến
  {
    tier: 3,
    tier_label_vi: 'Động từ / đặc tính chế biến',
    locales: {
      vi: { term: 'Ninh (hầm)', phonetic: '/niŋ˧˧/', explanation: 'Nấu xương ở lửa nhỏ, lâu giờ để lấy vị ngọt sâu.' },
      en: { term: 'to simmer', phonetic: 'tə ˈsɪmə', explanation: 'Cooking bones over low heat for hours to draw out deep sweetness.' },
      zh: { term: '慢炖', phonetic: 'màn dùn', explanation: '用小火长时间熬煮骨头，引出深厚的甘甜。' },
      ko: { term: '푹 끓이다', phonetic: 'puk kkeurida', explanation: '약한 불로 뼈를 오래 끓여 깊은 단맛을 냅니다.' },
      ja: { term: '煮込む', phonetic: 'nikomu', explanation: '弱火で骨を長時間煮て、深いうまみを引き出します。' },
      fr: { term: 'mijoter', phonetic: 'miʒɔte', explanation: "Cuire les os à feu doux pendant des heures pour en tirer une douceur profonde." },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / đặc tính chế biến',
    locales: {
      vi: { term: 'Trụng', phonetic: '/ʈʂuŋ˧˨ʔ/', explanation: 'Nhúng nhanh bánh phở / thịt vào nước sôi cho vừa chín tới.' },
      en: { term: 'to blanch', phonetic: 'tə blɑːntʃ', explanation: 'Quickly dipping noodles or meat into boiling water until just done.' },
      zh: { term: '焯', phonetic: 'chāo', explanation: '将河粉或肉快速焯入沸水，恰到火候。' },
      ko: { term: '데치다', phonetic: 'dechida', explanation: '면이나 고기를 끓는 물에 살짝 데쳐 바로 익힙니다.' },
      ja: { term: '湯通しする', phonetic: 'yudōshi suru', explanation: '麺や肉を沸騰したお湯にさっと潜らせて火を通します。' },
      fr: { term: 'blanchir', phonetic: 'blɑ̃ʃiʁ', explanation: "Tremper rapidement nouilles ou viande dans l'eau bouillante jusqu'à cuisson parfaite." },
    },
  },
  {
    tier: 3,
    tier_label_vi: 'Động từ / đặc tính chế biến',
    locales: {
      vi: { term: 'Nêm nếm', phonetic: '/nem˧˧ nem˧˥/', explanation: 'Điều chỉnh nước mắm, muối, đường cho nước dùng đậm đà.' },
      en: { term: 'to season', phonetic: 'tə ˈsiːzən', explanation: 'Adjusting fish sauce, salt, and sugar to perfect the broth.' },
      zh: { term: '调味', phonetic: 'tiáo wèi', explanation: '用鱼露、盐、糖调整汤的口味，使其浓郁。' },
      ko: { term: '간을 맞추다', phonetic: 'ganeul matchuda', explanation: '어간장, 소금, 설탕으로 국물 간을 맞춰 진한 맛을 냅니다.' },
      ja: { term: '味付けする', phonetic: 'ajitsuke suru', explanation: 'ニョクマム、塩、砂糖で味を整え、スープをコク深くします。' },
      fr: { term: 'assaisonner', phonetic: 'asɛzɔne', explanation: "Ajuster nuoc-mâm, sel et sucre pour parfaire le bouillon." },
    },
  },

  // Bậc 4 — Thuật ngữ văn hóa
  {
    tier: 4,
    tier_label_vi: 'Thuật ngữ văn hóa',
    locales: {
      vi: { term: 'Quán phở bình dân', phonetic: '/kʷaːŋ˧˥ fɤː˧˩ ʔɓiɲ˨˩ z̞ən˧˧/', explanation: 'Hàng quán giản dị trên vỉa hè — nơi hình thành "văn hóa bát phở".' },
      en: { term: 'humble phở stall', phonetic: 'ˈhʌmbəl fəː stɔːl', explanation: "A simple street stall — where the 'culture of the noodle bowl' is born." },
      zh: { term: '平民河粉摊', phonetic: 'píngmín hé fěn tān', explanation: "街头朴素的河粉摊——'河粉碗文化'孕育之处。" },
      ko: { term: '길거리 포 노점', phonetic: 'gilgeori po nojeom', explanation: "길거리의 소박한 포 노점 — '국물 그릇 문화'가 피어나는 곳입니다." },
      ja: { term: '庶民のフォー屋台', phonetic: 'shomin no fō yatai', explanation: '路上の質素なフォー屋台 —「フォーの器の文化」が生まれる場所です。' },
      fr: { term: 'échoppe populaire de phở', phonetic: 'eʃɔp pɔpylɛʁ də fɔ', explanation: "Une échoppe simple de trottoir — là où naît la « culture du bol de phở »." },
    },
  },
];
