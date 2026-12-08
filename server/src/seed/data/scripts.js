/**
 * Seed content — Script Library: 3 script "tổng theo tình huống" × 6 ngôn ngữ.
 * Nguồn: docs/content-drafts/scripts/{tour-guide,dining-table,cultural-exchange}.md.
 * Không nhân script theo món — mỗi tình huống đúng 1 script tổng (viện dẫn Phở/Tết/Văn Miếu).
 */
export const scripts = [
  {
    slug: 'tour_guide',
    scenario: 'tour_guide',
    scenario_label_vi: 'Dẫn tour thực tế',
    vi_title: 'Dẫn tour thực tế',
    sort_order: 1,
    locales: {
      vi: {
        title: 'Dẫn tour thực tế',
        body:
          'Xin chào quý khách, chào mừng đến với Việt Nam! Hôm nay, trong chuyến tham quan này, tôi sẽ đưa quý khách chạm vào ba nét văn hóa tiêu biểu nhất của đất nước chúng tôi: ẩm thực, lễ hội và kiến trúc.\n\n' +
          'Bắt đầu từ chuyện ăn — món ăn nổi tiếng nhất, Phở. Phở là một tô nước dùng nóng hổi được ninh từ xương bò nhiều giờ cùng gừng, quế và hồi. Kèm theo là bánh phở mềm, thịt bò thái lát mỏng, rau thơm và một lát chanh. Quý khách chỉ cần thêm chút ớt, vắt chanh là có thể thưởng thức một hương vị Việt đích thực.\n\n' +
          'Tiếp theo là lễ hội lớn nhất năm — Tết Nguyên Đán. Vào dịp Tết, mọi người về quê sum vầy, gói bánh chưng, dán câu đối đỏ và trao lì xì. Đó không chỉ là chuyện ăn uống, mà là lúc cả gia đình quây quần bên nhau.\n\n' +
          'Cuối cùng, xin giới thiệu một địa danh gắn với trí tuệ — Văn Miếu – Quốc Tử Giám, trường đại học đầu tiên của Việt Nam, nơi có 82 tấm bia tiến sĩ khắc tên người đỗ đạt.\n\n' +
          'Nếu quý khách muốn tìm hiểu sâu hơn về cách giới thiệu món ăn, ngày lễ hay công trình bằng nhiều ngôn ngữ, Sắc Việt là nơi để bắt đầu. Chúc quý khách một chuyến đi đáng nhớ!',
      },
      en: {
        title: 'Guided Tour',
        body:
          'Welcome, everyone, to Vietnam! On this tour today, I\'d like to take you to three sides of our culture that best define the country: cuisine, festivals, and architecture.\n\n' +
          "Let's start with food — our most famous dish, Phở. Phở is a steaming bowl of broth simmered from beef bones for hours with ginger, cinnamon, and star anise. Along with it come soft rice noodles, thin slices of beef, fresh herbs, and a wedge of lime. Just add a little chili and squeeze in the lime, and you can savor an authentic taste of Vietnam.\n\n" +
          'Next is the biggest festival of the year — Tết Nguyên Đán, the Lunar New Year. During Tết, people return home to reunite, wrap bánh chưng, hang red couplets, and give lucky money. It is not just about food — it is the time the whole family gathers together.\n\n' +
          'Finally, let me introduce a place tied to wisdom — Văn Miếu – Quốc Tử Giám, Vietnam\'s first university, where 82 doctoral steles bear the names of those who passed the imperial exams.\n\n' +
          'If you would like to go deeper — how to introduce our dishes, festivals, or landmarks in many languages — Sắc Việt is the place to start. I wish you a memorable journey!',
      },
      zh: {
        title: '实地导览',
        body:
          '各位游客，欢迎来到越南！在今天这趟行程中，我将带大家感受我们国家最具代表性的三面文化：饮食、节庆与建筑。\n\n' +
          '先从美食说起——最负盛名的河粉。河粉是一碗热气腾腾的汤，用牛骨慢熬数小时，加入姜、桂皮和八角。配上柔软的米粉、薄切的牛肉、香草和一块青柠。只需加一点辣椒、挤上青柠汁，就能品尝到地道的越南味道。\n\n' +
          '接下来是一年中最隆重的节日——春节。春节期间，人们返乡团圆，包粽子、贴红对联、发红包。这不仅仅是吃喝，而是一家人团聚的时刻。\n\n' +
          '最后，请允许我介绍一个与智慧相连的名胜——文庙国子监，越南第一所大学，那里有82块刻着及第者姓名的进士碑。\n\n' +
          '如果各位想深入了解——如何用多种语言介绍我们的美食、节日或地标——Sắc Việt 是一个不错的起点。祝各位旅途难忘！',
      },
      ko: {
        title: '투어 안내',
        body:
          '여러분, 베트남에 오신 것을 환영합니다! 오늘 이 여행에서 저는 우리나라를 가장 잘 보여주는 세 가지 문화, 즉 음식, 명절, 그리고 건축을 소개해 드리겠습니다.\n\n' +
          '먼저 음식 이야기부터 — 가장 유명한 음식, 포입니다. 포는 소뼈를 몇 시간 동안 생강, 계피, 팔각과 함께 우려낸 뜨거운 국물입니다. 부드러운 쌀국수, 얇게 썬 쇠고기, 향신채, 라임 조각이 함께 나옵니다. 고추를 조금 넣고 라임을 짜면 진짜 베트남의 맛을 즐길 수 있습니다.\n\n' +
          '다음은 일 년 중 가장 큰 명절 — 구정, 베트남식 설날입니다. 설날에는 모두가 고향으로 돌아가 모이고, 반짱 쌀떡을 싸고, 붉은 대련을 붙이고, 세뱃돈을 나눠 줍니다. 단순히 먹는 일이 아니라, 온 가족이 함께 둘러앉는 시간입니다.\n\n' +
          '마지막으로 지혜와 연결된 명소를 소개하겠습니다 — 문묘와 국자감, 베트남 최초의 대학으로, 과거에 합격한 사람들의 이름이 새겨진 82기의 비석이 있습니다.\n\n' +
          "여러분이 더 깊이 알고 싶다면 — 우리 음식, 명절, 유적지를 여러 언어로 소개하는 방법 말입니다 — '삭비엣(Sắc Việt)'이 시작하기 좋은 곳입니다. 잊지 못할 여행이 되시길 바랍니다!",
      },
      ja: {
        title: '観光ツアー',
        body:
          '皆さん、ベトナムへようこそ！今日のこのツアーでは、私たちの国を最もよく表す三つの文化、つまり料理、祭り、そして建築をご紹介します。\n\n' +
          'まず食べ物から — 最も有名な料理、フォーです。フォーは牛骨を生姜、シナモン、スターアニスとともに数時間煮込んだ、熱々のスープの麺料理です。柔らかい米粉の麺、薄切りの牛肉、ハーブ、ライムが添えられます。チリを少し加え、ライムを絞れば、本場のベトナムの味を堪能できます。\n\n' +
          '次は一年で最も大きな祭り — テト、旧正月です。テトには人々は故郷へ帰って家族が集まり、ちまきを包み、赤い対聯を貼り、お年玉を渡します。それは単に食べることではなく、家族全員が輪になって過ごす時間なのです。\n\n' +
          '最後に、知恵と結びついた名所をご紹介します — 文廟国子監、ベトナム最初の大学です。科挙に合格した人々の名を刻んだ82基の進士碑があります。\n\n' +
          'もし皆さんが、私たちの料理や祭り、名所を様々な言語で紹介する方法をもっと深く知りたいなら、Sắc Việt が始めるのにぴったりの場所です。忘れられない旅をお祈りしています！',
      },
      fr: {
        title: 'Visite guidée',
        body:
          'Bienvenue à tous, bienvenue au Vietnam ! Au cours de cette visite, je vais vous faire toucher trois facettes de notre culture qui définissent le mieux notre pays : la cuisine, les fêtes et l\'architecture.\n\n' +
          'Commençons par la nourriture — notre plat le plus célèbre, le phở. Le phở est un bol de bouillon brûlant, mijoté pendant des heures à partir d\'os de bœuf avec du gingembre, de la cannelle et de l\'anis étoilé. Il est accompagné de nouilles de riz tendres, de fines tranches de bœuf, d\'herbes fraîches et d\'un quartier de citron vert. Ajoutez un peu de piment et pressez le citron vert, et vous goûtez une saveur authentique du Vietnam.\n\n' +
          'Ensuite, la plus grande fête de l\'année — le Tết Nguyên Đán, le Nouvel An lunaire. Pendant le Tết, chacun rentre chez soi pour se réunir, envelopper le bánh chưng, coller les distiques rouges et offrir des étrennes. Ce n\'est pas une simple affaire de nourriture — c\'est le moment où toute la famille se rassemble.\n\n' +
          "Enfin, laissez-moi vous présenter un lieu lié à la sagesse — le Văn Miếu – Quốc Tử Giám, la première université du Vietnam, où 82 stèles des docteurs portent les noms des lauréats des examens impériaux.\n\n" +
          'Si vous souhaitez aller plus loin — comment présenter nos plats, nos fêtes ou nos monuments dans plusieurs langues — Sắc Việt est l\'endroit idéal pour commencer. Je vous souhaite un voyage inoubliable !',
      },
    },
  },
  {
    slug: 'dining_table',
    scenario: 'dining_table',
    scenario_label_vi: 'Giới thiệu bàn ăn',
    vi_title: 'Giới thiệu bàn ăn',
    sort_order: 2,
    locales: {
      vi: {
        title: 'Giới thiệu bàn ăn',
        body:
          'Mời mọi người ngồi vào bàn! Hôm nay là một bữa ăn thật sự Việt Nam, và tôi xin giới thiệu từng món một.\n\n' +
          'Món đầu tiên chắc chắn phải là Phở — món ăn được xem là biểu tượng của ẩm thực Việt. Nước dùng ở đây được ninh từ xương bò nhiều giờ với gừng nướng, quế và hoa hồi, nên vị ngọt thanh tự nhiên. Cách ăn đúng điệu là trộn nhẹ bánh phở, vắt thêm chút chanh, thêm ớt tùy khẩu vị, rồi húp một thìa nước dùng để cảm nhận vị ngọt từ xương.\n\n' +
          'Nếu bữa ăn diễn ra vào dịp Tết, trên bàn sẽ có bánh chưng — bánh gạo nếp gói lá dong hình vuông, tượng trưng cho đất đai. Người Việt có câu "thịt mỡ, dưa hành, câu đối đỏ": bánh chưng đi cùng dưa hành, củ kiệu để cân bằng vị béo, tạo nên hương vị Tết đặc trưng.\n\n' +
          'Một nét văn hóa rất đáng nhớ khi ăn cơm Việt là mọi người dùng chung các món và gắp thức ăn mời nhau — cử chỉ thân tình thể hiện sự gắn kết gia đình và bạn bè. Đừng ngại thử hết các món; nếu cần, tôi sẽ kể thêm câu chuyện của từng món. Chúc mọi người ngon miệng!',
      },
      en: {
        title: 'At the Dining Table',
        body:
          'Please, everyone, take a seat! Today is a truly Vietnamese meal, and let me introduce each dish one by one.\n\n' +
          'The first dish must surely be Phở — the dish considered a symbol of Vietnamese cuisine. The broth here is simmered from beef bones for hours with grilled ginger, cinnamon, and star anise, so it has a naturally clear, sweet taste. The proper way to eat it is to gently stir the noodles, squeeze in a little lime, add chili to taste, then sip a spoonful of broth to feel the sweet depth from the bones.\n\n' +
          'If the meal happens around Tết, there will be bánh chưng on the table — a square sticky-rice cake wrapped in dong leaves, symbolizing the earth. Vietnamese have an old saying, "fatty pork, pickled scallions, red couplets": bánh chưng pairs with pickled scallions and shallots to balance the richness, creating the distinctive taste of Tết.\n\n' +
          "A lovely thing to remember about eating a Vietnamese meal is that people share the dishes and pick up food to offer to one another — a warm gesture expressing the bond between family and friends. Don't be shy to try everything; if you'd like, I'll share the story behind each dish. Enjoy your meal!",
      },
      zh: {
        title: '餐桌介绍',
        body:
          '请大家入座！今天是一顿地地道道的越南餐，我来逐一介绍每一道菜。\n\n' +
          '第一道当然非河粉莫属——被视为越南饮食象征的美味。这里的汤用牛骨配烤姜、桂皮和八角慢熬数小时，因而清甜自然。地道的吃法是轻轻拌匀河粉，挤一点青柠，按口味加辣椒，然后先喝一勺汤，感受骨汤的清甜。\n\n' +
          '如果这顿饭恰逢春节，桌上会有方形粽——用柊叶包裹的方形糯米糕，象征大地。越南有句俗话："肥肉、腌葱头、红对联"：方形粽配腌葱头、腌大蒜来平衡油腻，成就了春节特有的味道。\n\n' +
          '吃越南饭时有一件很温暖的事情：大家共享菜肴，互相夹菜——这是亲密无间的举止，体现家人和朋友之间的紧密联结。请尽情品尝每一道菜；如果你想听，我可以讲讲每道菜背后的故事。祝大家用餐愉快！',
      },
      ko: {
        title: '식탁 소개',
        body:
          '모두 자리에 앉으세요! 오늘은 정말 베트남스러운 식사입니다. 한 가지씩 소개해 드리겠습니다.\n\n' +
          '첫 번째 요리는 당연히 포입니다 — 베트남 음식의 상징으로 여겨지는 음식이죠. 이곳의 국물은 구운 생강, 계피, 팔각과 함께 소뼈를 몇 시간 동안 우려내어 맑고 달콤합니다. 제대로 먹는 방법은 면을 살짝 섞고, 라임을 짜고, 취향에 맞게 고추를 넣은 뒤, 국물을 한 숟갈 떠서 뼈에서 우러난 깊은 단맛을 느끼는 것입니다.\n\n' +
          '만약 이 식사가 구정 무렵이라면, 상에 반짱 쌀떡이 있을 것입니다. 똥 잎에 싼 사각형 찹쌀떡으로, 땅을 상징합니다. 베트남에는 "비계, 절인 파, 붉은 대련"이라는 옛말이 있습니다. 반짱은 절인 파와 마늘과 함께 먹어 느끼함을 잡아주고, 구정 특유의 맛을 만들어 냅니다.\n\n' +
          '베트남 식사를 할 때 기억할 만한 따뜻한 점은 모두가 음식을 나누어 먹고 서로 덜어 준다는 것입니다. 가족과 친구 사이의 유대를 보여주는 친근한 행동입니다. 모든 요리를 부담 없이 드세요. 원하시면 제가 요리마다 담긴 이야기를 들려드리겠습니다. 맛있게 드세요!',
      },
      ja: {
        title: '食卓の紹介',
        body:
          '皆さん、どうぞお座りください！今日は本当にベトナムらしい食事です。一品ずつご紹介します。\n\n' +
          '最初の一品はもちろんフォーです — ベトナム料理の象徴とされる料理です。ここのスープは、炙った生姜、シナモン、スターアニスとともに牛骨を何時間も煮込んでおり、澄んで自然な甘みがあります。正しい食べ方は、麺をそっと混ぜ、ライムを絞り、好みでチリを加え、まずスープを一口すくって骨の深い甘みを感じることです。\n\n' +
          'もしこの食事がテトの頃なら、食卓にちまき(バインチュン)が並びます。ドンの葉で包んだ四角い餅米の餅で、大地を象徴します。ベトナムには「脂身、塩漬けネギ、赤い対聯」という古いことわざがあります。バインチュンは塩漬けのネギやエシャロットと合わせて、脂の濃さを引き締め、テト特有の味わいを作り出します。\n\n' +
          'ベトナムの食事で覚えておきたい温かい習慣は、みんなで料理を分け合い、互いに取り分けて勧めることです。家族や友人の絆を示す親しみのある所作です。どうぞ全部を気兼ねなくお試しください。ご希望なら、それぞれの料理の物語もお話しします。どうぞごゆっくり召し上がってください！',
      },
      fr: {
        title: 'À table',
        body:
          'Installez-vous, je vous en prie ! Aujourd\'hui, c\'est un véritable repas vietnamien, et je vais vous présenter chaque plat, l\'un après l\'autre.\n\n' +
          'Le premier plat ne peut être que le phở — le plat considéré comme le symbole de la cuisine vietnamienne. Ici, le bouillon est mijoté pendant des heures à partir d\'os de bœuf, avec du gingembre grillé, de la cannelle et de l\'anis étoilé ; son goût est donc limpide et naturellement doux. La façon de le déguster : mélanger doucement les nouilles, presser un peu de citron vert, ajouter du piment selon le goût, puis goûter une cuillère de bouillon pour sentir la douceur profonde des os.\n\n' +
          'Si le repas a lieu autour du Tết, il y aura du bánh chưng sur la table — un gâteau de riz gluant carré, enveloppé de feuilles de dong, symbolisant la terre. Les Vietnamiens ont un vieux dicton : « porc gras, oignons confits, distiques rouges » : le bánh chưng se marie avec les oignons et échalotes confits pour équilibrer le gras, créant la saveur si particulière du Tết.\n\n' +
          'Une chose bien chaleureuse à retenir des repas vietnamiens : on partage les plats et on sert à manger aux autres — un geste familier qui exprime le lien entre famille et amis. N\'hésitez pas à tout goûter ; si vous le souhaitez, je vous conterai l\'histoire de chaque mets. Bon appétit à tous !',
      },
    },
  },
  {
    slug: 'cultural_exchange',
    scenario: 'cultural_exchange',
    scenario_label_vi: 'Giao lưu văn hóa quốc tế',
    vi_title: 'Giao lưu văn hóa quốc tế',
    sort_order: 3,
    locales: {
      vi: {
        title: 'Giao lưu văn hóa quốc tế',
        body:
          'Chào các bạn! Rất vui được có mặt trong buổi giao lưu văn hóa hôm nay. Việt Nam là một đất nước nhỏ nhưng có rất nhiều điều đáng chia sẻ; tôi tin rằng qua câu chuyện ẩm thực và văn hóa, mọi người sẽ hiểu thêm về con người chúng tôi.\n\n' +
          'Hãy bắt đầu từ món Phở — không chỉ là món ăn sáng, Phở còn chứa cả một triết lý: ninh từng giờ, chờ từng vị ngọt thấm dần. Người Việt cũng vậy — nhẫn nại và sâu sắc.\n\n' +
          'Rồi đến Tết Nguyên Đán — dịp lễ cả đất nước trở về nhà. Điều đặc biệt nhất của Tết có lẽ là chữ "sum vầy": ai đi xa cũng cố gắng về, cùng gói bánh chưng, cùng chúc nhau những lời tốt đẹp.\n\n' +
          'Nhắc đến trí tuệ, hãy đến Văn Miếu – Quốc Tử Giám, nơi cách đây hơn 1.000 năm đã bắt đầu đào tạo những người tài đầu tiên cho dân tộc. Tinh thần hiếu học ấy vẫn là nét đẹp của người Việt hôm nay.\n\n' +
          'Nếu các bạn muốn tìm hiểu sâu hơn — cách giới thiệu món ăn, ngày lễ hay công trình bằng nhiều thứ tiếng — Sắc Việt chính là nơi để bắt đầu. Rất mong sau buổi hôm nay, các bạn sẽ thêm yêu văn hóa Việt Nam!',
      },
      en: {
        title: 'International Cultural Exchange',
        body:
          "Hello, everyone! It's a pleasure to be here at today's cultural exchange. Vietnam is a small country, but it has so much worth sharing; I believe that through stories of food and culture, you will come to understand our people better.\n\n" +
          "Let's begin with Phở — not just a breakfast dish, Phở carries a whole philosophy: hours of simmering, patiently waiting for each note of sweetness to seep in. The Vietnamese are much the same — patient and deep.\n\n" +
          'Then there is Tết Nguyên Đán — the festival when the whole country comes home. The most special thing about Tết is perhaps the word "sum vầy" (reunion): wherever people are, they strive to return, to wrap bánh chưng together, and to wish each other well.\n\n' +
          "Speaking of wisdom, let's visit Văn Miếu – Quốc Tử Giám, where more than a thousand years ago the first talents of the nation began to be trained. That devotion to learning remains a beautiful trait of Vietnamese people today.\n\n" +
          'If you would like to explore deeper — how to introduce dishes, festivals, or landmarks in many languages — Sắc Việt is where to start. I hope that after today, you will come to love Vietnamese culture even more!',
      },
      zh: {
        title: '国际文化交流',
        body:
          '大家好！很高兴参加今天的文化交流活动。越南是个小国，却有很多值得分享的东西；我相信通过美食与文化的故事，大家会更了解我们的人民。\n\n' +
          '先从河粉说起吧——它不只是一道早餐，更蕴含一种哲学：慢熬数小时，耐心等待每一丝甘甜慢慢沁入。越南人也是如此——耐心而深沉。\n\n' +
          '然后是春节——一个举国回家的节日。春节最特别的地方，或许就是"团圆"二字：无论身在何方，人们都会尽力归来，一起包粽子，互道祝福。\n\n' +
          '说到智慧，不妨去文庙国子监看看，一千多年前，那里开始培养民族最早的一批人才。崇尚学问的精神，至今仍是越南人的美好品格。\n\n' +
          '如果大家想更深入地了解——如何用多种语言介绍我们的美食、节日或地标——Sắc Việt 正是一个开始的好地方。衷心希望今天的活动之后，大家会更加喜爱越南文化！',
      },
      ko: {
        title: '국제 문화 교류',
        body:
          '안녕하세요, 여러분! 오늘 문화 교류 자리에 함께하게 되어 기쁩니다. 베트남은 작은 나라지만 나눌 이야기가 아주 많습니다. 음식과 문화에 관한 이야기를 통해 여러분이 우리 국민을 더 잘 이해하게 되리라 믿습니다.\n\n' +
          '포 이야기부터 시작하죠 — 포는 단순한 아침 식사가 아니라 하나의 철학을 담고 있습니다. 몇 시간을 우려내고, 각각의 단맛이 스며들기를 기다리는 인내. 베트남 사람들도 그와 같습니다 — 참을성 있고 깊습니다.\n\n' +
          '그리고 구정이 있습니다 — 온 나라가 집으로 돌아가는 명절입니다. 구정에서 가장 특별한 점은 아마 \'가족이 모이는 것\'이라는 뜻일 것입니다. 어디에 있든 사람들은 돌아오려 애쓰고, 함께 떡을 싸고, 서로 좋은 말을 나눕니다.\n\n' +
          '지혜를 이야기하자면, 문묘와 국자감을 떠올려 보세요. 천 년도 더 전에 그곳에서 민족의 첫 인재들이 길러지기 시작했습니다. 학문을 사랑하는 그 정신은 오늘날에도 베트남 사람들의 아름다운 모습으로 남아 있습니다.\n\n' +
          "여러분이 더 깊이 알고 싶다면 — 우리의 음식, 명절, 유적지를 여러 언어로 소개하는 방법 — '삭비엣(Sắc Việt)'이 바로 시작하기 좋은 곳입니다. 오늘의 만남 이후, 여러분이 베트남 문화를 더욱 사랑하게 되기를 바랍니다!",
      },
      ja: {
        title: '国際文化交流',
        body:
          '皆さん、こんにちは！今日の文化交流の場に参加できて嬉しいです。ベトナムは小さな国ですが、分かち合う価値のあることがたくさんあります。食と文化の物語を通じて、私たちの人々をより深く知っていただけると信じています。\n\n' +
          'まずフォーの話から始めましょう — フォーは単なる朝食ではありません。何時間も煮込み、一つひとつの甘みが染み込むのを辛抱強く待つという哲学を宿しています。ベトナム人も同じです — 忍耐強く、深いのです。\n\n' +
          'そしてテトがあります — 国全体が家に帰る祭りです。テトで最も特別なのは、何より「家族の団欒(チュ・ヴァイ)」という二文字でしょう。どこにいても人は戻ろうと努め、一緒にちまきを包み、互いに良い言葉を贈り合います。\n\n' +
          '知恵といえば、文廟国子監へどうぞ。千有余年前、そこで民族最初の人材が育てられ始めました。学問を尊ぶその精神は、今もベトナム人の美しい姿として残っています。\n\n' +
          'もし皆さんが、私たちの料理や祭り、名所を様々な言語で紹介する方法をもっと深く知りたいなら、Sắc Việt が始めるのにぴったりの場所です。今日の出会いを経て、皆さんがベトナム文化をもっと好きになってくださることを願っています！',
      },
      fr: {
        title: 'Échange culturel international',
        body:
          'Bonjour à tous ! Je suis ravi(e) de participer à cet échange culturel aujourd\'hui. Le Vietnam est un petit pays, mais il a tant de choses à partager ; je crois qu\'à travers les histoires de la cuisine et de la culture, vous comprendrez mieux notre peuple.\n\n' +
          'Commençons par le phở — pas seulement un plat de petit-déjeuner, le phở porte toute une philosophie : des heures de mijotage, l\'attente patiente que chaque note de douceur s\'infiltre. Les Vietnamiens sont pareils — patients et profonds.\n\n' +
          'Puis vient le Tết Nguyên Đán — la fête où tout le pays rentre à la maison. Ce qu\'il y a de plus spécial dans le Tết, c\'est peut-être le mot « sum vầy » (réunion) : où que l\'on soit, on s\'efforce de revenir, d\'envelopper le bánh chưng ensemble et d\'échanger de bons vœux.\n\n' +
          'En parlant de sagesse, allons au Văn Miếu – Quốc Tử Giám, où, il y a plus de mille ans, les premiers talents de la nation ont commencé à être formés. Cette passion pour l\'étude demeure aujourd\'hui un trait magnifique des Vietnamiens.\n\n' +
          'Si vous souhaitez explorer plus en profondeur — comment présenter nos plats, fêtes ou monuments dans de nombreuses langues — Sắc Việt est l\'endroit par où commencer. J\'espère qu\'après cette rencontre, vous aimerez encore plus la culture vietnamienne !',
      },
    },
  },
];
