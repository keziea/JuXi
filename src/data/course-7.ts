import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第 7 阶 · 实战（出国 / 日常生活能用的场景）
 * 前六阶练的是句型和语法骨架，这一阶把骨架落到真场合：
 * 打电话、留言预约、点餐、咖啡店、问路、购物退货、看病、银行邮局、交通、租房、面试、投诉。
 * 每课都按「开口第一句 → 对方会问什么 → 你怎么答 → 怎么收尾」排，
 * 学完一课就能真的走一遍这个场景。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy7l1',
    title: '第 1 课 · 打电话',
    subtitle: '接打都说清：This is ... speaking / May I speak to',
    pattern: 'This is + 人 + speaking ／ May I speak to ...? ／ Can I take a message?',
    guide: [
      { h: '电话里不用 I am', b: '电话上自报身份固定说 This is Li Ming speaking.，当面才说 I am Li Ming。' },
      { h: '先说 May I', b: '要找人接电话说 May I speak to Mr. Li?，May 比 Can 客气。' }
    ],
    sents: [
      'Hello, this is {1} speaking. ||| 你好，我是{1}。 ||| 电话里自报身份，用 this is … speaking。 ||| Hello,|excl=你好， · this|subj=这 · is|verb=是 · {1} speaking.|pred={1}在通话 ||| @Li Ming~李明,Wang Fang~王芳',
      'May I speak to {1}? ||| 我可以和{1}通话吗？ ||| 想找某个人接电话。 ||| May|verb=（助动词） · I|subj=我 · speak|verb=说话 · to {1}?|adv=和{1} ||| @Mr. Li~李先生,Anna~安娜',
      'Who is calling, please? ||| 请问是哪位？ ||| 接电话先问对方身份，固定说法。 ||| Who|subj=谁 · is|verb=正在 · calling,|verb=打电话 · please?|adv=请问',
      'This is {1}. ||| 我是{1}。 ||| 回答身份，也用 this is。 ||| This|subj=这 · is|verb=是 · {1}.|pred={1} ||| @Tom~汤姆,his wife~他妻子',
      'Hold on a moment, please. ||| 请稍等。 ||| 让对方等一等。 ||| Hold|verb=保持 · on|adv=继续 · a moment,|obj=一会儿， · please.|adv=请',
      'Sorry, he is not {1} now. ||| 抱歉，他现在不{1}。 ||| 说明不能接的原因。 ||| Sorry,|excl=抱歉， · he|subj=他 · is|verb=是 · not|adv=不 · {1}|pred={1} · now.|adv=现在 ||| @in~在,in a meeting~在开会,at lunch~在吃午饭',
      'Can I take a message? ||| 我可以捎个话吗？ ||| 对方要找的人不在，主动帮忙记留言。 ||| Can|verb=（助动词） · I|subj=我 · take|verb=留下 · a message?|obj=留言',
      'I will call back later. ||| 我过会儿再打。 ||| 收尾，约定再联系。 ||| I|subj=我 · will|verb=（助动词） · call|verb=打 · back|adv=回 · later.|adv=过会儿'
    ]
  },
  {
    id: 'sy7l2',
    title: '第 2 课 · 留言与约时间',
    subtitle: 'Could I leave a message / make an appointment',
    pattern: 'Could I leave a message? ／ Please tell him ... ／ Is + 时间 + OK for you?',
    guide: [
      { h: 'tell 后面先人后事', b: 'Please tell him I called.：tell + 人 + 内容，顺序不能颠倒。' },
      { h: '约时间给对方选择', b: '提一个时间后问 Is Monday morning OK for you?，比直接定下来客气。' }
    ],
    sents: [
      'Could I leave a message? ||| 我能留个话吗？ ||| could 比 can 客气，办事常用。 ||| Could|verb=（助动词） · I|subj=我 · leave|verb=留下 · a message?|obj=留言',
      'Please tell him {1}. ||| 请告诉他{1}。 ||| tell 后面先接人，再接内容。 ||| Please|adv=请 · tell|verb=告诉 · him|obj=他 · {1}.|comp={1} ||| @I called~我打过电话,to call me back~给我回电话',
      'I would like to make an appointment. ||| 我想预约。 ||| 看病、办事、理发都能用这一句开场。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to make|verb=做 · an appointment.|obj=预约',
      'What time is {1}? ||| {1}是几点？ ||| 问具体时间。 ||| What time|adv=几点 · is|verb=是 · {1}?|subj={1} ||| @it~现在,the meeting~会议,your appointment~你的预约',
      'Is {1} OK for you? ||| {1}对你方便吗？ ||| 提一个时间请对方确认。 ||| Is|verb=是 · {1}|subj={1} · OK|pred=可以 · for you?|adv=对你 ||| @Monday morning~周一上午,three o clock~三点',
      'That works for me. ||| 我可以。 ||| 口语里表示时间合适。 ||| That|subj=那 · works|verb=行得通 · for me.|adv=对我',
      'Sorry, I am busy then. ||| 抱歉，我那会儿忙。 ||| 拒绝一个时间，要给理由。 ||| Sorry,|excl=抱歉， · I|subj=我 · am|verb=是 · busy|pred=忙 · then.|adv=那会儿',
      'Let me check my calendar. ||| 我看看日程。 ||| 先不急着答，留出余地。 ||| Let|verb=让 · me|obj=我 · check|verb=查 · my calendar.|obj=我的日程'
    ]
  },
  {
    id: 'sy7l3',
    title: '第 3 课 · 在餐厅点餐',
    subtitle: 'A table for two / I would like / Could I have the bill',
    pattern: 'A table for + 人数 ／ I would like + 菜 ／ Could I have the bill?',
    guide: [
      { h: '进门先说人数', b: 'A table for two, please. 一句就够，服务员立刻知道安排几张桌。' },
      { h: '点菜的标准句式', b: 'I would like the chicken, please. 比 I want 客气，餐厅里就该这么说。' }
    ],
    sents: [
      'A table for {1}, please. ||| 请给{1}人的桌。 ||| 进门第一句，先说人数。 ||| A table|obj=一张桌子 · for {1},|adv=给{1}人， · please.|adv=请 ||| @two~两,four~四,one~一',
      'Could we have the {1}? ||| 请给我们{1}。 ||| 要菜单、账单都用 could we have。 ||| Could|verb=（助动词） · we|subj=我们 · have|verb=要 · the {1}?|obj={1} ||| @menu~菜单,bill~账单,check~账单',
      'I would like {1}, please. ||| 我要{1}。 ||| 点菜用 I would like，不用 I want。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想要 · {1},|obj={1}， · please.|adv=请 ||| @the chicken~鸡肉,a glass of water~一杯水,the soup~汤',
      'What do you recommend? ||| 你推荐什么？ ||| 不确定就请店员推荐。 ||| What|obj=什么 · do|verb=（助动词） · you|subj=你 · recommend?|verb=推荐',
      'Is this {1}? ||| 这个{1}吗？ ||| 确认菜品，尤其是辣不辣。 ||| Is|verb=是 · this|subj=这个 · {1}?|pred={1} ||| @spicy~辣,vegetarian~素的,very hot~很辣',
      'It is delicious. ||| 很好吃。 ||| 简单一句称赞。 ||| It|subj=它 · is|verb=是 · delicious.|pred=美味的',
      'I am allergic to {1}. ||| 我对{1}过敏。 ||| 过敏必须说清，这句能救命。 ||| I|subj=我 · am|verb=是 · allergic|pred=过敏 · to {1}.|adv=对{1} ||| @peanuts~花生,seafood~海鲜',
      'Could I have the bill, please? ||| 可以结账吗？ ||| 收尾，账单叫 bill 或 check。 ||| Could|verb=（助动词） · I|subj=我 · have|verb=拿 · the bill,|obj=账单， · please?|adv=请'
    ]
  },
  {
    id: 'sy7l4',
    title: '第 4 课 · 咖啡店点单',
    subtitle: 'For here or to go / I would like a ... / How much',
    pattern: 'Is that for here or to go? ／ I would like a + 饮品 ／ How much is it?',
    guide: [
      { h: '听懂那句必问', b: '店员一定会问 for here or to go：在这儿喝还是带走。听不懂就答 For here, please.' },
      { h: '价格问法', b: 'How much is it? 问单件；How much are they? 问多个。' }
    ],
    sents: [
      'I would like a {1}, please. ||| 我要一杯{1}。 ||| 点饮品。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想要 · a {1},|obj=一杯{1}， · please.|adv=请 ||| @coffee~咖啡,latte~拿铁,tea~茶',
      'Is that for here or to go? ||| 在这儿喝还是带走？ ||| 店员必问的一句，先听懂再答。 ||| Is|verb=是 · that|subj=那个 · for here|adv=在这儿 · or|conn=还是 · to go?|adv=带走',
      'For here, please. ||| 在这儿喝。 ||| 回答之一。 ||| For here,|adv=在这儿， · please.|adv=请',
      'To go, please. ||| 带走。 ||| 回答之二。 ||| To go,|adv=带走， · please.|adv=请',
      'Can I have {1}? ||| 能给我{1}吗？ ||| 要糖、纸巾、吸管都用这一句。 ||| Can|verb=（助动词） · I|subj=我 · have|verb=拿 · {1}?|obj={1} ||| @some sugar~点糖,a napkin~张纸巾,a straw~根吸管',
      'How much is it? ||| 多少钱？ ||| 问价。 ||| How much|pred=多少 · is|verb=是 · it?|subj=它',
      'It is {1} dollars. ||| {1}美元。 ||| 回答价格。 ||| It|subj=它 · is|verb=是 · {1} dollars.|pred={1}美元 ||| @three~三,four fifty~四块五'
    ]
  },
  {
    id: 'sy7l5',
    title: '第 5 课 · 问路',
    subtitle: 'Excuse me, how do I get to ... / Go straight / Turn left',
    pattern: 'How do I get to + 地方? ／ Go straight for ... ／ Turn left at the corner',
    guide: [
      { h: '先 Excuse me', b: '在街上拦住陌生人，第一句一定要 Excuse me,，否则对方会觉得突兀。' },
      { h: '听不懂就再问一遍', b: 'Could you say that again, please? 比「啊？」有效得多。' }
    ],
    sents: [
      'Excuse me, how do I get to {1}? ||| 请问去{1}怎么走？ ||| 问路第一句，先说 Excuse me。 ||| Excuse me,|excl=请问， · how|adv=怎么 · do|verb=（助动词） · I|subj=我 · get|verb=到 · to {1}?|adv=去{1} ||| @the station~车站,the hospital~医院,the museum~博物馆',
      'Go straight for {1}. ||| 直走{1}。 ||| 方向第一步。 ||| Go|verb=走 · straight|adv=直着 · for {1}.|adv={1} ||| @two blocks~两个街口,one block~一个街口',
      'Turn {1} at the corner. ||| 在拐角{1}。 ||| 左转右转。 ||| Turn|verb=转 · {1}|adv={1} · at the corner.|adv=在拐角 ||| @left~左转,right~右转',
      'It is {1} the bank. ||| 它在银行{1}。 ||| 说相对位置，比说方向好懂。 ||| It|subj=它 · is|verb=是 · {1} the bank.|adv=在银行{1} ||| @next to~旁边,opposite~对面,behind~后面',
      'How long does it take? ||| 要走多久？ ||| 问耗时。 ||| How long|adv=多久 · does|verb=（助动词） · it|subj=它 · take?|verb=花',
      'It takes about {1} minutes. ||| 大约{1}分钟。 ||| 回答耗时。 ||| It|subj=它 · takes|verb=花 · about {1} minutes.|obj=大约{1}分钟 ||| @five~五,ten~十,fifteen~十五',
      'Thank you for your help. ||| 谢谢你的帮助。 ||| 收尾道谢。 ||| Thank|verb=谢谢 · you|obj=你 · for your help.|adv=为你的帮助'
    ]
  },
  {
    id: 'sy7l6',
    title: '第 6 课 · 购物与退货',
    subtitle: 'How much / try it on / return this / refund',
    pattern: 'How much is this + 东西? ／ Can I try it on? ／ I would like to return this.',
    guide: [
      { h: '试穿要说 try it on', b: 'it 放中间：try it on，不说 try on it。' },
      { h: '退货三件宝', b: 'I would like to return this. + Here is the receipt. + Can I get a refund?' }
    ],
    sents: [
      'How much is this {1}? ||| 这个{1}多少钱？ ||| 问单件价格。 ||| How much|pred=多少 · is|verb=是 · this {1}?|subj=这个{1} ||| @shirt~衬衫,bag~包,book~书',
      'I would like to buy {1}. ||| 我想买{1}。 ||| 说清楚要买哪一件。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to buy|verb=买 · {1}.|obj={1} ||| @this one~这个,that coat~那件外套',
      'Can I try it on? ||| 我可以试穿吗？ ||| it 放 try 和 on 中间。 ||| Can|verb=（助动词） · I|subj=我 · try|verb=试 · it|obj=它 · on?|adv=穿上',
      'Do you have a {1} size? ||| 有{1}码吗？ ||| 问尺码。 ||| Do|verb=（助动词） · you|subj=你 · have|verb=有 · a {1} size?|obj={1}码 ||| @smaller~小一点,larger~大一点,medium~中',
      'It is too {1}. ||| 太{1}了。 ||| 不合适就说哪不合适。 ||| It|subj=它 · is|verb=是 · too|adv=太 · {1}.|pred={1} ||| @expensive~贵,big~大,small~小',
      'I would like to return this. ||| 我想退这个。 ||| 退货第一句。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to return|verb=退 · this.|obj=这个',
      'Here is the receipt. ||| 这是收据。 ||| 退货要出示收据。 ||| Here|adv=这里 · is|verb=是 · the receipt.|subj=收据',
      'Can I get a refund? ||| 能退款吗？ ||| refund 是退款。 ||| Can|verb=（助动词） · I|subj=我 · get|verb=得到 · a refund?|obj=退款'
    ]
  },
  {
    id: 'sy7l7',
    title: '第 7 课 · 看病',
    subtitle: 'I have a headache / I would like to see a doctor / You should rest',
    pattern: 'I have a + 症状 ／ It hurts + 位置 ／ You should + 动词',
    guide: [
      { h: '说症状用 I have', b: 'I have a headache. / I have a cold. / I have a fever.：症状当名词用。' },
      { h: '说持续多久', b: 'I have been like this for two days. 表示「这样已经两天了」。' }
    ],
    sents: [
      'I have a {1}. ||| 我{1}。 ||| 说症状，症状当名词用。 ||| I|subj=我 · have|verb=有 · a {1}.|obj={1} ||| @headache~头疼,a cold~感冒,a fever~发烧',
      'It hurts {1}. ||| {1}疼。 ||| 说疼的位置或时机。 ||| It|subj=它 · hurts|verb=疼 · {1}.|adv={1} ||| @here~这儿,when I move~一动就',
      'I have been like this for {1} days. ||| 这样已经{1}天了。 ||| 说持续了多久。 ||| I|subj=我 · have been|verb=一直 · like this|pred=这样 · for {1} days.|adv={1}天 ||| @two~两,three~三',
      'I would like to see a doctor. ||| 我想看医生。 ||| 挂号时用。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to see|verb=看 · a doctor.|obj=医生',
      'Take this medicine twice a day. ||| 这个药一天吃两次。 ||| 医嘱高频句，twice a day 是一天两次。 ||| Take|verb=吃 · this medicine|obj=这个药 · twice a day.|adv=一天两次',
      'You should {1}. ||| 你应该{1}。 ||| 给建议用 should + 动词原形。 ||| You|subj=你 · should|verb=应该 · {1}.|verb={1} ||| @rest for two days~休息两天,drink more water~多喝水,stay in bed~卧床',
      'I feel much better. ||| 我好多了。 ||| 复诊时说。 ||| I|subj=我 · feel|verb=感觉 · much|adv=多 · better.|pred=好些',
      'Thank you, doctor. ||| 谢谢医生。 ||| 收尾。 ||| Thank|verb=谢谢 · you,|obj=你， · doctor.|excl=医生'
    ]
  },
  {
    id: 'sy7l8',
    title: '第 8 课 · 银行与邮局',
    subtitle: 'open an account / withdraw / send a parcel / postage',
    pattern: 'I would like to + 业务 ／ What is the + 费率 + today? ／ It will arrive in ...',
    guide: [
      { h: '一句通用业务句', b: 'I would like to ... 后面接任何业务都行：open an account、withdraw money、pay a bill。' },
      { h: '寄东西两个词', b: 'letter 信、parcel 包裹；邮费叫 postage，运费叫 shipping。' }
    ],
    sents: [
      'I would like to open an account. ||| 我想开个账户。 ||| 银行第一句。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to open|verb=开 · an account.|obj=账户',
      'I would like to {1}. ||| 我想{1}。 ||| 业务换成动词短语就行。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to {1}.|verb={1} ||| @withdraw some money~取点钱,change money~换钱,pay a bill~交账单',
      'What is the {1} today? ||| 今天{1}是多少？ ||| 问汇率、利率。 ||| What|pred=多少 · is|verb=是 · the {1}|subj={1} · today?|adv=今天 ||| @exchange rate~汇率,interest rate~利率',
      'Please sign {1}. ||| 请在{1}签字。 ||| 办业务常要签字。 ||| Please|adv=请 · sign|verb=签 · {1}.|obj={1} ||| @here~这儿,on this form~在这张表上',
      'I want to send this {1}. ||| 我要寄这个{1}。 ||| 邮局开口句。 ||| I|subj=我 · want|verb=要 · to send|verb=寄 · this {1}.|obj=这个{1} ||| @letter~信,parcel~包裹,package~包裹',
      'How much is the {1}? ||| {1}多少钱？ ||| 问邮费、运费。 ||| How much|pred=多少 · is|verb=是 · the {1}?|subj={1} ||| @postage~邮费,shipping~运费',
      'It will arrive in {1} days. ||| {1}天到。 ||| 说时效。 ||| It|subj=它 · will|verb=（助动词） · arrive|verb=到达 · in {1} days.|adv={1}天内 ||| @two~两,three~三,five~五'
    ]
  },
  {
    id: 'sy7l9',
    title: '第 9 课 · 交通出行',
    subtitle: 'Which bus goes to / How long does it take / a return ticket',
    pattern: 'Which bus goes to ...? ／ You need to + 动词 ／ a + 单程或往返 + ticket',
    guide: [
      { h: '换乘怎么说', b: 'change at the next stop 在下一站换乘；take line two 坐二号线。' },
      { h: '票分单程往返', b: 'a one way ticket 单程、a return ticket 往返。' }
    ],
    sents: [
      'Which bus goes to {1}? ||| 哪路车去{1}？ ||| 问公交。 ||| Which bus|subj=哪路车 · goes|verb=去 · to {1}?|adv=到{1} ||| @the airport~机场,the city center~市中心,the university~大学',
      'How long does it take to {1}? ||| 到{1}要多久？ ||| 问路上要多久。 ||| How long|adv=多久 · does|verb=（助动词） · it|subj=它 · take|verb=花 · to {1}?|adv=到{1} ||| @get there~到那儿,go to the station~去车站',
      'You need to {1}. ||| 你需要{1}。 ||| 指路给建议。 ||| You|subj=你 · need|verb=需要 · to {1}.|verb={1} ||| @change at the next stop~在下一站换乘,take line two~坐二号线,walk five minutes~走五分钟',
      'Where is the {1}? ||| {1}在哪儿？ ||| 找售票处、站台、出口。 ||| Where|adv=哪儿 · is|verb=是 · the {1}?|subj={1} ||| @ticket office~售票处,platform~站台,exit~出口',
      'Is this seat taken? ||| 这个位子有人吗？ ||| 车上问座位。 ||| Is|verb=是 · this seat|subj=这个座位 · taken?|pred=被占',
      'I would like a {1} ticket, please. ||| 我买一张{1}票。 ||| 买票。 ||| I|subj=我 · would|verb=（助动词） · like|verb=要 · a {1} ticket,|obj=一张{1}票， · please.|adv=请 ||| @one way~单程,return~往返',
      'The train leaves at {1}. ||| 火车{1}开。 ||| 说发车时间。 ||| The train|subj=火车 · leaves|verb=开 · at {1}.|adv=在{1} ||| @eight~八点,nine thirty~九点半'
    ]
  },
  {
    id: 'sy7l10',
    title: '第 10 课 · 租房',
    subtitle: 'looking for a flat / How much is the rent / furnished',
    pattern: 'I am looking for a + 房型 ／ How much is the rent? ／ Is it + 条件?',
    guide: [
      { h: '现在进行时说需求', b: 'I am looking for a flat. 强调「我正在找」，比 I want 更像真实沟通。' },
      { h: '问清包含项', b: 'Does the rent include water and electricity? 租金是否含水电，一定要问。' }
    ],
    sents: [
      'I am looking for a {1}. ||| 我在找{1}。 ||| 现在进行时说当前需求。 ||| I|subj=我 · am|verb=正在 · looking|verb=找 · for a {1}.|obj={1} ||| @flat~公寓,room~房间,house~房子',
      'How much is the {1}? ||| {1}多少？ ||| 问租金、押金。 ||| How much|pred=多少 · is|verb=是 · the {1}?|subj={1} ||| @rent~租金,deposit~押金',
      'Is it {1}? ||| 它{1}吗？ ||| 问房子条件。 ||| Is|verb=是 · it|subj=它 · {1}?|pred={1} ||| @furnished~带家具,near the subway~离地铁近,quiet~安静',
      'Does the rent include {1}? ||| 租金包括{1}吗？ ||| 问包含项，does 用于第三人称。 ||| Does|verb=（助动词） · the rent|subj=租金 · include|verb=包括 · {1}?|obj={1} ||| @water and electricity~水电,internet~网费',
      'I would like to see the room. ||| 我想看看房间。 ||| 约看房。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to see|verb=看 · the room.|obj=房间',
      'When can I move in? ||| 什么时候能搬进来？ ||| move in 是入住。 ||| When|adv=什么时候 · can|verb=（助动词） · I|subj=我 · move|verb=搬 · in?|adv=进来',
      'It is a {1} minute walk to the subway. ||| 到地铁走{1}分钟。 ||| 说距离用 minute walk。 ||| It|subj=这 · is|verb=是 · a {1} minute walk|pred=走{1}分钟 · to the subway.|adv=到地铁 ||| @five~五,ten~十'
    ]
  },
  {
    id: 'sy7l11',
    title: '第 11 课 · 求职面试',
    subtitle: 'Tell me about yourself / I have ... experience / Why this job',
    pattern: 'Tell me about + 话题 ／ I have + 数字 + years of experience ／ I am good at ...',
    guide: [
      { h: '经验年限说法', b: 'I have three years of experience.：years of experience 是固定搭配。' },
      { h: '说长处用 good at', b: 'I am good at solving problems.：good at 后面接动词要加 ing。' }
    ],
    sents: [
      'Tell me about {1}. ||| 说说{1}。 ||| 面试最常见开场。 ||| Tell|verb=讲 · me|obj=我 · about {1}.|adv=关于{1} ||| @yourself~你自己,your experience~你的经历',
      'I have {1} years of experience. ||| 我有{1}年经验。 ||| years of experience 是固定说法。 ||| I|subj=我 · have|verb=有 · {1} years|obj={1}年 · of experience.|attr=经验 ||| @two~两,three~三,five~五',
      'I am good at {1}. ||| 我擅长{1}。 ||| good at 后面接动词要加 ing。 ||| I|subj=我 · am|verb=是 · good|pred=擅长 · at {1}.|adv=在{1} ||| @working in a team~团队合作,solving problems~解决问题',
      'Why do you want this job? ||| 你为什么想要这份工作？ ||| 面试必问。 ||| Why|adv=为什么 · do|verb=（助动词） · you|subj=你 · want|verb=想要 · this job?|obj=这份工作',
      'I want to {1}. ||| 我想{1}。 ||| 回答动机。 ||| I|subj=我 · want|verb=想 · to {1}.|verb={1} ||| @learn more~多学东西,grow with the company~和公司一起成长',
      'What are your {1}? ||| 你的{1}是什么？ ||| 问优势、期望。 ||| What|pred=什么 · are|verb=是 · your {1}?|subj=你的{1} ||| @strengths~优势,salary expectations~薪资期望',
      'I will contact you soon. ||| 我们会尽快联系你。 ||| 面试收尾常用。 ||| I|subj=我 · will|verb=（助动词） · contact|verb=联系 · you|obj=你 · soon.|adv=很快'
    ]
  },
  {
    id: 'sy7l12',
    title: '第 12 课 · 投诉与道歉',
    subtitle: 'make a complaint / broken / I am sorry for the inconvenience',
    pattern: 'I would like to make a complaint ／ My + 东西 + is broken ／ I am sorry for ...',
    guide: [
      { h: '投诉要有三步', b: '说问题 → 说时间与后果 → 提要求。只有情绪没有事实，对方无法处理。' },
      { h: '道歉的固定句', b: 'I am sorry for the inconvenience. 是服务行业标准道歉句。' }
    ],
    sents: [
      'I would like to make a complaint. ||| 我要投诉。 ||| 正式投诉第一句。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想 · to make|verb=提出 · a complaint.|obj=投诉',
      'My {1} is broken. ||| 我的{1}坏了。 ||| 先陈述事实。 ||| My {1}|subj=我的{1} · is|verb=是 · broken.|pred=坏的 ||| @phone~手机,laptop~笔记本,washing machine~洗衣机',
      'I asked for a refund {1} days ago. ||| 我{1}天前就申请退款了。 ||| 给时间，让对方无法拖。 ||| I|subj=我 · asked|verb=要求 · for a refund|obj=退款 · {1} days ago.|adv={1}天前 ||| @three~三,five~五',
      'Nobody has {1} me. ||| 没有人{1}我。 ||| 说清后果。 ||| Nobody|subj=没人 · has|verb=（助动词） · {1}|verb={1} · me.|obj=我 ||| @called~打电话给,replied to~回复',
      'I am sorry for the inconvenience. ||| 给你带来不便，很抱歉。 ||| 服务行业的道歉模板。 ||| I|subj=我 · am|verb=是 · sorry|pred=抱歉 · for the inconvenience.|adv=为这些不便',
      'We will fix it {1}. ||| 我们会{1}处理。 ||| 给出承诺，别只说抱歉。 ||| We|subj=我们 · will|verb=（助动词） · fix|verb=解决 · it|obj=它 · {1}.|adv={1} ||| @right away~马上,within two days~两天内',
      'Could I speak to the manager? ||| 我能和经理谈谈吗？ ||| 投诉升级到上级。 ||| Could|verb=（助动词） · I|subj=我 · speak|verb=说话 · to the manager?|adv=和经理',
      'Thank you for your patience. ||| 谢谢你的耐心。 ||| 缓和收尾。 ||| Thank|verb=谢谢 · you|obj=你 · for your patience.|adv=为你的耐心'
    ]
  }
];

export const COURSE_7: BuiltinBook = buildBook(
  {
    id: 'sy-b7',
    title: '第 7 阶 · 实战场景',
    short: '实战',
    level: 'B1+',
    subtitle: '真场合用得上的 12 个场景：电话、预约、点餐、问路、购物、看病、银行、交通、租房、面试、投诉',
    desc: '前六阶练句型与语法骨架，这一阶把骨架落到真场合。每课按「开口第一句 → 对方会问什么 → 你怎么答 → 怎么收尾」排，学完就能真走一遍。'
  },
  LESSONS
);
