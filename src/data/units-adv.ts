import { Unit } from '../types';

export const UNITS_ADV: Unit[] = [
  {
    id: 'u12',
    pack: '提升篇 · B1',
    level: 'B1',
    title: '宾语从句',
    subtitle: '把一句话装进另一句话',
    pattern: '主句 + 引导词（that / if / whether / 疑问词）+ 陈述语序',
    guide: [
      { h: '什么是宾语从句', b: '放在动词后面、充当宾语的句子：I think (that) he is right. 整个从句就是 think 的宾语。' },
      { h: '引导词分三类', b: '陈述句用 that（可省略）；一般疑问句用 if / whether（是否）；特殊疑问句用 what / where / when / who / why / how。' },
      { h: '必须用陈述语序', b: '从句里主语在前、谓语在后：Can you tell me where the station is?（不是 where is the station）' },
      { h: '时态呼应', b: '主句是现在时，从句按需要用任何时态；主句是过去时，从句通常用相应的过去时态（客观真理除外）。' }
    ],
    sentences: [
      {
        id: 'u12s1',
        en: 'I think that he is a good teacher.',
        zh: '我认为他是一位好老师。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'think', r: 'verb', g: '认为' },
          { t: 'that', r: 'conn', g: '引导词（可省略）' },
          { t: 'he', r: 'subj', g: '他（从句主语）' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'a good teacher', r: 'pred', g: '一位好老师' }
        ],
        tip: 'that 引导陈述句的宾语从句，口语中常省略；从句用陈述语序。'
      },
      {
        id: 'u12s2',
        en: 'Can you tell me where the station is?',
        zh: '你能告诉我车站在哪里吗？',
        chunks: [
          { t: 'Can', r: 'verb', g: '能' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'tell', r: 'verb', g: '告诉' },
          { t: 'me', r: 'obj', g: '我' },
          { t: 'where', r: 'conn', g: '在哪里（引导词）' },
          { t: 'the station', r: 'subj', g: '车站（从句主语）' },
          { t: 'is', r: 'verb', g: '是' }
        ],
        tip: '宾语从句要用陈述语序：where the station is，不能写成 where is the station。'
      },
      {
        id: 'u12s3',
        en: 'She asked if I liked the film.',
        zh: '她问我是否喜欢这部电影。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'asked', r: 'verb', g: '问（过去式）' },
          { t: 'if', r: 'conn', g: '是否（引导一般疑问句变来的从句）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'liked', r: 'verb', g: '喜欢（过去式）' },
          { t: 'the film', r: 'obj', g: '这部电影' }
        ],
        tip: '主句是过去时 asked，从句谓语也相应变成过去式 liked。'
      },
      {
        id: 'u12s4',
        en: "I don't know what he wants to buy.",
        zh: '我不知道他想买什么。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: "don't", r: 'verb', g: '助动词否定' },
          { t: 'know', r: 'verb', g: '知道' },
          { t: 'what', r: 'conn', g: '什么（引导词，在从句中作宾语）' },
          { t: 'he', r: 'subj', g: '他' },
          { t: 'wants', r: 'verb', g: '想（三单）' },
          { t: 'to buy', r: 'obj', g: '买（不定式）' }
        ],
        tip: 'what 既引导从句，又在从句中充当 buy 的宾语。'
      },
      {
        id: 'u12s5',
        en: 'Could you tell me when the train leaves?',
        zh: '你能告诉我火车什么时候出发吗？',
        chunks: [
          { t: 'Could', r: 'verb', g: '能（委婉）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'tell', r: 'verb', g: '告诉' },
          { t: 'me', r: 'obj', g: '我' },
          { t: 'when', r: 'conn', g: '什么时候（引导词）' },
          { t: 'the train', r: 'subj', g: '火车' },
          { t: 'leaves', r: 'verb', g: '出发（三单）' }
        ],
        tip: 'when 引导的宾语从句用陈述语序；从句讲时刻表，用一般现在时 leaves。'
      },
      {
        id: 'u12s6',
        en: 'He said that he would come back soon.',
        zh: '他说他很快就回来。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: 'said', r: 'verb', g: '说（say 的过去式）' },
          { t: 'that', r: 'conn', g: '引导词' },
          { t: 'he', r: 'subj', g: '他' },
          { t: 'would', r: 'verb', g: '将会（will 的过去式）' },
          { t: 'come back', r: 'verb', g: '回来' },
          { t: 'soon', r: 'adv', g: '很快' }
        ],
        tip: '主句 said 是过去时，从句的 will 变成 would。'
      }
    ]
  },
  {
    id: 'u13',
    pack: '提升篇 · B1',
    level: 'B1',
    title: '定语从句',
    subtitle: '给名词接一条长尾巴',
    pattern: '先行词 + 关系词（who / which / that / where / whose）+ 从句',
    guide: [
      { h: '作用与位置', b: '定语从句放在名词（先行词）后面修饰它，相当于一个长定语：the man who is standing there。' },
      { h: '关系代词', b: 'who 指人（作主语 / 宾语）；which 指物；that 指人指物都可以；whose 表所属“…的”。关系代词在从句中作宾语时可省略。' },
      { h: '关系副词', b: 'where 表地点、when 表时间、why 表原因，它们在从句中作状语，从句本身不缺主语或宾语。' },
      { h: '别一看到地点就用 where', b: '先行词是地点，但从句缺主语或宾语时，仍然用 which / that：the village that I visited。' }
    ],
    sentences: [
      {
        id: 'u13s1',
        en: 'The man who is standing there is my uncle.',
        zh: '站在那里的那个男人是我叔叔。',
        chunks: [
          { t: 'The man', r: 'subj', g: '那个男人（先行词）' },
          { t: 'who', r: 'conn', g: '关系代词（指人，作从句主语）' },
          { t: 'is', r: 'verb', g: '是（从句谓语）' },
          { t: 'standing there', r: 'verb', g: '站在那里' },
          { t: 'is', r: 'verb', g: '是（主句谓语）' },
          { t: 'my uncle', r: 'pred', g: '我叔叔' }
        ],
        tip: 'who 引导定语从句修饰 The man，并在从句中作主语；整个句子的谓语是第二个 is。'
      },
      {
        id: 'u13s2',
        en: 'This is the book that I bought yesterday.',
        zh: '这就是我昨天买的那本书。',
        chunks: [
          { t: 'This', r: 'subj', g: '这' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'the book', r: 'pred', g: '那本书（先行词）' },
          { t: 'that', r: 'conn', g: '关系代词（指物，作 bought 的宾语）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'bought', r: 'verb', g: '买了' },
          { t: 'yesterday', r: 'adv', g: '昨天' }
        ],
        tip: 'that 指物，在从句中作 bought 的宾语，也可以换成 which 或直接省略。'
      },
      {
        id: 'u13s3',
        en: 'I still remember the village where I grew up.',
        zh: '我仍然记得我长大的那个村庄。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'still', r: 'adv', g: '仍然' },
          { t: 'remember', r: 'verb', g: '记得' },
          { t: 'the village', r: 'obj', g: '那个村庄（先行词）' },
          { t: 'where', r: 'conn', g: '关系副词（在那里）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'grew up', r: 'verb', g: '长大（grow up 的过去式）' }
        ],
        tip: '先行词 village 是地点，且从句不缺主语或宾语，所以用关系副词 where。'
      },
      {
        id: 'u13s4',
        en: 'Everything that happened yesterday was strange.',
        zh: '昨天发生的一切都很奇怪。',
        chunks: [
          { t: 'Everything', r: 'subj', g: '一切（先行词）' },
          { t: 'that', r: 'conn', g: '关系代词' },
          { t: 'happened', r: 'verb', g: '发生（过去式）' },
          { t: 'yesterday', r: 'adv', g: '昨天' },
          { t: 'was', r: 'verb', g: '是（主句谓语）' },
          { t: 'strange', r: 'pred', g: '奇怪的' }
        ],
        tip: '先行词是不定代词 everything 时，关系代词只能用 that，不用 which。'
      },
      {
        id: 'u13s5',
        en: 'She has a friend whose father is a doctor.',
        zh: '她有一个朋友，她爸爸是医生。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'has', r: 'verb', g: '有' },
          { t: 'a friend', r: 'obj', g: '一个朋友（先行词）' },
          { t: 'whose', r: 'conn', g: '关系代词（表示所属“她的”）' },
          { t: 'father', r: 'subj', g: '爸爸' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'a doctor', r: 'pred', g: '一名医生' }
        ],
        tip: 'whose 表示“……的”，后面紧跟名词 father。'
      },
      {
        id: 'u13s6',
        en: 'I like the music which makes me relax.',
        zh: '我喜欢让我放松的音乐。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'like', r: 'verb', g: '喜欢' },
          { t: 'the music', r: 'obj', g: '音乐（先行词）' },
          { t: 'which', r: 'conn', g: '关系代词（指物，作从句主语）' },
          { t: 'makes', r: 'verb', g: '使（三单）' },
          { t: 'me', r: 'obj', g: '我' },
          { t: 'relax', r: 'comp', g: '放松' }
        ],
        tip: 'which 指物并在从句中作主语，不能换成 who；makes me relax 是 make + 宾语 + 动词原形。'
      }
    ]
  },
  {
    id: 'u14',
    pack: '提升篇 · B1',
    level: 'B1',
    title: '状语从句',
    subtitle: '时间、条件、原因、让步',
    pattern: '主句 + 从属连词（when / if / because / although ...）+ 从句',
    guide: [
      { h: '时间状语从句', b: 'when（当……时）、while（在……期间）、before / after、until、as soon as。' },
      { h: '条件状语从句', b: 'if（如果）、unless（除非 = if...not）。' },
      { h: '原因与结果', b: 'because / since / as 表原因；so + 形容词 + that 表结果；because 与 so 不能同时出现在一个句子里。' },
      { h: '让步状语从句', b: 'although / though 表“虽然”，不能和 but 连用。' },
      { h: '主将从现', b: '时间和条件状语从句中，主句用一般将来时，从句用一般现在时表示将来：If you work hard, you will...' }
    ],
    sentences: [
      {
        id: 'u14s1',
        en: 'If you work hard, you will make progress.',
        zh: '如果你努力，你就会进步。',
        chunks: [
          { t: 'If', r: 'conn', g: '如果（条件从句引导词）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'work hard,', r: 'verb', g: '努力工作' },
          { t: 'you', r: 'subj', g: '你（主句主语）' },
          { t: 'will make', r: 'verb', g: '将取得' },
          { t: 'progress', r: 'obj', g: '进步' }
        ],
        tip: '“主将从现”：主句用 will make，if 引导的条件从句用一般现在时 work。'
      },
      {
        id: 'u14s2',
        en: 'He was watching TV when I came in.',
        zh: '我进来的时候他正在看电视。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: 'was', r: 'verb', g: '助动词（过去进行时）' },
          { t: 'watching TV', r: 'verb', g: '看电视' },
          { t: 'when', r: 'conn', g: '当……的时候' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'came in', r: 'verb', g: '进来' }
        ],
        tip: 'when 引导时间状语从句；主句用过去进行时，表示“我进来”那一刻他正在做的事。'
      },
      {
        id: 'u14s3',
        en: 'Although it was raining, they still went hiking.',
        zh: '虽然下着雨，他们还是去徒步了。',
        chunks: [
          { t: 'Although', r: 'conn', g: '虽然（让步状语从句引导词）' },
          { t: 'it', r: 'subj', g: '天气' },
          { t: 'was', r: 'verb', g: '助动词（过去进行时）' },
          { t: 'raining,', r: 'verb', g: '下雨' },
          { t: 'they', r: 'subj', g: '他们' },
          { t: 'still', r: 'adv', g: '仍然' },
          { t: 'went hiking', r: 'verb', g: '去徒步' }
        ],
        tip: 'although 不能和 but 同时使用；中文说“虽然……但是……”，英文只留一个。'
      },
      {
        id: 'u14s4',
        en: 'We stayed at home because it was snowing heavily.',
        zh: '因为雪下得很大，我们待在了家里。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'stayed', r: 'verb', g: '待（stay 的过去式）' },
          { t: 'at home', r: 'adv', g: '在家里' },
          { t: 'because', r: 'conn', g: '因为' },
          { t: 'it', r: 'subj', g: '天气' },
          { t: 'was', r: 'verb', g: '助动词' },
          { t: 'snowing', r: 'verb', g: '下雪' },
          { t: 'heavily', r: 'adv', g: '猛烈地' }
        ],
        tip: 'because 引导原因状语从句；英语中 because 和 so 不能同时出现。'
      },
      {
        id: 'u14s5',
        en: "You won't pass the exam unless you study hard.",
        zh: '除非你努力学，否则你通不过考试。',
        chunks: [
          { t: 'You', r: 'subj', g: '你' },
          { t: "won't", r: 'verb', g: '不会（will not）' },
          { t: 'pass', r: 'verb', g: '通过' },
          { t: 'the exam', r: 'obj', g: '考试' },
          { t: 'unless', r: 'conn', g: '除非（= if ... not）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'study hard', r: 'verb', g: '努力学习' }
        ],
        tip: 'unless = if...not，本身已含否定；条件从句同样用一般现在时表将来。'
      },
      {
        id: 'u14s6',
        en: 'She was so tired that she fell asleep at once.',
        zh: '她太累了，以至于立刻就睡着了。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'was', r: 'verb', g: '是' },
          { t: 'so', r: 'adv', g: '如此（修饰形容词）' },
          { t: 'tired', r: 'pred', g: '累的' },
          { t: 'that', r: 'conn', g: '以至于（引导结果状语从句）' },
          { t: 'she', r: 'subj', g: '她' },
          { t: 'fell asleep', r: 'verb', g: '睡着' },
          { t: 'at once', r: 'adv', g: '立刻' }
        ],
        tip: 'so + 形容词 + that 从句，表示“如此……以至于……”；fall asleep 是“睡着”。'
      }
    ]
  },
  {
    id: 'u15',
    pack: '提升篇 · B1',
    level: 'B1',
    title: '非谓语动词',
    subtitle: '一句话只能有一个谓语',
    pattern: 'to do / doing / done 不作谓语',
    guide: [
      { h: '为什么要有非谓语', b: '一个简单句只能有一个谓语动词；出现第二个动词时，要把它变成非谓语形式：to do、doing 或 done。' },
      { h: '不定式 to do', b: '常表目的、将来，或用在 want / hope / decide / plan / tell / ask 等动词后作宾语或补语。' },
      { h: '动名词 doing', b: '相当于名词，可作主语或宾语；常见于 enjoy / finish / mind / practice / keep 之后，以及介词后面。' },
      { h: '分词 doing / done', b: '现在分词表主动、进行（the falling leaves 正在落的叶子）；过去分词表被动、完成（the fallen leaves 落下的叶子）。' }
    ],
    sentences: [
      {
        id: 'u15s1',
        en: 'I want to buy a new phone.',
        zh: '我想买一部新手机。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'want', r: 'verb', g: '想' },
          { t: 'to buy a new phone', r: 'obj', g: '买一部新手机（不定式短语作宾语）' }
        ],
        tip: 'want 后面接不定式 to do；整个 to buy a new phone 作 want 的宾语。'
      },
      {
        id: 'u15s2',
        en: 'He enjoys listening to pop music.',
        zh: '他喜欢听流行音乐。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: 'enjoys', r: 'verb', g: '喜欢（enjoy 的第三人称单数）' },
          { t: 'listening to pop music', r: 'obj', g: '听流行音乐（动名词短语作宾语）' }
        ],
        tip: 'enjoy 后面只能接 doing，不能接 to do。'
      },
      {
        id: 'u15s3',
        en: 'The teacher told us to hand in the homework on time.',
        zh: '老师让我们按时交作业。',
        chunks: [
          { t: 'The teacher', r: 'subj', g: '老师' },
          { t: 'told', r: 'verb', g: '告诉（tell 的过去式）' },
          { t: 'us', r: 'obj', g: '我们（宾语）' },
          { t: 'to hand in', r: 'comp', g: '上交（不定式作宾语补足语）' },
          { t: 'the homework', r: 'obj', g: '作业' },
          { t: 'on time', r: 'adv', g: '按时' }
        ],
        tip: 'tell sb. to do sth. 告诉某人做某事；to hand in 补充说明 us 要做的动作。'
      },
      {
        id: 'u15s4',
        en: 'It is important for students to get enough sleep.',
        zh: '对学生来说，睡够觉很重要。',
        chunks: [
          { t: 'It', r: 'subj', g: '它（形式主语）' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'important', r: 'pred', g: '重要的' },
          { t: 'for students', r: 'adv', g: '对学生来说' },
          { t: 'to get enough sleep', r: 'subj', g: '睡够觉（真正的主语）' }
        ],
        tip: 'It is + 形容词 + for sb. + to do sth. 是高频句型；it 是形式主语，不定式才是真正的主语。'
      },
      {
        id: 'u15s5',
        en: 'She finished reading the book last night.',
        zh: '她昨晚读完了这本书。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'finished', r: 'verb', g: '完成（过去式）' },
          { t: 'reading the book', r: 'obj', g: '读这本书（动名词短语作宾语）' },
          { t: 'last night', r: 'adv', g: '昨晚' }
        ],
        tip: 'finish 后面接 doing：finish doing sth. 完成做某事。'
      },
      {
        id: 'u15s6',
        en: 'Walking to school is a good way to keep healthy.',
        zh: '步行上学是保持健康的好方法。',
        chunks: [
          { t: 'Walking to school', r: 'subj', g: '步行上学（动名词短语作主语）' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'a good way', r: 'pred', g: '一个好方法' },
          { t: 'to keep healthy', r: 'attr', g: '保持健康（不定式作定语）' }
        ],
        tip: '动名词短语 Walking to school 作主语，谓语用单数 is；to keep healthy 修饰 way，作后置定语。'
      }
    ]
  },
  {
    id: 'u16',
    pack: '提升篇 · B1+',
    level: 'B1+',
    title: '虚拟语气与倒装',
    subtitle: '和事实相反的假设，以及强调语序',
    pattern: 'If + 过去式（were）, 主语 + would do；否定词 / only 放句首引起部分倒装',
    guide: [
      { h: '与现在事实相反的虚拟', b: 'If + 主语 + 过去式（be 动词一律用 were）, 主语 + would / could / might + 动词原形：If I were you, I would...' },
      { h: 'wish 的用法', b: 'wish 后的从句用“后退一步”的时态表示与现在事实相反的愿望：I wish I could fly. 事实是我不会飞。' },
      { h: '建议、要求、命令类动词', b: 'suggest / advise / order / require 后的从句用 (should) + 动词原形，should 常可省略。' },
      { h: '部分倒装', b: '否定词（never, hardly, seldom, not only 等）位于句首时，助动词提到主语前面：Never have I seen...' }
    ],
    sentences: [
      {
        id: 'u16s1',
        en: 'If I were you, I would say sorry to her.',
        zh: '如果我是你，我会向她道歉。',
        chunks: [
          { t: 'If', r: 'conn', g: '如果（虚拟条件从句）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'were', r: 'verb', g: '是（虚拟语气一律用 were）' },
          { t: 'you,', r: 'pred', g: '你' },
          { t: 'I', r: 'subj', g: '我（主句）' },
          { t: 'would', r: 'verb', g: '会' },
          { t: 'say', r: 'verb', g: '说' },
          { t: 'sorry', r: 'pred', g: '抱歉' },
          { t: 'to her.', r: 'adv', g: '向她' }
        ],
        tip: '与现在事实相反的虚拟：If + 过去式（be 用 were），主句用 would + 动词原形。'
      },
      {
        id: 'u16s2',
        en: 'I wish I could fly like a bird.',
        zh: '我希望自己能像鸟一样飞。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'wish', r: 'verb', g: '希望' },
          { t: 'I', r: 'subj', g: '我（从句主语）' },
          { t: 'could', r: 'verb', g: '能（can 的过去式，表虚拟）' },
          { t: 'fly', r: 'verb', g: '飞' },
          { t: 'like a bird.', r: 'adv', g: '像鸟一样' }
        ],
        tip: 'wish 后的从句用过去式表示与现在事实相反的愿望；could 是 can 的虚拟形式。'
      },
      {
        id: 'u16s3',
        en: 'She suggested that we should start early.',
        zh: '她建议我们早点出发。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'suggested', r: 'verb', g: '建议（过去式）' },
          { t: 'that', r: 'conn', g: '引导词' },
          { t: 'we', r: 'subj', g: '我们' },
          { t: 'should', r: 'verb', g: '应该（可省略）' },
          { t: 'start', r: 'verb', g: '出发' },
          { t: 'early.', r: 'adv', g: '早点' }
        ],
        tip: 'suggest 表示“建议”时，从句谓语用 (should) + 动词原形，should 常可省略。'
      },
      {
        id: 'u16s4',
        en: 'It is high time that we took action.',
        zh: '是我们该采取行动的时候了。',
        chunks: [
          { t: 'It', r: 'subj', g: '它（形式主语）' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'high time', r: 'pred', g: '正是……的时候' },
          { t: 'that', r: 'conn', g: '引导词（常省略）' },
          { t: 'we', r: 'subj', g: '我们' },
          { t: 'took', r: 'verb', g: '采取（take 的过去式）' },
          { t: 'action.', r: 'obj', g: '行动' }
        ],
        tip: 'It is high time that + 主语 + 过去式，表示“早该做某事了”。'
      },
      {
        id: 'u16s5',
        en: 'Not only did he pass the exam, but he also got the highest score.',
        zh: '他不仅通过了考试，还得了最高分。',
        chunks: [
          { t: 'Not only', r: 'conn', g: '不仅（放句首引起倒装）' },
          { t: 'did', r: 'verb', g: '助动词（提到主语前）' },
          { t: 'he', r: 'subj', g: '他' },
          { t: 'pass', r: 'verb', g: '通过（原形）' },
          { t: 'the exam,', r: 'obj', g: '考试' },
          { t: 'but', r: 'conn', g: '而且' },
          { t: 'he', r: 'subj', g: '他' },
          { t: 'also', r: 'adv', g: '也' },
          { t: 'got', r: 'verb', g: '得了（get 的过去式）' },
          { t: 'the highest score.', r: 'obj', g: '最高分' }
        ],
        tip: 'Not only 位于句首时，前一个分句要部分倒装：did he pass；后一个分句照常。'
      },
      {
        id: 'u16s6',
        en: 'Never have I seen such a beautiful sunset.',
        zh: '我从未见过如此美丽的日落。',
        chunks: [
          { t: 'Never', r: 'adv', g: '从未（否定词放句首）' },
          { t: 'have', r: 'verb', g: '助动词（提到主语前）' },
          { t: 'I', r: 'subj', g: '我' },
          { t: 'seen', r: 'verb', g: '见过（过去分词）' },
          { t: 'such a beautiful sunset.', r: 'obj', g: '如此美丽的日落' }
        ],
        tip: '否定副词 never 放句首，句子要部分倒装：have 提到主语 I 前面。'
      }
    ]
  }
];