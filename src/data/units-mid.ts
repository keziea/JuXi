import { Unit } from '../types';

export const UNITS_MID: Unit[] = [
  {
    id: 'u07',
    pack: '进阶篇 · A2',
    level: 'A2',
    title: '一般将来时',
    subtitle: 'will 与 be going to',
    pattern: 'will + 动词原形 / be going to + 动词原形',
    guide: [
      { h: 'will：单纯的将来 / 临时决定', b: 'I will call you tomorrow. 说话时临时决定或预测将来都可以用 will，will 没有人称变化。' },
      { h: 'be going to：计划与迹象', b: 'She is going to study abroad next year. 表示事先打算好的计划，或根据眼前迹象判断“要发生”：Look at the clouds. It is going to rain.' },
      { h: '否定与疑问', b: 'will not = won\'t；be going to 的否定在 be 后加 not（isn\'t going to）。疑问句把 will 或 be 提到句首：Will it be sunny? / Are you going to...?' },
      { h: '常见时间状语', b: 'tomorrow, next week / month / year, in the future, in two days, soon。' }
    ],
    sentences: [
      {
        id: 'u07s1',
        en: 'I will call you tomorrow morning.',
        zh: '我明天早上会给你打电话。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'will', r: 'verb', g: '将（助动词）' },
          { t: 'call', r: 'verb', g: '打电话' },
          { t: 'you', r: 'obj', g: '你' },
          { t: 'tomorrow morning', r: 'adv', g: '明天早上' }
        ],
        tip: 'will + 动词原形；will 没有人称变化，I / he / they 都用 will。'
      },
      {
        id: 'u07s2',
        en: 'She is going to study abroad next year.',
        zh: '她打算明年出国留学。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'is', r: 'verb', g: '助动词（be going to 结构）' },
          { t: 'going to study', r: 'verb', g: '打算学习' },
          { t: 'abroad', r: 'adv', g: '在国外' },
          { t: 'next year', r: 'adv', g: '明年' }
        ],
        tip: 'be going to + 动词原形表示计划、打算；abroad 是副词，前面不加 in。'
      },
      {
        id: 'u07s3',
        en: 'What are you going to do this weekend?',
        zh: '这个周末你打算做什么？',
        chunks: [
          { t: 'What', r: 'obj', g: '什么（疑问词作宾语）' },
          { t: 'are', r: 'verb', g: '助动词' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'going to do', r: 'verb', g: '打算做' },
          { t: 'this weekend', r: 'adv', g: '这个周末' }
        ],
        tip: '特殊疑问句语序：疑问词 + be + 主语 + going to + 动词原形？'
      },
      {
        id: 'u07s4',
        en: 'Will it be sunny tomorrow?',
        zh: '明天会是晴天吗？',
        chunks: [
          { t: 'Will', r: 'verb', g: '将（提到句首表疑问）' },
          { t: 'it', r: 'subj', g: '天气（指天气用 it）' },
          { t: 'be', r: 'verb', g: '是' },
          { t: 'sunny', r: 'pred', g: '晴朗的' },
          { t: 'tomorrow', r: 'adv', g: '明天' }
        ],
        tip: '一般将来时的一般疑问句把 will 提到句首；表天气用 it 作主语。'
      },
      {
        id: 'u07s5',
        en: 'They will arrive at the airport at five.',
        zh: '他们将在五点到达机场。',
        chunks: [
          { t: 'They', r: 'subj', g: '他们' },
          { t: 'will', r: 'verb', g: '将' },
          { t: 'arrive', r: 'verb', g: '到达' },
          { t: 'at the airport', r: 'adv', g: '在机场' },
          { t: 'at five', r: 'adv', g: '在五点' }
        ],
        tip: 'arrive 是不及物动词，到达某地要加 at（小地点）或 in（大地点）。'
      },
      {
        id: 'u07s6',
        en: 'We are going to have a party on Friday.',
        zh: '我们打算周五举办一个聚会。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'are', r: 'verb', g: '助动词（be going to 结构）' },
          { t: 'going to have', r: 'verb', g: '打算举办' },
          { t: 'a party', r: 'obj', g: '一个聚会' },
          { t: 'on Friday', r: 'adv', g: '在周五' }
        ],
        tip: '具体某一天前用介词 on：on Friday。'
      }
    ]
  },
  {
    id: 'u08',
    pack: '进阶篇 · A2',
    level: 'A2',
    title: '情态动词',
    subtitle: '能、可以、必须、应该',
    pattern: '情态动词（can / may / must / should ...）+ 动词原形',
    guide: [
      { h: '铁律：后面跟原形', b: '情态动词后一律跟动词原形，没有人称变化：He can swim（不是 cans），She must go（不是 musts）。' },
      { h: '各自的分工', b: 'can 能 / 可以；may 可以 / 可能；must 必须 / 一定；should 应该；might 可能（语气更弱）；could 是 can 的过去式，也可表示更礼貌。' },
      { h: 'mustn\'t 与 needn\'t', b: 'mustn\'t 是“禁止”，needn\'t = don\'t have to 是“不必”。它们的否定意思完全不同。' },
      { h: '疑问与礼貌', b: '把情态动词提前：Can I...? / Could you...? / Must I...? Could you please...? 是最常用的委婉请求。' }
    ],
    sentences: [
      {
        id: 'u08s1',
        en: 'You should drink more water.',
        zh: '你应该多喝水。',
        chunks: [
          { t: 'You', r: 'subj', g: '你' },
          { t: 'should', r: 'verb', g: '应该' },
          { t: 'drink', r: 'verb', g: '喝' },
          { t: 'more water', r: 'obj', g: '更多的水' }
        ],
        tip: 'should 后接动词原形；more 修饰不可数名词 water。'
      },
      {
        id: 'u08s2',
        en: 'Can I borrow your pen?',
        zh: '我可以借用你的笔吗？',
        chunks: [
          { t: 'Can', r: 'verb', g: '可以（情态动词提前）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'borrow', r: 'verb', g: '借' },
          { t: 'your pen', r: 'obj', g: '你的笔' }
        ],
        tip: 'Can I...? 是征求许可最常用的句型，后面用动词原形。'
      },
      {
        id: 'u08s3',
        en: 'We must wear uniforms at school.',
        zh: '我们在学校必须穿校服。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'must', r: 'verb', g: '必须' },
          { t: 'wear', r: 'verb', g: '穿' },
          { t: 'uniforms', r: 'obj', g: '校服' },
          { t: 'at school', r: 'adv', g: '在学校' }
        ],
        tip: 'must 表“必须”；它的否定 mustn\'t 表“禁止”，不是“不必”。'
      },
      {
        id: 'u08s4',
        en: 'He might be late for the meeting.',
        zh: '他开会可能会迟到。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: 'might', r: 'verb', g: '可能' },
          { t: 'be', r: 'verb', g: '是' },
          { t: 'late', r: 'pred', g: '迟到的' },
          { t: 'for the meeting', r: 'adv', g: '开会（be late for 固定搭配）' }
        ],
        tip: 'might 表示把握不大的推测“可能”；be late for 是“迟到”。'
      },
      {
        id: 'u08s5',
        en: "You needn't worry about the test.",
        zh: '你不必担心这次考试。',
        chunks: [
          { t: 'You', r: 'subj', g: '你' },
          { t: "needn't", r: 'verb', g: '不必（need not）' },
          { t: 'worry about', r: 'verb', g: '担心' },
          { t: 'the test', r: 'obj', g: '这次考试' }
        ],
        tip: 'needn\'t = don\'t have to，表示“不必”；worry about 后面接担心的对象。'
      },
      {
        id: 'u08s6',
        en: 'Could you please open the window?',
        zh: '你能把窗户打开吗？',
        chunks: [
          { t: 'Could', r: 'verb', g: '能（比 Can 更礼貌）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'please', r: 'adv', g: '请' },
          { t: 'open', r: 'verb', g: '打开' },
          { t: 'the window', r: 'obj', g: '窗户' }
        ],
        tip: 'Could you please + 动词原形...? 是委婉的请求句型。'
      }
    ]
  },
  {
    id: 'u09',
    pack: '进阶篇 · A2',
    level: 'A2',
    title: '现在完成时',
    subtitle: '过去的事，和现在连在一起',
    pattern: '主语 + have / has + 过去分词',
    guide: [
      { h: '用法一：过去影响现在', b: 'I have finished my homework. 作业是过去写的，但“现在写完了”这个结果才是重点。' },
      { h: '用法二：从过去持续到现在', b: 'She has lived here for ten years. 十年前开始住，现在仍住在这里。' },
      { h: 'for 与 since', b: 'for + 一段时间（for ten years）；since + 过去的时间点（since 2020）或一般过去时的从句。' },
      { h: 'been to 与 gone to', b: 'have / has been to 表示“去过（人已回来）”；have / has gone to 表示“去了（人还没回来）”。' },
      { h: '常见标志词', b: 'already（肯定句）, yet（否定 / 疑问）, ever, never, just, for, since, so far, recently。' }
    ],
    sentences: [
      {
        id: 'u09s1',
        en: 'I have already finished my homework.',
        zh: '我已经完成了作业。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'have', r: 'verb', g: '助动词（现在完成时）' },
          { t: 'already', r: 'adv', g: '已经' },
          { t: 'finished', r: 'verb', g: '完成（过去分词）' },
          { t: 'my homework', r: 'obj', g: '我的作业' }
        ],
        tip: '现在完成时 = have / has + 过去分词；already 放在 have 和过去分词之间。'
      },
      {
        id: 'u09s2',
        en: 'She has lived in Beijing for ten years.',
        zh: '她已经在北京住了十年。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'has', r: 'verb', g: '助动词（三单用 has）' },
          { t: 'lived', r: 'verb', g: '住（过去分词）' },
          { t: 'in Beijing', r: 'adv', g: '在北京' },
          { t: 'for ten years', r: 'adv', g: '十年了（for + 时间段）' }
        ],
        tip: '表示从过去持续到现在，常与 for + 时间段连用；主语 she 用 has。'
      },
      {
        id: 'u09s3',
        en: 'Have you ever been to the Great Wall?',
        zh: '你去过长城吗？',
        chunks: [
          { t: 'Have', r: 'verb', g: '助动词提前' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'ever', r: 'adv', g: '曾经' },
          { t: 'been', r: 'verb', g: '去过（be 的过去分词）' },
          { t: 'to the Great Wall', r: 'adv', g: '长城' }
        ],
        tip: 'have been to 表示“去过（已经回来）”；ever 常用于疑问句。'
      },
      {
        id: 'u09s4',
        en: 'We have learned English since 2020.',
        zh: '我们自 2020 年起就学英语了。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'have', r: 'verb', g: '助动词' },
          { t: 'learned', r: 'verb', g: '学习（过去分词）' },
          { t: 'English', r: 'obj', g: '英语' },
          { t: 'since 2020', r: 'adv', g: '自 2020 年以来（since + 时间点）' }
        ],
        tip: 'since + 过去时间点，表示“从那时起一直到现在”。'
      },
      {
        id: 'u09s5',
        en: "He hasn't seen his best friend for a long time.",
        zh: '他很久没见到他最好的朋友了。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: "hasn't", r: 'verb', g: '助动词否定（has not）' },
          { t: 'seen', r: 'verb', g: '见到（see 的过去分词）' },
          { t: 'his best friend', r: 'obj', g: '他最好的朋友' },
          { t: 'for a long time', r: 'adv', g: '很长时间' }
        ],
        tip: '现在完成时的否定：has not + 过去分词；see 的过去分词是 seen。'
      },
      {
        id: 'u09s6',
        en: 'Many changes have taken place in my hometown.',
        zh: '我的家乡发生了许多变化。',
        chunks: [
          { t: 'Many changes', r: 'subj', g: '许多变化' },
          { t: 'have', r: 'verb', g: '助动词' },
          { t: 'taken place', r: 'verb', g: '发生（take place 的过去分词）' },
          { t: 'in my hometown', r: 'adv', g: '在我的家乡' }
        ],
        tip: 'take place 是“发生”，没有被动语态；主语 Many changes 是复数，用 have。'
      }
    ]
  },
  {
    id: 'u10',
    pack: '进阶篇 · A2',
    level: 'A2',
    title: '比较级与最高级',
    subtitle: '比一比，谁更……',
    pattern: '比较级 + than；the + 最高级 + in / of ...',
    guide: [
      { h: '规则变化', b: '单音节词加 -er / -est：tall → taller → tallest；e 结尾加 -r / -st；辅音字母 + y 变 y 为 i 再加 -er / -est（heavy → heavier）；重读闭音节双写末尾字母（big → bigger）。' },
      { h: '多音节词', b: '用 more / most：interesting → more interesting → most interesting。' },
      { h: '不规则变化', b: 'good / well → better → best；bad → worse → worst；many / much → more → most；little → less → least；far → farther → farthest。' },
      { h: '修饰与范围', b: '比较级前可加 much / a lot / a little / even 表程度；两者比较用 than，三者及以上用 the + 最高级 + in / of。' }
    ],
    sentences: [
      {
        id: 'u10s1',
        en: 'This bag is heavier than that one.',
        zh: '这个包比那个重。',
        chunks: [
          { t: 'This bag', r: 'subj', g: '这个包' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'heavier', r: 'pred', g: '更重的（heavy 的比较级）' },
          { t: 'than', r: 'conn', g: '比' },
          { t: 'that one', r: 'subj', g: '那个（指代 that bag）' }
        ],
        tip: 'heavy 变 y 为 i 加 er；that one 代替 that bag，避免重复。'
      },
      {
        id: 'u10s2',
        en: 'Tom is the tallest student in our class.',
        zh: '汤姆是我们班最高的学生。',
        chunks: [
          { t: 'Tom', r: 'subj', g: '汤姆' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'the tallest student', r: 'pred', g: '最高的学生' },
          { t: 'in our class', r: 'adv', g: '在我们班' }
        ],
        tip: '三者以上比较用 the + 最高级；范围用 in + 单数名词（in our class）。'
      },
      {
        id: 'u10s3',
        en: 'The more you practice, the better you will speak.',
        zh: '你练得越多，说得就越好。',
        chunks: [
          { t: 'The more', r: 'adv', g: '越……（the + 比较级）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'practice,', r: 'verb', g: '练习' },
          { t: 'the better', r: 'adv', g: '就越……' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'will speak.', r: 'verb', g: '将说' }
        ],
        tip: '“the + 比较级..., the + 比较级...”表示“越……，就越……”。'
      },
      {
        id: 'u10s4',
        en: 'Shanghai is one of the biggest cities in China.',
        zh: '上海是中国最大的城市之一。',
        chunks: [
          { t: 'Shanghai', r: 'subj', g: '上海' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'one of the biggest cities', r: 'pred', g: '最大的城市之一' },
          { t: 'in China', r: 'adv', g: '在中国' }
        ],
        tip: 'one of + the + 最高级 + 复数名词，表示“最……的……之一”；注意 cities 用复数。'
      },
      {
        id: 'u10s5',
        en: 'Which is more interesting, math or history?',
        zh: '数学和历史，哪一个更有趣？',
        chunks: [
          { t: 'Which', r: 'subj', g: '哪一个' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'more interesting,', r: 'pred', g: '更有趣（多音节词用 more）' },
          { t: 'math or history?', r: 'subj', g: '数学还是历史（选择范围）' }
        ],
        tip: '多音节形容词 interesting 的比较级用 more；选择疑问句用 or 连接两个选项。'
      },
      {
        id: 'u10s6',
        en: 'Her English is much better than before.',
        zh: '她的英语比以前好多了。',
        chunks: [
          { t: 'Her English', r: 'subj', g: '她的英语' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'much', r: 'adv', g: '……得多（修饰比较级）' },
          { t: 'better', r: 'pred', g: '更好' },
          { t: 'than', r: 'conn', g: '比' },
          { t: 'before', r: 'adv', g: '以前' }
        ],
        tip: 'much 修饰比较级，表示“……得多”；better 是 good 的比较级。'
      }
    ]
  },
  {
    id: 'u11',
    pack: '进阶篇 · A2',
    level: 'B1',
    title: '被动语态',
    subtitle: '把焦点放在“被怎样了”',
    pattern: 'be + 过去分词（+ by ...）',
    guide: [
      { h: '什么时候用被动', b: '主语是动作的承受者，或者不知道、不必说出谁做的：The bridge was built in 1998.' },
      { h: '各时态的结构', b: '一般现在 am / is / are + done；一般过去 was / were + done；一般将来 will be + done；含情态动词 情态动词 + be + done；现在完成 have / has been + done。' },
      { h: 'by 引出执行者', b: '需要说明“被谁”时用 by：by a famous doctor。不需要时可以省略。' },
      { h: '没有被动的动词', b: '不及物动词（happen, take place, arrive, appear, rise）不能用于被动语态。' }
    ],
    sentences: [
      {
        id: 'u11s1',
        en: 'English is spoken all over the world.',
        zh: '全世界都有人说英语。',
        chunks: [
          { t: 'English', r: 'subj', g: '英语' },
          { t: 'is', r: 'verb', g: '助动词（被动）' },
          { t: 'spoken', r: 'verb', g: '被说（speak 的过去分词）' },
          { t: 'all over the world', r: 'adv', g: '全世界' }
        ],
        tip: '一般现在时被动语态：is + 过去分词 spoken。'
      },
      {
        id: 'u11s2',
        en: 'The bridge was built in 1998.',
        zh: '这座桥建于 1998 年。',
        chunks: [
          { t: 'The bridge', r: 'subj', g: '这座桥' },
          { t: 'was', r: 'verb', g: '助动词（过去式）' },
          { t: 'built', r: 'verb', g: '被建造（build 的过去分词）' },
          { t: 'in 1998', r: 'adv', g: '在 1998 年' }
        ],
        tip: '一般过去时被动语态：was / were + 过去分词；这里不需要说“谁建的”。'
      },
      {
        id: 'u11s3',
        en: 'The room is cleaned every day.',
        zh: '房间每天都会被打扫。',
        chunks: [
          { t: 'The room', r: 'subj', g: '房间' },
          { t: 'is', r: 'verb', g: '助动词（被动）' },
          { t: 'cleaned', r: 'verb', g: '被打扫（过去分词）' },
          { t: 'every day', r: 'adv', g: '每天' }
        ],
        tip: '主语 The room 是动作的承受者，所以用被动；every day 不影响结构。'
      },
      {
        id: 'u11s4',
        en: 'Trees should be planted in spring.',
        zh: '树应该在春天种植。',
        chunks: [
          { t: 'Trees', r: 'subj', g: '树' },
          { t: 'should', r: 'verb', g: '应该（情态动词）' },
          { t: 'be planted', r: 'verb', g: '被种植（被动）' },
          { t: 'in spring', r: 'adv', g: '在春天' }
        ],
        tip: '含情态动词的被动语态：should + be + 过去分词。'
      },
      {
        id: 'u11s5',
        en: 'Our school was founded by a famous doctor.',
        zh: '我们学校由一位著名的医生创办。',
        chunks: [
          { t: 'Our school', r: 'subj', g: '我们学校' },
          { t: 'was', r: 'verb', g: '助动词（过去式）' },
          { t: 'founded', r: 'verb', g: '被创办（found 的过去分词）' },
          { t: 'by a famous doctor', r: 'adv', g: '由一位著名的医生' }
        ],
        tip: 'by 引出动作的执行者；found（创办）的过去式、过去分词都是 founded，别和 find 混淆。'
      },
      {
        id: 'u11s6',
        en: 'This song is loved by many young people.',
        zh: '这首歌受到许多年轻人的喜爱。',
        chunks: [
          { t: 'This song', r: 'subj', g: '这首歌' },
          { t: 'is', r: 'verb', g: '助动词（被动）' },
          { t: 'loved', r: 'verb', g: '被喜爱' },
          { t: 'by many young people', r: 'adv', g: '被许多年轻人' }
        ],
        tip: 'by 短语说明“被谁喜爱”；many 修饰可数名词复数 people。'
      }
    ]
  }
];