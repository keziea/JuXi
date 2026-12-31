import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第三册 · 交流句（A2 进阶）
 * 从「昨天做了什么」到「表达观点」：一般过去时、不规则动词、比较级、最高级、进行时、will、点餐、看病、现在完成、给建议、说看法。
 * 每课 9~13 句：核心句型配 3~4 个同型变体，把时态骨架练成本能。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy3l1',
    title: '第 1 课 · 昨天我做了什么',
    subtitle: '一般过去时（规则动词）',
    pattern: '主语 + 动词-ed + 过去时间',
    guide: [
      { h: '过去的事加 -ed', b: 'yesterday / last Sunday 这类过去时间出现，动词就要用过去式：stayed、visited、studied。' },
      { h: '否定用 did not', b: 'I did not go out yesterday. 否定后面动词回到原形 go。' }
    ],
    sents: [
      "Yesterday I {1} at home. ||| 昨天我{1}在家。 ||| 过去的事动词加 -ed；yesterday 表过去。 ||| Yesterday|adv=昨天 · I|subj=我 · {1}|verb={1} · at home.|adv=在家 ||| @stayed~待,rested~休息,cooked~做饭",
      "We {1} last Sunday. ||| 上周日我们{1}。 ||| last Sunday 表过去，动词用过去式。 ||| We|subj=我们 · {1}|verb={1} · last Sunday.|adv=上周日 ||| @visited the museum~参观了博物馆,played badminton~打了羽毛球,watched a film~看了电影",
      "She {1} for two hours. ||| 她{1}了两个小时。 ||| for + 时间段表示持续多久。 ||| She|subj=她 · {1}|verb={1} · for two hours.|adv=两个小时 ||| @studied~学习,cleaned the room~打扫房间,practised the piano~练钢琴",
      "I did not go out yesterday. ||| 我昨天没出门。 ||| 过去时否定：did not + 动词原形。 ||| I|subj=我 · did|verb=（助动词） · not|adv=不 · go out|verb=出门 · yesterday.|adv=昨天",
      "It was a tiring day. ||| 那是累人的一天。 ||| 过去时的 be 用 was / were。 ||| It|subj=那 · was|verb=是 · a tiring day.|pred=累人的一天"
    ]
  },
  {
    id: 'sy3l2',
    title: '第 2 课 · 上周日',
    subtitle: '不规则动词的过去式',
    pattern: 'go → went ／ have → had ／ give → gave ／ find → found ／ tell → told',
    guide: [
      { h: '常见不规则过去式', b: 'go-went、have-had、give-gave、buy-bought、make-made、find-found、tell-told、see-saw，这些必须背。' },
      { h: '双宾语顺序', b: 'tell sb sth：He told me a story. 人放前面，东西放后面。' }
    ],
    sents: [
      "I went to {1} yesterday. ||| 昨天我去了{1}。 ||| go 的过去式是 went。 ||| I|subj=我 · went|verb=去了 · to {1}|adv=到{1} · yesterday.|adv=昨天 ||| @the park~公园,the library~图书馆,the supermarket~超市",
      "We had a {1} time. ||| 我们{1}。 ||| have a good time 的过去式是 had a good time。 ||| We|subj=我们 · had|verb=度过 · a {1} time.|obj={1}的时光 ||| @good~开心,wonderful~美好,great~愉快",
      "She {1} me a gift. ||| 她{1}我一件礼物。 ||| give 的过去式是 gave，buy 的过去式是 bought。 ||| She|subj=她 · {1}|verb={1} · me|obj=我 · a gift.|obj=一件礼物 ||| @gave~给了,bought~买了,made~做了",
      "I {1} the answer at last. ||| 我终于{1}答案。 ||| find 的过去式是 found；at last 表终于。 ||| I|subj=我 · {1}|verb={1} · the answer|obj=答案 · at last.|adv=终于 ||| @found~找到了,knew~知道了",
      "He told me an interesting story. ||| 他给我讲了个有趣的故事。 ||| tell 的过去式是 told，tell sb sth 是双宾语。 ||| He|subj=他 · told|verb=讲给 · me|obj=我 · an interesting story.|obj=一个有趣的故事"
    ]
  },
  {
    id: 'sy3l3',
    title: '第 3 课 · 你昨晚做了什么',
    subtitle: '过去时的疑问与回答',
    pattern: 'Did you ...? ／ Where did you ...?',
    guide: [
      { h: '疑问用 Did + 原形', b: 'Did you watch TV last night? 有 did，动词就回到原形，不再用过去式。' },
      { h: '答语也用 did', b: 'Yes, I did. / No, I did not. 不重复整个动词。' }
    ],
    sents: [
      "Did you {1} last night? ||| 昨晚你{1}吗？ ||| 过去时疑问：Did + 主语 + 动词原形。 ||| Did|verb=（助动词） · you|subj=你 · {1}|verb={1} · last night?|adv=昨晚 ||| @watch TV~看电视,do your homework~做作业,call me~给我打电话",
      "Yes, I did. ||| 是的，我做了。 ||| 用 Did 提问，答语也用 did。 ||| Yes,|excl=是的， · I|subj=我 · did.|verb=做了",
      "No, I did not. ||| 不，我没有。 ||| 否定回答：No, I did not. 口语缩成 didn't。 ||| No,|excl=不， · I|subj=我 · did|verb=（助动词） · not.|adv=不",
      "Where did you go {1}? ||| {1}你去哪儿了？ ||| 特殊疑问句同样 did + 动词原形。 ||| Where|adv=哪里 · did|verb=（助动词） · you|subj=你 · go|verb=去 · {1}?|adv={1} ||| @yesterday~昨天,last Sunday~上周日,on Monday~周一",
      "I went to see my grandparents. ||| 我去看我爷爷奶奶了。 ||| go to see sb = 去看某人。 ||| I|subj=我 · went|verb=去 · to see|verb=看 · my grandparents.|obj=我爷爷奶奶",
      "What did she say? ||| 她说了什么？ ||| 有 did，say 用原形，不用 said。 ||| What|obj=什么 · did|verb=（助动词） · she|subj=她 · say?|verb=说"
    ]
  },
  {
    id: 'sy3l4',
    title: '第 4 课 · 比一比',
    subtitle: '比较级：-er / more + than',
    pattern: 'A is + 比较级 + than B ／ as + 原级 + as',
    guide: [
      { h: '短词加 -er', b: 'tall → taller、easy → easier；长词前面加 more：more interesting。' },
      { h: '一样用 as ... as', b: 'The red one is as good as the blue one. 中间用原级。' }
    ],
    sents: [
      "My {1} is taller than yours. ||| 我的{1}比你的高。 ||| 比较级 taller + than。 ||| My {1}|subj=我的{1} · is|verb=是 · taller|pred=更高的 · than yours.|adv=比你的 ||| @brother~哥哥,sister~姐姐,friend~朋友",
      "This book is {1} than that one. ||| 这本书比那本{1}。 ||| 比较级后面接 than。 ||| This book|subj=这本书 · is|verb=是 · {1}|pred={1} · than that one.|adv=比那本 ||| @easier~容易,more interesting~有趣,cheaper~便宜",
      "I am two years {1} than my brother. ||| 我比我弟弟大两岁。 ||| 年龄比较：数字 + years + older / younger + than。 ||| I|subj=我 · am|verb=是 · two years|adv=两岁 · {1}|pred={1} · than my brother.|adv=比我弟弟 ||| @older~大,younger~小",
      "Which one is {1}? ||| 哪一个更{1}？ ||| 两者比较用比较级提问。 ||| Which one|subj=哪一个 · is|verb=是 · {1}?|pred={1} ||| @better~好,worse~差,bigger~大",
      "The red one is as good as the blue one. ||| 红的和蓝的一样好。 ||| as + 原级 + as = 和……一样。 ||| The red one|subj=红的 · is|verb=是 · as good|pred=一样好 · as the blue one.|adv=和蓝的"
    ]
  },
  {
    id: 'sy3l5',
    title: '第 5 课 · 最……',
    subtitle: '最高级：the + 最高级 + in / of',
    pattern: 'the + 最高级 + 名词 + in / of + 范围',
    guide: [
      { h: '最高级前面必带 the', b: 'the tallest、the most beautiful；丢了 the 就变成「很高」而不是「最高」。' },
      { h: '范围用 in / of', b: 'in our class（在班里）、of all the seasons（在所有季节里）。' }
    ],
    sents: [
      "{1} is the tallest in our class. ||| {1}是我们班最高的。 ||| 最高级前面加 the，范围用 in + 集体。 ||| {1}|subj={1} · is|verb=是 · the tallest|pred=最高的 · in our class.|adv=在我们班 ||| @Li Ming~李明,Wang Fang~王芳,Tom~汤姆",
      "It is the {1} city in China. ||| 它是中国{1}的城市。 ||| the + 最高级 + 名词 + in + 范围。 ||| It|subj=它 · is|verb=是 · the {1} city|pred={1}的城市 · in China.|adv=在中国 ||| @biggest~最大,most beautiful~最美,busiest~最忙",
      "This is my {1} day here. ||| 这是我在这儿{1}的一天。 ||| 最高级也可以修饰个人经历：my best day。 ||| This|subj=这 · is|verb=是 · my {1} day|pred=我{1}的一天 · here.|adv=在这儿 ||| @best~最好,worst~最糟,happiest~最快乐",
      "Which is the {1}, this one or that one? ||| 哪个{1}，这个还是那个？ ||| 在几个里挑最，用最高级 + or 并列。 ||| Which|subj=哪个 · is|verb=是 · the {1},|pred={1} · this one|subj=这个 · or|conn=还是 · that one?|subj=那个 ||| @cheapest~最便宜,heaviest~最重,newest~最新",
      "Of all the seasons, I like autumn best. ||| 所有季节里我最喜欢秋天。 ||| Of all ... 开头点范围，best 放句尾。 ||| Of all the seasons,|adv=在所有季节里 · I|subj=我 · like|verb=喜欢 · autumn|obj=秋天 · best.|adv=最"
    ]
  },
  {
    id: 'sy3l6',
    title: '第 6 课 · 正在做什么',
    subtitle: '现在进行时 be + doing',
    pattern: 'be + doing 表此刻正在做',
    guide: [
      { h: 'be 要跟主语变', b: 'I am doing / She is doing / They are doing。' },
      { h: 'now 与 be quiet', b: '进行时常配 now；提醒别人安静说 Please be quiet.。' }
    ],
    sents: [
      "What are you {1} now? ||| 你现在在{1}什么？ ||| 正在进行：be + doing，疑问把 be 提前。 ||| What|obj=什么 · are|verb=是 · you|subj=你 · {1}|verb={1} · now?|adv=现在 ||| @doing~做,watching~看,reading~读",
      "I am {1} my homework. ||| 我正在{1}作业。 ||| am + doing 表此刻正在做。 ||| I|subj=我 · am|verb=正在 · {1}|verb={1} · my homework.|obj=我的作业 ||| @doing~做,writing~写,checking~检查",
      "She is {1} in her room. ||| 她正在房间里{1}。 ||| 三单用 is + doing。 ||| She|subj=她 · is|verb=正在 · {1}|verb={1} · in her room.|adv=在她房间 ||| @reading~看书,sleeping~睡觉,singing~唱歌",
      "They are {1} on the playground. ||| 他们正在操场上{1}。 ||| 复数主语用 are + doing。 ||| They|subj=他们 · are|verb=正在 · {1}|verb={1} · on the playground.|adv=在操场上 ||| @running~跑步,playing basketball~打篮球,jumping~跳",
      "Please be quiet. The baby is sleeping. ||| 请安静，宝宝在睡觉。 ||| be quiet = 安静；进行时说明此刻正在发生。 ||| Please|excl=请 · be|verb=保持 · quiet.|pred=安静 · The baby|subj=宝宝 · is|verb=正在 · sleeping.|verb=睡觉"
    ]
  },
  {
    id: 'sy3l7',
    title: '第 7 课 · 明天会怎样',
    subtitle: 'will + 动词原形',
    pattern: 'will + 动词原形 表将来',
    guide: [
      { h: 'will 后面永远原形', b: 'I will call you. 不加 to，也不加 -s。' },
      { h: '疑问提前 will', b: 'Will you come with me? 回答 Yes, I will. / No, I will not.' }
    ],
    sents: [
      "I will {1} tomorrow. ||| 我明天会{1}。 ||| will + 动词原形表将来。 ||| I|subj=我 · will|verb=会 · {1}|verb={1} · tomorrow.|adv=明天 ||| @call you~给你打电话,come back~回来,finish it~完成它",
      "It will {1} tomorrow. ||| 明天会{1}。 ||| 说天气将来用 It will + 动词。 ||| It|subj=天 · will|verb=会 · {1}|verb={1} · tomorrow.|adv=明天 ||| @rain~下雨,snow~下雪,be sunny~是晴天",
      "Will you {1} with me? ||| 你会和我一起{1}吗？ ||| Will you ...? 表请求或询问意愿。 ||| Will|verb=会 · you|subj=你 · {1}|verb={1} · with me?|adv=和我一起 ||| @go~去,come~来,stay~待着",
      "I think it will be fine. ||| 我想会没事的。 ||| I think + 句子，表推测。 ||| I|subj=我 · think|verb=想 · it|subj=它 · will|verb=会 · be|verb=是 · fine.|pred=好的",
      "Do not worry. Everything will be all right. ||| 别担心，一切都会好的。 ||| 否定祈使句：Do not + 动词原形。 ||| Do|verb=（助动词） · not|adv=别 · worry.|verb=担心 · Everything|subj=一切 · will|verb=会 · be|verb=是 · all right.|pred=好的"
    ]
  },
  {
    id: 'sy3l8',
    title: '第 8 课 · 在餐馆点餐',
    subtitle: '点单、要菜单、结账',
    pattern: 'A table for two ／ May I have ...? ／ Could we have the bill?',
    guide: [
      { h: 'May I have 更客气', b: 'May I have the menu, please? 比 I want 客气得多。' },
      { h: '账单是 the bill', b: 'Could we have the bill, please? 是结账最常用的说法。' }
    ],
    sents: [
      "A table for {1}, please. ||| 请给我一个{1}的桌子。 ||| 进餐厅先说人数：A table for two, please. ||| A table|obj=一张桌子 · for {1},|adv=给{1} · please.|excl=请 ||| @two~两个人,three~三个人,four~四个人",
      "May I have the menu, please? ||| 请给我菜单好吗？ ||| May I have ...? 是最客气的点单说法。 ||| May|verb=可以 · I|subj=我 · have|verb=拿 · the menu,|obj=菜单 · please?|excl=请",
      "I would like {1} for the main course. ||| 主菜我想要{1}。 ||| for the main course 说明是主菜。 ||| I|subj=我 · would like|verb=想要 · {1}|obj={1} · for the main course.|adv=作为主菜 ||| @beef noodles~牛肉面,chicken rice~鸡肉饭,fish soup~鱼汤",
      "Could we have the bill, please? ||| 我们可以结账吗？ ||| the bill 是账单；Could we ... 更客气。 ||| Could|verb=可以 · we|subj=我们 · have|verb=拿 · the bill,|obj=账单 · please?|excl=请",
      "The food here is really delicious. ||| 这儿的菜真好吃。 ||| here 放名词后修饰；really 加强语气。 ||| The food|subj=菜 · here|adv=这儿的 · is|verb=是 · really delicious.|pred=真好吃"
    ]
  },
  {
    id: 'sy3l9',
    title: '第 9 课 · 我有点不舒服',
    subtitle: '说症状与给建议',
    pattern: 'I have a + 症状 ／ You should + 动词原形',
    guide: [
      { h: '症状用 have a', b: 'I have a headache / a cold / a fever，不说 I am headache。' },
      { h: 'should 表应该', b: 'You should drink more water. should 后面用原形。' }
    ],
    sents: [
      "What is the matter with you? ||| 你怎么了？ ||| What is the matter with ...? 是问「哪里不舒服」的固定说法。 ||| What|subj=什么 · is|verb=是 · the matter|pred=问题 · with you?|adv=你",
      "I have a {1}. ||| 我{1}。 ||| 生病用 have a + 症状。 ||| I|subj=我 · have|verb=有 · a {1}.|obj={1} ||| @headache~头疼,cold~感冒,fever~发烧",
      "You should {1}. ||| 你应该{1}。 ||| should + 动词原形，表建议。 ||| You|subj=你 · should|verb=应该 · {1}.|verb={1} ||| @drink more water~多喝水,see a doctor~看医生,take a rest~休息一下",
      "I feel {1} today. ||| 我今天感觉{1}。 ||| feel + 形容词表身体感觉。 ||| I|subj=我 · feel|verb=感觉 · {1}|pred={1} · today.|adv=今天 ||| @sick~不舒服,tired~累,much better~好多了",
      "Take this medicine three times a day. ||| 这药一天吃三次。 ||| three times a day = 一天三次。 ||| Take|verb=吃 · this medicine|obj=这药 · three times|adv=三次 · a day.|adv=一天"
    ]
  },
  {
    id: 'sy3l10',
    title: '第 10 课 · 我做过的事',
    subtitle: '现在完成时 have + 过去分词',
    pattern: 'have / has + 过去分词 ／ Have you ever ...? ／ for + 时间段',
    guide: [
      { h: 'ever 问经历', b: 'Have you ever been to Beijing? 问「有没有过这种经历」。' },
      { h: 'for 表持续', b: 'I have lived here for two years. for + 一段时间，表示一直持续到现在。' }
    ],
    sents: [
      "I have {1} this book. ||| 我{1}这本书。 ||| have + 过去分词，表已完成。 ||| I|subj=我 · have|verb=已经 · {1}|verb={1} · this book.|obj=这本书 ||| @read~读过,finished~读完,bought~买了",
      "Have you ever {1}? ||| 你{1}过吗？ ||| Have you ever + 过去分词? 问经历。 ||| Have|verb=（助动词） · you|subj=你 · ever|adv=曾经 · {1}?|verb={1} ||| @been to Beijing~去过北京,seen a panda~见过熊猫,eaten sushi~吃过寿司",
      "I have {1} here for two years. ||| 我在这儿{1}两年了。 ||| have + 过去分词 + for + 时间段，表示持续到现在。 ||| I|subj=我 · have|verb=已经 · {1}|verb={1} · here|adv=在这儿 · for two years.|adv=两年 ||| @lived~住,studied~学习,worked~工作",
      "She has just {1}. ||| 她刚刚{1}。 ||| 三单用 has；just 表刚刚。 ||| She|subj=她 · has|verb=已经 · just|adv=刚刚 · {1}.|verb={1} ||| @left~离开,arrived~到了,finished her homework~写完作业",
      "I have never been there. ||| 我从没去过那儿。 ||| never 放过去分词前表从未。 ||| I|subj=我 · have|verb=已经 · never|adv=从未 · been|verb=去过 · there.|adv=那儿"
    ]
  },
  {
    id: 'sy3l11',
    title: '第 11 课 · 给你个建议',
    subtitle: 'should / Why do not you / had better',
    pattern: 'You should ... ／ Why do not you ...? ／ You had better ...',
    guide: [
      { h: '三档语气', b: 'should 最常用；Why do not you ...? 更委婉；had better 带提醒意味。' },
      { h: '虚拟语气一句', b: 'If I were you, I would wait. 用 were 不用 was，这是固定说法。' }
    ],
    sents: [
      "You should {1} every day. ||| 你应该每天{1}。 ||| should + 动词原形，给建议。 ||| You|subj=你 · should|verb=应该 · {1}|verb={1} · every day.|adv=每天 ||| @read aloud~大声朗读,keep a diary~写日记,review the words~复习单词",
      "Why do not you {1}? ||| 你为什么不{1}呢？ ||| Why do not you + 动词原形? 提建议的常用问法。 ||| Why|adv=为什么 · do|verb=（助动词） · not|adv=不 · you|subj=你 · {1}?|verb={1} ||| @ask your teacher~问问你的老师,take a break~休息一下,try again~再试一次",
      "It is a good idea to {1}. ||| {1}是个好主意。 ||| It is a good idea to + 动词原形，评价建议。 ||| It|subj=这 · is|verb=是 · a good idea|pred=一个好主意 · to {1}.|attr={1} ||| @join the club~加入社团,read more~多读书,start early~早点开始",
      "You had better {1}. ||| 你最好{1}。 ||| had better + 动词原形，语气比 should 强。 ||| You|subj=你 · had better|verb=最好 · {1}.|verb={1} ||| @go now~现在走,be careful~小心点,tell him~告诉他",
      "If I were you, I would wait. ||| 我要是你就等一下。 ||| 虚拟语气用 If I were you，不用 was。 ||| If|conn=如果 · I|subj=我 · were|verb=是 · you,|pred=你 · I|subj=我 · would|verb=会 · wait.|verb=等"
    ]
  },
  {
    id: 'sy3l12',
    title: '第 12 课 · 我觉得……',
    subtitle: '表达观点与回应观点',
    pattern: 'I think ... ／ In my opinion, ... ／ What do you think of ...?',
    guide: [
      { h: '观点开头三种', b: 'I think ...（最口语）、In my opinion, ...（稍正式）、What do you think of ...?（问对方）。' },
      { h: '同意怎么说', b: 'I agree with you. / That is a good point. 两句都能接住对方的话。' }
    ],
    sents: [
      "I think {1} is very useful. ||| 我觉得{1}很有用。 ||| I think + 句子，最常用的观点开头。 ||| I|subj=我 · think|verb=觉得 · {1}|subj={1} · is|verb=是 · very useful.|pred=很有用 ||| @reading~阅读,listening~听力,speaking~口语",
      "In my opinion, {1}. ||| 在我看来，{1}。 ||| In my opinion 是正式一点的观点开头。 ||| In my opinion,|adv=在我看来 · {1}.|subj={1} ||| @practice makes perfect~熟能生巧,learning takes time~学习需要时间,everyone can improve~每个人都能进步",
      "What do you think of {1}? ||| 你觉得{1}怎么样？ ||| What do you think of + 名词? 问对方看法。 ||| What|obj=什么 · do|verb=（助动词） · you|subj=你 · think|verb=认为 · of {1}?|adv=关于{1} ||| @this film~这部电影,his idea~他的主意,our plan~我们的计划",
      "I agree with you. ||| 我同意你。 ||| agree with + 人 = 同意某人的看法。 ||| I|subj=我 · agree|verb=同意 · with you.|adv=和你",
      "That is a good point. ||| 这个看法不错。 ||| 回应对方观点：That is a good point. ||| That|subj=这 · is|verb=是 · a good point.|pred=一个好的看法"
    ]
  }
];

export const COURSE_3: BuiltinBook = buildBook(
  {
    id: 'sy-b3',
    title: '鹿鸣课程 · 第三阶 · 进阶 · 交流句',
    short: '鹿鸣 · 第三阶',
    level: 'A2',
    subtitle: '过去时讲故事、比一比、正在做、将来、点餐、看病、说观点：12 课时态与场景',
    desc: 'A2 进阶：规则与不规则过去式、比较级最高级、进行时、will、现在完成、should 建议与观点表达。'
  },
  LESSONS
);
