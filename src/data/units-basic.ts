import { Unit } from '../types';

export const UNITS_BASIC: Unit[] = [
  {
    id: 'u01',
    pack: '基础篇 · A1',
    level: 'A1',
    title: 'be 动词与主系表',
    subtitle: '先把句子的“等号”立起来',
    pattern: '主语 + be（am / is / are / was / were）+ 表语',
    guide: [
      { h: 'be 动词随主语变形', b: 'I 用 am，you 用 are，he / she / it 和单数名词用 is，复数一律用 are；过去式 am / is 变 was，are 变 were。' },
      { h: '主系表：be 就是等号', b: '主语 + be + 表语，就是“甲 = 乙”。表语可以是名词（a teacher）、形容词（kind）或介词短语（at home）。' },
      { h: '否定与疑问', b: '否定把 not 放在 be 后面（is not / isn\'t）；一般疑问句把 be 提到句首（Are you...?），回答 Yes, I am. / No, I\'m not.' },
      { h: '中文里没有的 be，英文不能省', b: '中文说“我很累”没有“是”，英文必须补上：I am tired. 形容词前不能光秃秃地只放主语。' }
    ],
    sentences: [
      {
        id: 'u01s1',
        en: 'I am a student at this school.',
        zh: '我是这所学校的一名学生。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'am', r: 'verb', g: '是（I 专用）' },
          { t: 'a student', r: 'pred', g: '一名学生' },
          { t: 'at this school', r: 'attr', g: '在这所学校' }
        ],
        tip: 'I 只能搭配 am；a student 是名词作表语，说明“我”是谁。'
      },
      {
        id: 'u01s2',
        en: 'She is very kind to her classmates.',
        zh: '她对同学们非常友善。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'very kind', r: 'pred', g: '非常友善' },
          { t: 'to her classmates', r: 'adv', g: '对她的同学们' }
        ],
        tip: 'be kind to sb. 是固定搭配“对某人友善”；very 修饰形容词 kind。'
      },
      {
        id: 'u01s3',
        en: 'My parents are both teachers.',
        zh: '我的父母都是老师。',
        chunks: [
          { t: 'My parents', r: 'subj', g: '我的父母' },
          { t: 'are', r: 'verb', g: '是' },
          { t: 'both', r: 'adv', g: '两个都（同位语，放在 be 后）' },
          { t: 'teachers', r: 'pred', g: '老师' }
        ],
        tip: '主语 My parents 是复数，所以用 are；both 作同位语，常放在 be 动词后面。'
      },
      {
        id: 'u01s4',
        en: 'The weather was cold yesterday.',
        zh: '昨天天气很冷。',
        chunks: [
          { t: 'The weather', r: 'subj', g: '天气' },
          { t: 'was', r: 'verb', g: '是（过去式）' },
          { t: 'cold', r: 'pred', g: '冷的' },
          { t: 'yesterday', r: 'adv', g: '昨天' }
        ],
        tip: '谈论过去的天气用过去式 was / were；时间状语 yesterday 放句尾。'
      },
      {
        id: 'u01s5',
        en: 'Are you ready for the exam?',
        zh: '你准备好考试了吗？',
        chunks: [
          { t: 'Are', r: 'verb', g: '是（提到句首变疑问）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'ready', r: 'pred', g: '准备好的' },
          { t: 'for the exam', r: 'adv', g: '为这次考试' }
        ],
        tip: 'be 动词提到句首就变成一般疑问句；be ready for 是“为……做好准备”。'
      },
      {
        id: 'u01s6',
        en: 'It is important to learn from mistakes.',
        zh: '从错误中学习很重要。',
        chunks: [
          { t: 'It', r: 'subj', g: '它（形式主语）' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'important', r: 'pred', g: '重要的' },
          { t: 'to learn from mistakes', r: 'subj', g: '从错误中学习（真正的主语）' }
        ],
        tip: 'It 作形式主语，真正的主语是后面的不定式 to learn from mistakes。学会这个句型，写作立刻高级。'
      }
    ]
  },
  {
    id: 'u02',
    pack: '基础篇 · A1',
    level: 'A1',
    title: 'There be 句型',
    subtitle: '“有”不是 have，先看这里',
    pattern: 'There + be + 主语 + 地点 / 时间',
    guide: [
      { h: 'There be = “有”', b: '表示“某处 / 某时有某物”。There 只是引导词，不译成“那里”；真正的主语在 be 后面。' },
      { h: '就近原则', b: 'be 用 is 还是 are，看离它最近的那个名词：There is a book and two pens...（看 a book）；There are two pens and a book...（看 two pens）。' },
      { h: '否定与疑问', b: '否定直接在 be 后加 not：There isn\'t any milk. 疑问把 be 提前：Is there a bank near here?' },
      { h: '不同时态', b: 'There was / There were 表过去；There will be 表将来；There have been 表现在完成。' }
    ],
    sentences: [
      {
        id: 'u02s1',
        en: 'There is a small garden behind our house.',
        zh: '我们家后面有一个小花园。',
        chunks: [
          { t: 'There', r: 'conn', g: '引导词，本身不译' },
          { t: 'is', r: 'verb', g: '有（存在）' },
          { t: 'a small garden', r: 'subj', g: '一个小花园' },
          { t: 'behind our house', r: 'adv', g: '在我们家后面' }
        ],
        tip: 'a small garden 是单数，所以用 is；地点 behind our house 放句尾。'
      },
      {
        id: 'u02s2',
        en: 'There are two books on the desk.',
        zh: '桌子上有两本书。',
        chunks: [
          { t: 'There', r: 'conn', g: '引导词，本身不译' },
          { t: 'are', r: 'verb', g: '有（存在）' },
          { t: 'two books', r: 'subj', g: '两本书' },
          { t: 'on the desk', r: 'adv', g: '在桌子上' }
        ],
        tip: 'two books 是复数，用 are。'
      },
      {
        id: 'u02s3',
        en: 'There is some milk in the fridge.',
        zh: '冰箱里有一些牛奶。',
        chunks: [
          { t: 'There', r: 'conn', g: '引导词，本身不译' },
          { t: 'is', r: 'verb', g: '有（存在）' },
          { t: 'some milk', r: 'subj', g: '一些牛奶' },
          { t: 'in the fridge', r: 'adv', g: '在冰箱里' }
        ],
        tip: 'milk 是不可数名词，用 is；some 可以修饰不可数名词或复数名词。'
      },
      {
        id: 'u02s4',
        en: 'Is there a bank near here?',
        zh: '这附近有银行吗？',
        chunks: [
          { t: 'Is', r: 'verb', g: '有（提前构成疑问）' },
          { t: 'there', r: 'conn', g: '引导词' },
          { t: 'a bank', r: 'subj', g: '一家银行' },
          { t: 'near here', r: 'adv', g: '在这附近' }
        ],
        tip: '一般疑问句把 is 提到 there 前面；回答 Yes, there is. / No, there isn\'t.'
      },
      {
        id: 'u02s5',
        en: 'There was a heavy rain last night.',
        zh: '昨晚下了一场大雨。',
        chunks: [
          { t: 'There', r: 'conn', g: '引导词，本身不译' },
          { t: 'was', r: 'verb', g: '有（过去式）' },
          { t: 'a heavy rain', r: 'subj', g: '一场大雨' },
          { t: 'last night', r: 'adv', g: '昨晚' }
        ],
        tip: '表过去用 was / were；heavy rain 是“大雨”，不是“重雨”。'
      },
      {
        id: 'u02s6',
        en: 'There will be a meeting tomorrow.',
        zh: '明天将有一场会议。',
        chunks: [
          { t: 'There', r: 'conn', g: '引导词，本身不译' },
          { t: 'will be', r: 'verb', g: '将有' },
          { t: 'a meeting', r: 'subj', g: '一场会议' },
          { t: 'tomorrow', r: 'adv', g: '明天' }
        ],
        tip: 'There be 的将来时：There will be... 或 There is going to be...'
      }
    ]
  },
  {
    id: 'u03',
    pack: '基础篇 · A1',
    level: 'A1',
    title: '名词、冠词与所有格',
    subtitle: 'a、an、the 和名词的小尾巴',
    pattern: '冠词 + 名词；名词 + \'s',
    guide: [
      { h: 'a / an / the', b: 'a、an 表“一个”，用于首次提到的可数名词单数；an 用在元音音素前（an apple, an hour）。the 表特指，双方都知道或后有限定成分时用。' },
      { h: '可数与不可数', b: '可数名词有复数（book → books）；不可数名词（water, milk, advice）没有复数，也不能直接用 a / an 修饰。' },
      { h: '复数规则', b: '一般加 -s；s / x / ch / sh 结尾加 -es；辅音字母 + y 变 y 为 i 加 -es；特殊：child → children，man → men，foot → feet。' },
      { h: '名词所有格', b: '有生命的名词加 \'s（my sister\'s keys）；以 s 结尾的复数只加 \'（teachers\' office）；无生命的名词常用 of（the door of the room）。' }
    ],
    sentences: [
      {
        id: 'u03s1',
        en: 'The book on the table is mine.',
        zh: '桌上的那本书是我的。',
        chunks: [
          { t: 'The book', r: 'subj', g: '那本书' },
          { t: 'on the table', r: 'attr', g: '在桌上的' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'mine', r: 'pred', g: '我的（= my book）' }
        ],
        tip: 'on the table 是介词短语作定语，跟在名词后面修饰它；mine 是名词性物主代词，等于 my book。'
      },
      {
        id: 'u03s2',
        en: 'An apple a day keeps the doctor away.',
        zh: '一天一苹果，医生远离我。',
        chunks: [
          { t: 'An apple', r: 'subj', g: '一个苹果' },
          { t: 'a day', r: 'adv', g: '每天' },
          { t: 'keeps', r: 'verb', g: '使……保持' },
          { t: 'the doctor', r: 'obj', g: '医生' },
          { t: 'away', r: 'comp', g: '远离' }
        ],
        tip: 'an 用在元音音素前；keeps the doctor away 是“使医生远离”，away 作宾语补足语。'
      },
      {
        id: 'u03s3',
        en: 'Children like playing with toy cars.',
        zh: '孩子们喜欢玩玩具车。',
        chunks: [
          { t: 'Children', r: 'subj', g: '孩子们（child 的复数）' },
          { t: 'like', r: 'verb', g: '喜欢' },
          { t: 'playing', r: 'obj', g: '玩（动名词作宾语）' },
          { t: 'with toy cars', r: 'adv', g: '和玩具车一起' }
        ],
        tip: 'like doing sth. 表示一贯喜欢做某事；with toy cars 补充说明玩的工具。'
      },
      {
        id: 'u03s4',
        en: "These are my sister's keys.",
        zh: '这些是我姐姐的钥匙。',
        chunks: [
          { t: 'These', r: 'subj', g: '这些' },
          { t: 'are', r: 'verb', g: '是' },
          { t: "my sister's", r: 'attr', g: '我姐姐的（所有格）' },
          { t: 'keys', r: 'pred', g: '钥匙（复数）' }
        ],
        tip: 'These 是复数指示代词，用 are；my sister\'s 是名词所有格，修饰后面的 keys。'
      },
      {
        id: 'u03s5',
        en: 'Water is important for all living things.',
        zh: '水对所有生物都很重要。',
        chunks: [
          { t: 'Water', r: 'subj', g: '水' },
          { t: 'is', r: 'verb', g: '是' },
          { t: 'important', r: 'pred', g: '重要的' },
          { t: 'for all living things', r: 'adv', g: '对所有生物' }
        ],
        tip: 'water 不可数，谓语用 is；be important for 是“对……重要”。'
      },
      {
        id: 'u03s6',
        en: 'They visited a museum with their friends last Sunday.',
        zh: '上周日他们和朋友参观了一家博物馆。',
        chunks: [
          { t: 'They', r: 'subj', g: '他们' },
          { t: 'visited', r: 'verb', g: '参观了（过去式）' },
          { t: 'a museum', r: 'obj', g: '一家博物馆' },
          { t: 'with their friends', r: 'adv', g: '和他们的朋友一起' },
          { t: 'last Sunday', r: 'adv', g: '上周日' }
        ],
        tip: 'visited 已经表明动作发生在过去；多个状语放句尾时，通常“方式 / 伴随在前，时间在后”。'
      }
    ]
  },
  {
    id: 'u04',
    pack: '基础篇 · A1',
    level: 'A1',
    title: '一般现在时',
    subtitle: '习惯、事实和三单的 -s',
    pattern: '主语 + 动词原形 / 动词三单（-s）',
    guide: [
      { h: '什么时候用', b: '①经常性、习惯性的动作（every day, often）；②客观事实和普遍真理（The sun rises in the east.）；③按时刻表会发生的事。' },
      { h: '第三人称单数', b: '主语是 he / she / it 或单数名词时，谓语动词加 -s：plays, watches, studies；have 变 has，be 变 is。' },
      { h: '否定与疑问借 do / does', b: '否定：don\'t / doesn\'t + 动词原形；疑问：Do / Does + 主语 + 动词原形？注意：借了 does，后面动词一定回到原形。' },
      { h: '频度副词的位置', b: 'always, usually, often, sometimes, never 放在实义动词前、be 动词后：He often plays... / He is often late.' }
    ],
    sentences: [
      {
        id: 'u04s1',
        en: 'He plays basketball every weekend.',
        zh: '他每个周末打篮球。',
        chunks: [
          { t: 'He', r: 'subj', g: '他' },
          { t: 'plays', r: 'verb', g: '打（三单加 s）' },
          { t: 'basketball', r: 'obj', g: '篮球' },
          { t: 'every weekend', r: 'adv', g: '每个周末' }
        ],
        tip: '主语 he 是第三人称单数，play 要加 s 变成 plays。'
      },
      {
        id: 'u04s2',
        en: 'My mother usually gets up at six.',
        zh: '我妈妈通常六点起床。',
        chunks: [
          { t: 'My mother', r: 'subj', g: '我妈妈' },
          { t: 'usually', r: 'adv', g: '通常' },
          { t: 'gets up', r: 'verb', g: '起床（三单）' },
          { t: 'at six', r: 'adv', g: '在六点' }
        ],
        tip: '频度副词 usually 放在实义动词前；get up 是固定短语。'
      },
      {
        id: 'u04s3',
        en: 'The sun rises in the east.',
        zh: '太阳从东方升起。',
        chunks: [
          { t: 'The sun', r: 'subj', g: '太阳' },
          { t: 'rises', r: 'verb', g: '升起（三单）' },
          { t: 'in the east', r: 'adv', g: '在东方' }
        ],
        tip: '客观真理用一般现在时，不管什么时候说。'
      },
      {
        id: 'u04s4',
        en: 'Do you often go to the library?',
        zh: '你经常去图书馆吗？',
        chunks: [
          { t: 'Do', r: 'verb', g: '助动词，构成疑问' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'often', r: 'adv', g: '经常' },
          { t: 'go', r: 'verb', g: '去（原形）' },
          { t: 'to the library', r: 'adv', g: '去图书馆' }
        ],
        tip: '一般现在时的疑问句借助动词 do 放句首，后面的动词用原形。'
      },
      {
        id: 'u04s5',
        en: "She doesn't like coffee.",
        zh: '她不喜欢咖啡。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: "doesn't", r: 'verb', g: '助动词否定（does not）' },
          { t: 'like', r: 'verb', g: '喜欢（原形）' },
          { t: 'coffee', r: 'obj', g: '咖啡' }
        ],
        tip: 'doesn\'t 已经体现了三单，后面的动词用原形 like，不能再加 s。'
      },
      {
        id: 'u04s6',
        en: 'We have four English classes every week.',
        zh: '我们每周有四节英语课。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'have', r: 'verb', g: '有' },
          { t: 'four English classes', r: 'obj', g: '四节英语课' },
          { t: 'every week', r: 'adv', g: '每周' }
        ],
        tip: '主语 we 是复数，用原形 have。'
      }
    ]
  },
  {
    id: 'u05',
    pack: '基础篇 · A1',
    level: 'A1',
    title: '现在进行时',
    subtitle: '此刻正在发生的事',
    pattern: '主语 + am / is / are + doing',
    guide: [
      { h: '表示“正在做”', b: '说话这一刻正在进行的动作：She is reading now. 也用于现阶段正在进行的事：I am learning English this year.' },
      { h: '结构：be + 动词 ing', b: 'am / is / are 是助动词，随主语变；动词加 -ing：一般直接加（read → reading），去 e 加 ing（make → making），双写末尾辅音（run → running）。' },
      { h: '否定与疑问', b: '否定：be + not + doing（isn\'t reading）；疑问：be 提前（Is she reading?）。' },
      { h: '不是所有动词都用进行时', b: '表示喜恶、认知、拥有的动词（like, know, want, have“拥有”）通常不用进行时。' }
    ],
    sentences: [
      {
        id: 'u05s1',
        en: 'She is reading a book in her room.',
        zh: '她正在房间里看书。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: 'is', r: 'verb', g: '助动词，表进行' },
          { t: 'reading', r: 'verb', g: '读' },
          { t: 'a book', r: 'obj', g: '一本书' },
          { t: 'in her room', r: 'adv', g: '在她的房间里' }
        ],
        tip: '现在进行时：is + reading；is 是助动词，和 reading 一起构成谓语。'
      },
      {
        id: 'u05s2',
        en: 'Look! The children are playing football.',
        zh: '看！孩子们正在踢足球。',
        chunks: [
          { t: 'Look!', r: 'excl', g: '看！' },
          { t: 'The children', r: 'subj', g: '孩子们' },
          { t: 'are', r: 'verb', g: '助动词，表进行' },
          { t: 'playing', r: 'verb', g: '踢' },
          { t: 'football', r: 'obj', g: '足球' }
        ],
        tip: 'Look! / Listen! 开头常提示后面用现在进行时。'
      },
      {
        id: 'u05s3',
        en: 'I am listening to music now.',
        zh: '我现在正在听音乐。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'am', r: 'verb', g: '助动词，表进行' },
          { t: 'listening to', r: 'verb', g: '听（listen to 固定搭配）' },
          { t: 'music', r: 'obj', g: '音乐' },
          { t: 'now', r: 'adv', g: '现在' }
        ],
        tip: 'listen 是不及物动词，接“音乐”要带介词 to；I 搭配 am。'
      },
      {
        id: 'u05s4',
        en: 'Are they waiting for the bus?',
        zh: '他们正在等公交车吗？',
        chunks: [
          { t: 'Are', r: 'verb', g: '助动词提前，表进行' },
          { t: 'they', r: 'subj', g: '他们' },
          { t: 'waiting for', r: 'verb', g: '等（wait for 固定搭配）' },
          { t: 'the bus', r: 'obj', g: '公交车' }
        ],
        tip: '现在进行时的疑问句把 be 动词提到句首。'
      },
      {
        id: 'u05s5',
        en: 'It is raining heavily outside.',
        zh: '外面正在下大雨。',
        chunks: [
          { t: 'It', r: 'subj', g: '它（指天气）' },
          { t: 'is', r: 'verb', g: '助动词，表进行' },
          { t: 'raining', r: 'verb', g: '下雨' },
          { t: 'heavily', r: 'adv', g: '猛烈地' },
          { t: 'outside', r: 'adv', g: '在外面' }
        ],
        tip: '表示天气、时间、距离时，主语常用 it；副词 heavily 修饰 raining。'
      },
      {
        id: 'u05s6',
        en: 'We are having an English class at the moment.',
        zh: '我们此刻正在上英语课。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'are', r: 'verb', g: '助动词，表进行' },
          { t: 'having', r: 'verb', g: '上（课）' },
          { t: 'an English class', r: 'obj', g: '一节英语课' },
          { t: 'at the moment', r: 'adv', g: '此刻' }
        ],
        tip: 'at the moment = now，是现在进行时的标志时间状语。'
      }
    ]
  },
  {
    id: 'u06',
    pack: '基础篇 · A1',
    level: 'A2',
    title: '一般过去时',
    subtitle: '讲已经发生的事',
    pattern: '主语 + 动词过去式（did）',
    guide: [
      { h: '什么时候用', b: '过去某个时间发生并已结束的动作或状态，常带 yesterday, last week, ...ago, in 2020 等时间。' },
      { h: '规则变化', b: '一般加 -ed（visit → visited）；e 结尾加 -d（like → liked）；辅音字母 + y 变 y 为 i 加 -ed（study → studied）；重读闭音节双写末尾字母（stop → stopped）。' },
      { h: '常见不规则动词', b: 'go → went，have → had，do → did，see → saw，take → took，come → came，buy → bought，get → got。' },
      { h: '否定与疑问', b: '否定：didn\'t + 动词原形；疑问：Did + 主语 + 动词原形？同样，借了 did，动词回到原形。' }
    ],
    sentences: [
      {
        id: 'u06s1',
        en: 'I visited my grandparents last weekend.',
        zh: '上周末我去看望了祖父母。',
        chunks: [
          { t: 'I', r: 'subj', g: '我' },
          { t: 'visited', r: 'verb', g: '看望了（过去式）' },
          { t: 'my grandparents', r: 'obj', g: '我的祖父母' },
          { t: 'last weekend', r: 'adv', g: '上周末' }
        ],
        tip: 'visit 是规则动词，过去式加 ed；last weekend 提示用一般过去时。'
      },
      {
        id: 'u06s2',
        en: "She didn't watch TV last night.",
        zh: '她昨晚没看电视。',
        chunks: [
          { t: 'She', r: 'subj', g: '她' },
          { t: "didn't", r: 'verb', g: '助动词否定（did not）' },
          { t: 'watch', r: 'verb', g: '看（原形）' },
          { t: 'TV', r: 'obj', g: '电视' },
          { t: 'last night', r: 'adv', g: '昨晚' }
        ],
        tip: 'didn\'t 后面用动词原形 watch，绝对不能写 watched。'
      },
      {
        id: 'u06s3',
        en: 'Were you at home yesterday afternoon?',
        zh: '你昨天下午在家吗？',
        chunks: [
          { t: 'Were', r: 'verb', g: '是（过去式提前）' },
          { t: 'you', r: 'subj', g: '你' },
          { t: 'at home', r: 'adv', g: '在家' },
          { t: 'yesterday afternoon', r: 'adv', g: '昨天下午' }
        ],
        tip: '含 be 动词的过去时疑问句，直接把 was / were 提到句首。'
      },
      {
        id: 'u06s4',
        en: 'They went to the park and took many photos.',
        zh: '他们去了公园，拍了很多照片。',
        chunks: [
          { t: 'They', r: 'subj', g: '他们' },
          { t: 'went', r: 'verb', g: '去了（go 的过去式）' },
          { t: 'to the park', r: 'adv', g: '去公园' },
          { t: 'and', r: 'conn', g: '并且' },
          { t: 'took', r: 'verb', g: '拍了（take 的过去式）' },
          { t: 'many photos', r: 'obj', g: '许多照片' }
        ],
        tip: 'and 连接两个并列的过去式谓语 went 和 took；photo 的复数是 photos。'
      },
      {
        id: 'u06s5',
        en: 'We had a great time at the party.',
        zh: '我们在聚会上玩得很开心。',
        chunks: [
          { t: 'We', r: 'subj', g: '我们' },
          { t: 'had', r: 'verb', g: '有（have 的过去式）' },
          { t: 'a great time', r: 'obj', g: '一段美好的时光' },
          { t: 'at the party', r: 'adv', g: '在聚会上' }
        ],
        tip: 'have a great time 是“玩得开心”；have 的过去式是 had。'
      },
      {
        id: 'u06s6',
        en: 'Tom cleaned his room two hours ago.',
        zh: '汤姆两小时前打扫了他的房间。',
        chunks: [
          { t: 'Tom', r: 'subj', g: '汤姆' },
          { t: 'cleaned', r: 'verb', g: '打扫了（过去式）' },
          { t: 'his room', r: 'obj', g: '他的房间' },
          { t: 'two hours ago', r: 'adv', g: '两小时前' }
        ],
        tip: '“... ago”是过去时的典型标志词。'
      }
    ]
  }
];