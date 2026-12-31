import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第四册 · 表达句（B1 提升）
 * 现在完成时、表达观点、被动语态、条件句、定语从句、转述、愿望与建议，最后用「难忘的旅行」小对话收口。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy4l1',
    title: '第 1 课 · 经历',
    subtitle: '现在完成时：have / has + 过去分词，for 与 since',
    pattern: 'have / has + 过去分词 ／ for + 时间段 ／ since + 时间点',
    guide: [
      { h: '现在完成时说「到现在为止」', b: 'have been to 去过（人已回来）、have lived here for ten years 一直住到现在：动作和现在有关系。' },
      { h: 'for 与 since', b: 'for 后接一段时间（for ten years），since 后接时间点或一般过去时的从句（since he was six）。' }
    ],
    sents: [
      "I have never been to Shanghai. ||| 我从来没去过上海。 ||| have been to + 地方 = 去过某地（现在已经回来）。 ||| I|subj=我 · have|verb=（助动词） · never|adv=从未 · been|verb=去过 · to Shanghai.|adv=到上海",
      "She has already finished her homework. ||| 她已经写完作业了。 ||| already 放在 have / has 和过去分词中间。 ||| She|subj=她 · has|verb=（助动词） · already|adv=已经 · finished|verb=完成 · her homework.|obj=她的作业",
      "Have you ever seen a real dolphin? ||| 你见过真正的海豚吗？ ||| ever 用在疑问句里 = 曾经。 ||| Have|verb=（助动词） · you|subj=你 · ever|adv=曾经 · seen|verb=见过 · a real dolphin?|obj=一只真正的海豚",
      "We have lived in this city for ten years. ||| 我们在这座城市住了十年了。 ||| for + 时间段，配合现在完成时表持续。 ||| We|subj=我们 · have|verb=（助动词） · lived|verb=住 · in this city|adv=在这座城市 · for ten years.|adv=十年了",
      "He has learned English since he was six. ||| 他从六岁起就学英语了。 ||| since + 时间点，后面的从句用一般过去时。 ||| He|subj=他 · has|verb=（助动词） · learned|verb=学 · English|obj=英语 · since he was six.|adv=从他六岁起",
      "I haven't decided where to go yet. ||| 我还没决定去哪里。 ||| yet 用在否定句句尾 = 还（没）。 ||| I|subj=我 · haven't|verb=还没有 · decided|verb=决定 · where to go|obj=去哪里 · yet.|adv=还"
    ]
  },
  {
    id: 'sy4l2',
    title: '第 2 课 · 我的观点',
    subtitle: '表达看法：In my opinion / I think / agree with',
    pattern: 'In my opinion, ... ／ I think + 句子 ／ It is + 名词 + to do sth.',
    guide: [
      { h: '先给立场再给理由', b: 'In my opinion, ... 开头最正式；口语里 I think ... 更常用；同意别人用 I agree with you.' },
      { h: 'It is ... to do', b: 'It is our duty to help those in need. 里 it 是形式主语，真正的主语是不定式 to help ...。' }
    ],
    sents: [
      "In my opinion, reading is more important than playing games. ||| 在我看来，阅读比玩游戏更重要。 ||| In my opinion = 在我看来。 ||| In my opinion,|adv=在我看来， · reading|subj=阅读 · is|verb=是 · more important|pred=更重要 · than playing games.|adv=比玩游戏",
      "I think we should protect the environment. ||| 我认为我们应该保护环境。 ||| I think + 句子；protect the environment 保护环境。 ||| I|subj=我 · think|verb=认为 · we|subj=我们 · should|verb=应该 · protect|verb=保护 · the environment.|obj=环境",
      "I agree with you, but I see it differently. ||| 我同意你的看法，但我有不同的理解。 ||| agree with sb. = 同意某人。 ||| I|subj=我 · agree|verb=同意 · with you,|adv=你 · but|conn=但是 · I|subj=我 · see|verb=看待 · it|obj=它 · differently.|adv=不同地",
      "Some people believe that money is everything. ||| 有些人认为金钱就是一切。 ||| believe that + 句子 = 认为…… ||| Some people|subj=有些人 · believe|verb=认为 · that|conn=（从句开头） · money|subj=金钱 · is|verb=是 · everything.|pred=一切",
      "As far as I know, he is a kind man. ||| 据我所知，他是个善良的人。 ||| As far as I know = 据我所知。 ||| As far as I know,|adv=据我所知， · he|subj=他 · is|verb=是 · a kind man.|pred=一个善良的人",
      "It is our duty to help those in need. ||| 帮助有需要的人是我们的责任。 ||| It is + 名词 + to do sth.，it 是形式主语。 ||| It|subj=（占位的它） · is|verb=是 · our duty|pred=我们的责任 · to help those in need.|subj=帮助有需要的人"
    ]
  },
  {
    id: 'sy4l3',
    title: '第 3 课 · 被动语态',
    subtitle: 'be + 过去分词：is spoken / was built / will be built',
    pattern: '主语 + be + 过去分词（+ by + 人）',
    guide: [
      { h: '被动：先说被做的东西', b: 'English is spoken all over the world. 英语是「被说」的，所以用 be + 过去分词。' },
      { h: 'be 随时间变，分词不变', b: 'is spoken（现在）、was built（过去）、will be built（将来），变的只是 be，过去分词始终不动。' }
    ],
    sents: [
      "English is spoken all over the world. ||| 全世界都在说英语。 ||| 被动语态：be + 过去分词；is spoken = 被说。 ||| English|subj=英语 · is|verb=（被） · spoken|verb=说 · all over the world.|adv=全世界",
      "The bridge was built in 1998. ||| 这座桥建于 1998 年。 ||| 过去的被动：was + 过去分词。 ||| The bridge|subj=这座桥 · was|verb=（被） · built|verb=建造 · in 1998.|adv=在 1998 年",
      "Our classroom is cleaned every day. ||| 我们的教室每天都被打扫。 ||| is cleaned = 被打扫；every day 表频率。 ||| Our classroom|subj=我们的教室 · is|verb=（被） · cleaned|verb=打扫 · every day.|adv=每天",
      "A new library will be built next year. ||| 明年将建一座新图书馆。 ||| 将来时的被动：will be + 过去分词。 ||| A new library|subj=一座新图书馆 · will be|verb=将被 · built|verb=建造 · next year.|adv=明年",
      "The problem was solved by the young boy. ||| 这个问题被那个小男孩解决了。 ||| by + 人 = 被某人。 ||| The problem|subj=这个问题 · was|verb=（被） · solved|verb=解决 · by the young boy.|adv=被那个小男孩",
      "Many trees are planted on the hill every spring. ||| 每年春天山上都种很多树。 ||| are planted = 被种下；地点用 on the hill。 ||| Many trees|subj=很多树 · are|verb=（被） · planted|verb=种 · on the hill|adv=在山上 · every spring.|adv=每年春天"
    ]
  },
  {
    id: 'sy4l4',
    title: '第 4 课 · 条件句',
    subtitle: 'if 从句：主将从现与虚拟假设',
    pattern: 'If + 一般现在时, 主句 will + 动词 ／ If + 过去式, 主句 would + 动词',
    guide: [
      { h: '真实条件：主将从现', b: 'If it rains tomorrow, we will stay at home. if 从句用一般现在时，主句用 will + 动词原形。' },
      { h: '虚拟假设：退一步', b: 'If I had more time, I would visit you. 与现在事实相反，if 从句用过去式，主句用 would + 动词原形。' }
    ],
    sents: [
      "If it rains tomorrow, we will stay at home. ||| 如果明天下雨，我们就待在家里。 ||| if 从句用一般现在时，主句用 will + 动词原形。 ||| If|conn=如果 · it|subj=天气 · rains|verb=下雨 · tomorrow,|adv=明天， · we|subj=我们 · will|verb=将 · stay|verb=待 · at home.|adv=在家",
      "If you work hard, you will make progress. ||| 如果你努力，你就会进步。 ||| make progress = 取得进步。 ||| If|conn=如果 · you|subj=你 · work|verb=工作 · hard,|adv=努力地 · you|subj=你 · will|verb=将 · make|verb=取得 · progress.|obj=进步",
      "I will call you if I have any news. ||| 如果我有消息就给你打电话。 ||| if 从句可以放在主句后面，中间不用逗号。 ||| I|subj=我 · will|verb=会 · call|verb=打给 · you|obj=你 · if|conn=如果 · I|subj=我 · have|verb=有 · any news.|obj=任何消息",
      "If I had more time, I would visit you. ||| 如果我有更多时间，我就去看你。 ||| 与现在事实相反：if 从句用过去式，主句用 would + 动词原形。 ||| If|conn=如果 · I|subj=我 · had|verb=有 · more time,|obj=更多时间 · I|subj=我 · would|verb=会 · visit|verb=看望 · you.|obj=你",
      "If you don't hurry, you will miss the bus. ||| 如果你不快点，就会错过公交车。 ||| miss the bus = 错过公交车。 ||| If|conn=如果 · you|subj=你 · don't|verb=不 · hurry,|verb=赶快 · you|subj=你 · will|verb=会 · miss|verb=错过 · the bus.|obj=公交车",
      "Don't give up if you fail the first time. ||| 第一次失败了也别放弃。 ||| 祈使句的否定：Don't + 动词原形。 ||| Don't|verb=不要 · give up|verb=放弃 · if|conn=如果 · you|subj=你 · fail|verb=失败 · the first time.|adv=第一次"
    ]
  },
  {
    id: 'sy4l5',
    title: '第 5 课 · 描述人与物',
    subtitle: '定语从句：who / that / whose / when / where',
    pattern: '名词 + who / which / that / whose / when / where + 句子',
    guide: [
      { h: '定语从句紧跟名词', b: 'The man who lives next door is a painter. who 引导的从句放在 the man 后面，说明是「哪一个男人」。' },
      { h: '关系词按意思选', b: '指人用 who，指物用 that / which，表「谁的」用 whose，先行词是时间用 when，是地点用 where。' }
    ],
    sents: [
      "The man who lives next door is a painter. ||| 住在隔壁的那个男人是位画家。 ||| who 引导定语从句，修饰 the man。 ||| The man|subj=那个男人 · who lives next door|attr=住在隔壁的 · is|verb=是 · a painter.|pred=一位画家",
      "This is the book that I told you about. ||| 这就是我跟你说过的那本书。 ||| that 指物，在从句里作 about 的宾语。 ||| This|subj=这 · is|verb=是 · the book|pred=那本书 · that I told you about.|attr=我跟你说过的",
      "The girl whose bike was lost is crying. ||| 那个丢了自行车的女孩正在哭。 ||| whose = 谁的，修饰后面的名词 bike。 ||| The girl|subj=那个女孩 · whose bike was lost|attr=丢了自行车的 · is crying.|verb=正在哭",
      "I still remember the day when we first met. ||| 我仍然记得我们第一次见面的那天。 ||| when 引导定语从句，修饰表时间的 the day。 ||| I|subj=我 · still|adv=仍然 · remember|verb=记得 · the day|obj=那一天 · when we first met.|attr=我们第一次见面的",
      "Do you know the boy who is playing the guitar? ||| 你认识那个正在弹吉他的男孩吗？ ||| who is playing the guitar 修饰 the boy。 ||| Do|verb=（助动词） · you|subj=你 · know|verb=认识 · the boy|obj=那个男孩 · who is playing the guitar?|attr=正在弹吉他的",
      "The city where I grew up is small but beautiful. ||| 我长大的那座城市虽小却美丽。 ||| where 引导定语从句，修饰表地点的 the city。 ||| The city|subj=那座城市 · where I grew up|attr=我长大的 · is|verb=是 · small but beautiful.|pred=小而美丽"
    ]
  },
  {
    id: 'sy4l6',
    title: '第 6 课 · 转述别人说的话',
    subtitle: '说别人说过的话：said that / asked if / told sb. to do',
    pattern: 'said (that) + 从句 ／ asked if / where + 陈述语序',
    guide: [
      { h: '时态往后退一步', b: '直接说 I am tired.，转述成 Tom said that he was tired.：is → was，will → would。' },
      { h: '问句转述变陈述语序', b: 'asked if I liked English、asked me where I had put the keys：疑问词后面跟「主语 + 动词」，不再倒装。' }
    ],
    sents: [
      "Tom said that he was tired. ||| 汤姆说他累了。 ||| 转述：主句过去时，从句跟着退一步，is → was。 ||| Tom|subj=汤姆 · said|verb=说 · that|conn=（从句开头） · he|subj=他 · was|verb=是 · tired.|pred=累的",
      "She asked me if I liked English. ||| 她问我喜不喜欢英语。 ||| 一般疑问句转述用 if / whether。 ||| She|subj=她 · asked|verb=问 · me|obj=我 · if|conn=是否 · I|subj=我 · liked|verb=喜欢 · English.|obj=英语",
      "The teacher told us to finish the exercise on time. ||| 老师让我们按时完成练习。 ||| tell sb. to do sth. 的转述结构。 ||| The teacher|subj=老师 · told|verb=告诉 · us|obj=我们 · to finish|comp=完成 · the exercise|obj=练习 · on time.|adv=按时",
      "He said that he would come back soon. ||| 他说他很快就会回来。 ||| will 在转述里变成 would。 ||| He|subj=他 · said|verb=说 · that|conn=（从句开头） · he|subj=他 · would|verb=会 · come back|verb=回来 · soon.|adv=很快",
      "My mother asked me where I had put the keys. ||| 我妈妈问我钥匙放哪儿了。 ||| 特殊疑问句转述保留疑问词，后面改成陈述语序。 ||| My mother|subj=我妈妈 · asked|verb=问 · me|obj=我 · where|adv=哪里 · I|subj=我 · had put|verb=放了 · the keys.|obj=钥匙",
      "They said they had never seen such a big fish. ||| 他们说从没见过这么大的鱼。 ||| 过去完成时 had + 过去分词，表示比 said 更早。 ||| They|subj=他们 · said|verb=说 · they|subj=他们 · had|verb=（助动词） · never|adv=从未 · seen|verb=见过 · such a big fish.|obj=这么大的鱼"
    ]
  },
  {
    id: 'sy4l7',
    title: '第 7 课 · 愿望与建议',
    subtitle: 'If I were you / You\u0027d better / Why don\u0027t you / I wish',
    pattern: 'If I were you, I would ... ／ You\u0027d better + 动词原形 ／ I wish + 过去式',
    guide: [
      { h: '给建议的三种客气说法', b: 'If I were you, I would ...（如果我是你）、You\u0027d better ...（你最好）、Why don\u0027t you ...?（为什么不……呢）。' },
      { h: 'wish 后面退一步', b: 'I wish I could fly. 表示和现在事实相反的愿望，wish 后面用过去式 could / were。' }
    ],
    sents: [
      "If I were you, I would talk to your teacher. ||| 如果我是你，我会去和老师谈谈。 ||| If I were you = 如果我是你，虚拟语气里用 were。 ||| If|conn=如果 · I|subj=我 · were|verb=是 · you,|pred=你 · I|subj=我 · would|verb=会 · talk|verb=谈 · to your teacher.|adv=和你的老师",
      "You'd better take a rest. ||| 你最好休息一下。 ||| You'd better + 动词原形 = 你最好…… ||| You'd better|verb=你最好 · take|verb=去 · a rest.|obj=休息",
      "I wish I could fly like a bird. ||| 我希望我能像鸟一样飞。 ||| wish + 过去式表与现在事实相反的愿望。 ||| I|subj=我 · wish|verb=希望 · I|subj=我 · could|verb=能 · fly|verb=飞 · like a bird.|adv=像鸟一样",
      "It's time for us to go home. ||| 我们该回家了。 ||| It's time for sb. to do sth. = 该某人做某事了。 ||| It's|subj=它 · time|pred=时间 · for us|adv=对我们 · to go home.|attr=回家",
      "Why don't you join us? ||| 你为什么不加入我们呢？ ||| Why don't you + 动词原形? 是很委婉的建议。 ||| Why|adv=为什么 · don't|verb=不 · you|subj=你 · join|verb=加入 · us?|obj=我们",
      "You should be proud of what you have done. ||| 你应该为自己所做的事感到骄傲。 ||| be proud of = 为……感到骄傲。 ||| You|subj=你 · should|verb=应该 · be|verb=是 · proud|pred=骄傲的 · of what you have done.|adv=为你所做的事"
    ]
  },
  {
    id: 'sy4l8',
    title: '第 8 课 · 小对话：一次难忘的旅行',
    subtitle: '把四册的时态放进一段真实对话：Have you ever been ...?',
    pattern: 'Have you ever been to ...? ／ What did you think of ...? ／ If you go, don\u0027t forget ...',
    guide: [
      { h: '问经历、说过去、谈感受', b: '问有没有去过用 Have you ever been to ...?；有具体时间就改用一般过去时 went；谈感受用 What did you think of it?' },
      { h: '收尾给提醒', b: 'If you go, don\u0027t forget to take a camera. 用条件句 + 祈使句收尾，像真人对话一样自然。' }
    ],
    sents: [
      "Have you ever been to the Great Wall? ||| 你去过长城吗？ ||| Have you ever been to + 地方? 问经历。 ||| Have|verb=（助动词） · you|subj=你 · ever|adv=曾经 · been|verb=去过 · to the Great Wall?|adv=到长城",
      "Yes, I went there with my parents last year. ||| 去过，去年我和父母一起去的。 ||| 有具体过去时间就用一般过去时 went。 ||| Yes,|excl=是的， · I|subj=我 · went|verb=去 · there|adv=那儿 · with my parents|adv=和我父母一起 · last year.|adv=去年",
      "What did you think of it? ||| 你觉得它怎么样？ ||| What did you think of ...? = 你觉得……怎么样？ ||| What|obj=什么 · did|verb=（助动词） · you|subj=你 · think|verb=认为 · of it?|adv=关于它",
      "It was more beautiful than I had imagined. ||| 它比我想象的还要美。 ||| 比过去更早的想法，用过去完成时 had imagined。 ||| It|subj=它 · was|verb=是 · more beautiful|pred=更美 · than I had imagined.|adv=比我想象的",
      "I hope I can go there again some day. ||| 我希望有一天能再去一次。 ||| some day = 将来某一天。 ||| I|subj=我 · hope|verb=希望 · I|subj=我 · can|verb=能 · go|verb=去 · there|adv=那儿 · again|adv=再一次 · some day.|adv=有一天",
      "If you go, don't forget to take a camera. ||| 如果你去，别忘了带相机。 ||| forget to do sth. = 忘记要做某事（还没做）。 ||| If|conn=如果 · you|subj=你 · go,|verb=去 · don't|verb=不要 · forget|verb=忘记 · to take|obj=带 · a camera.|obj=相机"
    ]
  }
];

export const COURSE_4: BuiltinBook = buildBook(
  {
    id: 'sy-b4',
    title: '鹿鸣课程 · 第四阶 · 表达 · 表达句',
    short: '鹿鸣 · 第四阶',
    level: 'B1',
    subtitle: '把话说得有层次：完成时、被动、条件、从句与转述',
    desc: 'B1 提升：现在完成时、表达观点、被动语态、条件句与虚拟、定语从句、转述、建议与愿望，最后一课完成一段旅行对话。'
  },
  LESSONS
);
