import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第五阶 · 进阶（B2 复合句）
 * 从「会造句」到「会写复合句」：宾语从句、时间状语从句、原因 / 结果 / 目的、定语从句、条件句与情态，
 * 最后用一段志愿者活动的小对话收口。每课 6 句，全部是完整句。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy5l1',
    title: '第 1 课 · 宾语从句',
    subtitle: 'think / say / know + that / where / whether 引导的从句',
    pattern: 'I think that + 句子 ／ Do you know where + 主语 + 动词？',
    guide: [
      { h: 'that 只连接，不翻译', b: 'I think that English is useful. 里的 that 只起连接作用，中文里不翻出来，口语里也可以省掉。' },
      { h: '从句也要用陈述语序', b: '疑问词引导的宾语从句照样是「疑问词 + 主语 + 动词」：Do you know where he lives? 不能说 where does he live。' }
    ],
    sents: [
      'I think that English is very useful. ||| 我认为英语非常有用。 ||| 宾语从句用 that 引导，that 只起连接作用，不翻译。 ||| I|subj=我 · think|verb=认为 · that|conn=（引导词） · English|subj=英语 · is|verb=是 · very useful.|pred=非常有用',
      'She said that she would come back tomorrow. ||| 她说她明天会回来。 ||| 主句用过去时 said，从句里的 will 要变成 would。 ||| She|subj=她 · said|verb=说 · that|conn=（引导词） · she|subj=她 · would come back|verb=会回来 · tomorrow.|adv=明天',
      'Do you know where he lives? ||| 你知道他住在哪里吗？ ||| 含疑问词的宾语从句用陈述语序：where he lives，不是 where does he live。 ||| Do|verb=（助动词） · you|subj=你 · know|verb=知道 · where|conn=哪里 · he|subj=他 · lives?|verb=住',
      'I do not know whether he will join us. ||| 我不知道他是否会加入我们。 ||| 表示「是否」用 whether 或 if，书面语里 whether 更稳。 ||| I|subj=我 · do|verb=（助动词） · not|adv=不 · know|verb=知道 · whether|conn=是否 · he|subj=他 · will join|verb=会加入 · us.|obj=我们',
      'He told me that he had finished his homework. ||| 他告诉我他已经做完作业了。 ||| 从句的动作先于主句发生，用过去完成时 had finished。 ||| He|subj=他 · told|verb=告诉 · me|obj=我 · that|conn=（引导词） · he|subj=他 · had finished|verb=已经做完 · his homework.|obj=他的作业',
      'I am sure that you will do well in the exam. ||| 我确信你会在考试中表现出色。 ||| be sure that... = 确信……，that 从句说明确信的内容。 ||| I|subj=我 · am|verb=是 · sure|pred=确信的 · that|conn=（引导词） · you|subj=你 · will do|verb=会做 · well|adv=好 · in the exam.|adv=在考试中'
    ]
  },
  {
    id: 'sy5l2',
    title: '第 2 课 · 时间状语从句',
    subtitle: 'when / after / as soon as / since / while / until',
    pattern: 'When + 从句, 主句 ／ 主句 + until + 从句',
    guide: [
      { h: '先发生的在前，后发生的在主句', b: 'After we finished lunch, we went for a walk. 从句在前时后面加逗号；放在后面就不加。' },
      { h: '主将从现', b: 'I will call you as soon as I arrive. 时间状语从句里用一般现在时表示将来，不用 will。' }
    ],
    sents: [
      'When I got home, my mother was cooking dinner. ||| 我到家时，妈妈正在做晚饭。 ||| when 引导时间状语从句；主句用过去进行时表示当时正在发生。 ||| When|conn=当……时 · I|subj=我 · got home,|verb=到家， · my mother|subj=我的妈妈 · was cooking|verb=正在做 · dinner.|obj=晚饭',
      'After we finished lunch, we went for a walk. ||| 吃完午饭，我们去散步了。 ||| after 引导的从句在前时，从句和主句都用一般过去时。 ||| After|conn=在……之后 · we|subj=我们 · finished|verb=吃完 · lunch,|obj=午饭， · we|subj=我们 · went|verb=去 · for a walk.|adv=散步',
      'I will call you as soon as I arrive. ||| 我一到就给你打电话。 ||| as soon as = 一……就……，从句用一般现在时表将来。 ||| I|subj=我 · will call|verb=会给……打电话 · you|obj=你 · as soon as|conn=一……就 · I|subj=我 · arrive.|verb=到达',
      'She has lived here since she was a child. ||| 她从小就住在这里。 ||| since 引导的从句用一般过去时，主句用现在完成时。 ||| She|subj=她 · has lived|verb=一直住 · here|adv=这里 · since|conn=自从 · she|subj=她 · was|verb=是 · a child.|pred=一个孩子',
      'While I was reading, my brother was playing games. ||| 我在看书的时候，弟弟在打游戏。 ||| while 强调两个动作同时进行，常用进行时。 ||| While|conn=当……的时候 · I|subj=我 · was reading,|verb=在看书， · my brother|subj=我的弟弟 · was playing|verb=在打 · games.|obj=游戏',
      'We stayed at home until the rain stopped. ||| 我们待在家里直到雨停。 ||| until 表示「直到……为止」，主句动作一直延续。 ||| We|subj=我们 · stayed|verb=待 · at home|adv=在家 · until|conn=直到 · the rain|subj=雨 · stopped.|verb=停了'
    ]
  },
  {
    id: 'sy5l3',
    title: '第 3 课 · 原因、结果与目的',
    subtitle: 'because / so ... that / so that / in case',
    pattern: 'because + 原因 ／ so + 形容词 + that + 结果 ／ so that + 目的',
    guide: [
      { h: 'because 答 why，so 说结果', b: 'because 引导原因，so 引导结果；同一个句子里不要 because 和 so 连用。' },
      { h: 'so that 表目的，常带 can / could', b: 'I got up early so that I could catch the first bus. 也是为了……，所以后面常用 could。' }
    ],
    sents: [
      'I stayed up late because I had a lot of work to do. ||| 我熬夜了，因为有很多工作要做。 ||| because 引导原因状语从句，用来回答 why。 ||| I|subj=我 · stayed up|verb=熬夜 · late|adv=很晚 · because|conn=因为 · I|subj=我 · had|verb=有 · a lot of work|obj=很多工作 · to do.|attr=要做',
      'It was so cold that we stayed inside all day. ||| 天太冷了，我们一整天都待在屋里。 ||| so + 形容词 + that 从句 = 如此……以至于…… ||| It|subj=天气 · was|verb=是 · so cold|pred=如此冷 · that|conn=以至于 · we|subj=我们 · stayed|verb=待 · inside|adv=在屋里 · all day.|adv=一整天',
      'I got up early so that I could catch the first bus. ||| 我早起是为了能赶上第一班公交车。 ||| so that 引导目的状语从句，常与 could / can 连用。 ||| I|subj=我 · got up|verb=起床 · early|adv=早 · so that|conn=为了 · I|subj=我 · could catch|verb=能赶上 · the first bus.|obj=第一班公交车',
      'She was late for class because her bike broke down. ||| 她上课迟到了，因为她的自行车坏了。 ||| break down =（机器、车辆）出故障。 ||| She|subj=她 · was|verb=是 · late|pred=迟到的 · for class|adv=上课 · because|conn=因为 · her bike|subj=她的自行车 · broke down.|verb=坏了',
      'The film was so boring that many people left early. ||| 电影太无聊了，很多人提前离场。 ||| so...that 结构里，so 后面接形容词 boring。 ||| The film|subj=这部电影 · was|verb=是 · so boring|pred=如此无聊 · that|conn=以至于 · many people|subj=很多人 · left|verb=离开 · early.|adv=提前',
      'Take an umbrella in case it rains this afternoon. ||| 带把伞，以防今天下午下雨。 ||| in case = 以防万一，后面的从句不用 will。 ||| Take|verb=拿 · an umbrella|obj=一把伞 · in case|conn=以防 · it|subj=天 · rains|verb=下雨 · this afternoon.|adv=今天下午'
    ]
  },
  {
    id: 'sy5l4',
    title: '第 4 课 · 定语从句',
    subtitle: 'who / that / which / whose / when / where',
    pattern: '先行词（人）+ who / that + 从句 ／ 先行词（物）+ that / which + 从句',
    guide: [
      { h: '人用 who，物用 that / which', b: '先行词是人用 who，是物用 that 或 which；关系代词在从句里作宾语时可以省略。' },
      { h: 'whose 表所属，when / where 表时间地点', b: 'whose father = 那个人的爸爸；the day when... = ……的那一天；the city where... = ……的那座城市。' }
    ],
    sents: [
      'The man who lives next door is a doctor. ||| 住在隔壁的那个男人是一名医生。 ||| 先行词是人，关系代词用 who 或 that。 ||| The man|subj=那个男人 · who|conn=（关系代词） · lives|verb=住 · next door|adv=在隔壁 · is|verb=是 · a doctor.|pred=一名医生',
      'This is the book that I bought yesterday. ||| 这就是我昨天买的那本书。 ||| 先行词是物，关系代词用 that 或 which，作宾语时可以省略。 ||| This|subj=这 · is|verb=是 · the book|pred=那本书 · that|conn=（关系代词） · I|subj=我 · bought|verb=买了 · yesterday.|adv=昨天',
      'The girl whose father is a teacher sits in front of me. ||| 她爸爸是老师的那个女孩坐在我前面。 ||| whose 表示所属关系：whose father = 她的爸爸。 ||| The girl|subj=那个女孩 · whose father|attr=她的爸爸 · is|verb=是 · a teacher|pred=老师 · sits|verb=坐 · in front of me.|adv=在我前面',
      'I still remember the day when we first met. ||| 我仍然记得我们初次见面的那一天。 ||| 先行词是时间 the day，关系副词用 when。 ||| I|subj=我 · still|adv=仍然 · remember|verb=记得 · the day|obj=那一天 · when|conn=（关系副词） · we|subj=我们 · first|adv=第一次 · met.|verb=见面',
      'The city where I grew up has changed a lot. ||| 我长大的那座城市变了很多。 ||| 先行词是地点 the city，关系副词用 where。 ||| The city|subj=那座城市 · where|conn=（关系副词） · I|subj=我 · grew up|verb=长大 · has changed|verb=变了 · a lot.|adv=很多',
      'This is the reason why he was late. ||| 这就是他迟到的原因。 ||| the reason why... = ……的原因，why 引导定语从句。 ||| This|subj=这 · is|verb=是 · the reason|pred=原因 · why|conn=（关系副词） · he|subj=他 · was|verb=是 · late.|pred=迟到的'
    ]
  },
  {
    id: 'sy5l5',
    title: '第 5 课 · 条件句与情态',
    subtitle: 'if 主将从现 / unless / should / must ... or / 虚拟条件',
    pattern: 'If + 一般现在时, 主句 will do ／ If + 过去时, 主句 would do',
    guide: [
      { h: '真实条件：主将从现', b: 'If it rains tomorrow, we will stay at home. 从句用一般现在时，主句用 will。' },
      { h: '与现在相反的假设', b: 'If I had more time, I would learn the guitar. 从句用过去时，主句用 would + 动词原形。' }
    ],
    sents: [
      'If it rains tomorrow, we will stay at home. ||| 如果明天下雨，我们就待在家里。 ||| if 条件句：主将从现（主句用 will，从句用一般现在时）。 ||| If|conn=如果 · it|subj=天 · rains|verb=下雨 · tomorrow,|adv=明天， · we|subj=我们 · will stay|verb=会待 · at home.|adv=在家',
      'You will pass the test if you work hard. ||| 如果你努力，你会通过考试的。 ||| 条件从句放在主句后面，意思不变。 ||| You|subj=你 · will pass|verb=会通过 · the test|obj=考试 · if|conn=如果 · you|subj=你 · work|verb=努力 · hard.|adv=努力地',
      'Unless you hurry, you will miss the bus. ||| 除非你快点，否则你会错过公交车。 ||| unless = if...not，本身有否定意思，从句里不再加 not。 ||| Unless|conn=除非 · you|subj=你 · hurry,|verb=赶快， · you|subj=你 · will miss|verb=会错过 · the bus.|obj=公交车',
      'You should drink more water if you feel tired. ||| 如果你觉得累，就应该多喝水。 ||| should = 应该，表示建议。 ||| You|subj=你 · should drink|verb=应该喝 · more water|obj=更多的水 · if|conn=如果 · you|subj=你 · feel|verb=觉得 · tired.|pred=累',
      'We must leave now, or we will be late for the meeting. ||| 我们必须现在走，否则开会要迟到了。 ||| 「陈述句 + or + 结果」表示「否则」。 ||| We|subj=我们 · must leave|verb=必须离开 · now,|adv=现在， · or|conn=否则 · we|subj=我们 · will be|verb=会 · late|pred=迟到的 · for the meeting.|adv=开会',
      'If I had more time, I would learn the guitar. ||| 如果我有更多时间，我就会学吉他。 ||| 与现在事实相反：从句用过去时，主句用 would + 动词原形。 ||| If|conn=如果 · I|subj=我 · had|verb=有 · more time,|obj=更多时间， · I|subj=我 · would learn|verb=会学 · the guitar.|obj=吉他'
    ]
  },
  {
    id: 'sy5l6',
    title: '第 6 课 · 小对话：一次志愿者活动',
    subtitle: '把宾语从句、时间状语从句、定语从句放进一段真实对话',
    pattern: 'Have you ever ...? ／ What did you do? ／ I hope I can ...',
    guide: [
      { h: '问经历用现在完成时', b: 'Have you ever worked as a volunteer? 问的是到目前为止的经历。' },
      { h: '有具体过去时间就用一般过去时', b: 'last summer、yesterday、in 2020 这类时间出现时，动词用过去式：I worked at a hospital last summer.' }
    ],
    sents: [
      'Have you ever worked as a volunteer? ||| 你当过志愿者吗？ ||| 现在完成时 have you ever... 问过去的经历。 ||| Have|verb=（助动词） · you|subj=你 · ever|adv=曾经 · worked|verb=工作过 · as a volunteer?|adv=当志愿者',
      'Yes, I worked at a hospital last summer. ||| 是的，我去年夏天在一家医院做过。 ||| 有具体过去时间 last summer，用一般过去时。 ||| Yes,|excl=是的， · I|subj=我 · worked|verb=工作过 · at a hospital|adv=在一家医院 · last summer.|adv=去年夏天',
      'What did you do there? ||| 你在那里做什么？ ||| 特殊疑问句的过去式：What did + 主语 + 动词原形。 ||| What|obj=什么 · did|verb=（助动词） · you|subj=你 · do|verb=做 · there?|adv=在那里',
      'I helped the nurses take care of sick children. ||| 我帮助护士照顾生病的孩子。 ||| help sb. do sth. = 帮助某人做某事，动词前不加 to。 ||| I|subj=我 · helped|verb=帮助 · the nurses|obj=护士们 · take care of|verb=照顾 · sick children.|obj=生病的孩子',
      'That sounds meaningful. Will you go again? ||| 那听起来很有意义。你还会去吗？ ||| sound + 形容词 = 听起来…… ||| That|subj=那 · sounds|verb=听起来 · meaningful.|pred=有意义的 · Will|verb=会 · you|subj=你 · go|verb=去 · again?|adv=再次',
      'I hope I can do more volunteer work this year. ||| 我希望今年能做更多志愿工作。 ||| I hope + 主语 + can + 动词原形，表达自己的愿望。 ||| I|subj=我 · hope|verb=希望 · I|subj=我 · can do|verb=能做 · more volunteer work|obj=更多志愿工作 · this year.|adv=今年'
    ]
  }
];

export const COURSE_5: BuiltinBook = buildBook(
  {
    id: 'sy-b5',
    title: '鹿鸣课程 · 第五阶 · 进阶 · 复合句',
    short: '鹿鸣 · 第五阶',
    level: 'B2',
    subtitle: '宾语从句、时间状语、因果目的、定语从句与条件句',
    desc: 'B2 进阶：把两个简单句连成复合句——宾语从句、时间状语从句、原因与结果、定语从句、条件句与情态，最后一课用一段志愿者活动的小对话收口。'
  },
  LESSONS
);
