import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第一册 · 开口句（A0 起步）
 * 从最简单的完整句开始：自我介绍、这是/那是、我的家人、颜色、数字、我的一天、课堂用语、第一次见面小对话。
 * 每课 6 句，句型由短到长，前一句学过的词后一句接着用。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy1l1',
    title: '第 1 课 · 你好，我叫……',
    subtitle: '最简单的自我介绍：Hello / My name is / I am',
    pattern: 'My name is + 名字 ／ I am + 名字',
    guide: [
      { h: '先说 Hello，再报名', b: '打招呼用 Hello! 或 Hi!；报名字最稳的句式是 My name is + 名字，也可以说 I am + 名字。' },
      { h: '名字不用 a / the', b: '人名是专有名词，前面不加 a 或 the：My name is Li Ming. 不写成 a Li Ming。' }
    ],
    sents: [
      "Hello! My name is Li Ming. ||| 你好！我叫李明。 ||| My name is + 名字，是最稳妥的自我介绍。 ||| Hello!|excl=你好！ · My name|subj=我的名字 · is|verb=是 · Li Ming|pred=李明",
      "Hi! I am Amy. ||| 嗨！我是艾米。 ||| I am + 名字 = 我是……，口语里常缩成 I'm。 ||| Hi!|excl=嗨！ · I|subj=我 · am|verb=是 · Amy|pred=艾米",
      "Nice to meet you. ||| 很高兴认识你。 ||| 初次见面固定客套话，四个词一口气说完。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you|obj=你",
      "Nice to meet you, too. ||| 我也很高兴认识你。 ||| 对方说 Nice to meet you.，你就回这句，too 放句尾表「也」。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you,|obj=你 · too.|adv=也",
      "This is my friend, Tom. ||| 这是我的朋友，汤姆。 ||| This is 用来把身边的人介绍给别人。 ||| This|subj=这位 · is|verb=是 · my friend,|pred=我的朋友， · Tom.|pred=汤姆",
      "Welcome to our class! ||| 欢迎来到我们班！ ||| Welcome to + 地方 = 欢迎来到…… ||| Welcome|verb=欢迎 · to our class!|adv=到我们班！"
    ]
  },
  {
    id: 'sy1l2',
    title: '第 2 课 · 这是什么？',
    subtitle: 'This is / That is / It is 与一般疑问句',
    pattern: 'What is this? ／ This is + 单数名词 ／ Is this ...?',
    guide: [
      { h: '近 this，远 that', b: '离自己近的东西用 this，离得远用 that；回答时用 it 代替 this / that，避免重复。' },
      { h: '疑问句把 is 提前', b: '陈述句 This is your bag. 变疑问句，把 is 提到 this 前面：Is this your bag?' }
    ],
    sents: [
      "What is this? ||| 这是什么？ ||| 问近处的东西用 What is this?，口语常说 What's this? ||| What|pred=什么 · is|verb=是 · this?|subj=这",
      "This is a book. ||| 这是一本书。 ||| This is + a + 单数名词，介绍近处的一样东西。 ||| This|subj=这 · is|verb=是 · a book.|pred=一本书",
      "It is a red pen. ||| 这是一支红色的钢笔。 ||| 颜色形容词放在名词前面：a red pen。 ||| It|subj=它 · is|verb=是 · a red pen.|pred=一支红色的钢笔",
      "Is this your bag? ||| 这是你的书包吗？ ||| 把 is 提到 this 前面，就变成问「是不是」。 ||| Is|verb=是 · this|subj=这 · your bag?|pred=你的书包",
      "No, it is not my bag. ||| 不，它不是我的书包。 ||| 否定回答：No, it is not ...，is not 常缩成 isn't。 ||| No,|excl=不， · it|subj=它 · is|verb=是 · not|adv=不 · my bag.|pred=我的书包",
      "That is her ruler. ||| 那是她的尺子。 ||| 远处的东西用 that 开头，她的用 her。 ||| That|subj=那 · is|verb=是 · her ruler.|pred=她的尺子"
    ]
  },
  {
    id: 'sy1l3',
    title: '第 3 课 · 我的家人',
    subtitle: '介绍家人：This is / She is / I have',
    pattern: 'This is my + 家人 ／ He / She is a + 职业 ／ I have ...',
    guide: [
      { h: 'he 他，she 她', b: '男性家人用 he，女性家人用 she；说「他是老师」就是 He is a teacher.' },
      { h: 'have 表拥有', b: 'I have + 东西 = 我有……；主语是 he / she 时要把 have 变成 has。' }
    ],
    sents: [
      "This is my mother. ||| 这是我的妈妈。 ||| 介绍家人继续用 This is ... ||| This|subj=这位 · is|verb=是 · my mother.|pred=我的妈妈",
      "She is a teacher. ||| 她是一名老师。 ||| 说职业：He / She is a + 职业。 ||| She|subj=她 · is|verb=是 · a teacher.|pred=一名老师",
      "My father is a doctor. ||| 我的爸爸是一名医生。 ||| 主语 My father 是第三人称单数，用 is。 ||| My father|subj=我的爸爸 · is|verb=是 · a doctor.|pred=一名医生",
      "I have a little brother. ||| 我有一个弟弟。 ||| I have + 名词 = 我有…… ||| I|subj=我 · have|verb=有 · a little brother.|obj=一个弟弟",
      "His name is Ben. ||| 他叫本。 ||| 「他的」用 his，「她的」用 her。 ||| His name|subj=他的名字 · is|verb=是 · Ben.|pred=本",
      "We are a happy family. ||| 我们是快乐的一家人。 ||| 主语是复数用 are；happy 放在名词前修饰 family。 ||| We|subj=我们 · are|verb=是 · a happy family.|pred=快乐的一家人"
    ]
  },
  {
    id: 'sy1l4',
    title: '第 4 课 · 颜色和东西',
    subtitle: '颜色、复数与 These / Those',
    pattern: 'What colour is ...? ／ These / Those are + 复数',
    guide: [
      { h: '单数 is，复数 are', b: 'this / that / it 用 is；these / those / they 和复数名词用 are。' },
      { h: '颜色放名词前', b: 'a blue car、green apples：颜色形容词永远站在名词前面。' }
    ],
    sents: [
      "What colour is your car? ||| 你的小汽车是什么颜色的？ ||| 问颜色：What colour is + 单数东西? ||| What colour|pred=什么颜色 · is|verb=是 · your car?|subj=你的小汽车",
      "It is blue and white. ||| 它是蓝白相间的。 ||| 两个颜色用 and 连起来。 ||| It|subj=它 · is|verb=是 · blue and white.|pred=蓝色和白色",
      "I like green apples. ||| 我喜欢青苹果。 ||| like + 复数名词表示喜欢这一类东西。 ||| I|subj=我 · like|verb=喜欢 · green apples.|obj=青苹果",
      "These books are new. ||| 这些书是新的。 ||| these 指近处的「这些」，后面名词加 s，动词用 are。 ||| These books|subj=这些书 · are|verb=是 · new.|pred=新的",
      "Those shoes are too big. ||| 那双鞋太大了。 ||| those 指远处的「那些」；too + 形容词 = 太…… ||| Those shoes|subj=那双鞋 · are|verb=是 · too big.|pred=太大了",
      "Please give me the yellow one. ||| 请给我那个黄色的。 ||| one 代替前面提过的同类名词，避免重复。 ||| Please|excl=请 · give|verb=给 · me|obj=我 · the yellow one.|obj=那个黄色的"
    ]
  },
  {
    id: 'sy1l5',
    title: '第 5 课 · 数一数',
    subtitle: '数字、年龄、How many 与 There be',
    pattern: 'I am + 数字 + years old ／ How many ... do you have? ／ There are ...',
    guide: [
      { h: '年龄用 years old', b: 'I am ten years old. 也可以说 I am ten.，years old 可以省，但数字不能丢。' },
      { h: 'There be 表「有」', b: '某地有某物用 There is / There are + 东西 + 地点，be 的单复数跟后面的东西走。' }
    ],
    sents: [
      "I am ten years old. ||| 我十岁。 ||| 年龄：I am + 数字 + years old. ||| I|subj=我 · am|verb=是 · ten years old.|pred=十岁",
      "We have six classes today. ||| 今天我们六节课。 ||| 数字放在复数名词前：six classes。 ||| We|subj=我们 · have|verb=有 · six classes|obj=六节课 · today.|adv=今天",
      "There are twenty boys in my class. ||| 我们班有二十个男生。 ||| There are + 复数名词 + 地点。 ||| There|excl=（句型开头） · are|verb=有 · twenty boys|subj=二十个男生 · in my class.|adv=在我们班",
      "How many pencils do you have? ||| 你有多少支铅笔？ ||| 问数量：How many + 复数名词 + do you have? ||| How many|attr=多少 · pencils|obj=铅笔 · do|verb=（助动词） · you|subj=你 · have?|verb=有",
      "I have three pencils and two pens. ||| 我有三支铅笔和两支钢笔。 ||| and 连接两样并列的东西。 ||| I|subj=我 · have|verb=有 · three pencils|obj=三支铅笔 · and|conn=和 · two pens.|obj=两支钢笔",
      "Look! Ten birds are in the tree. ||| 看！树上有十只鸟。 ||| 倒装感更强的说法：Ten birds are in the tree. = There are ten birds in the tree. ||| Look!|excl=看！ · Ten birds|subj=十只鸟 · are|verb=在 · in the tree.|adv=在树上"
    ]
  },
  {
    id: 'sy1l6',
    title: '第 6 课 · 我的一天',
    subtitle: '日常动作与一般现在时',
    pattern: 'I + 动词 ... ／ 主语是 he / she 时动词加 -s',
    guide: [
      { h: '一般现在时说习惯', b: '每天、经常做的事用一般现在时：I get up at six every morning.' },
      { h: '三单加 -s', b: '主语是 he / she / it 或一个人的名字，动词要加 -s：She cooks breakfast.' }
    ],
    sents: [
      "I get up at six every morning. ||| 我每天早上六点起床。 ||| 几点用 at：at six；every morning 表习惯。 ||| I|subj=我 · get up|verb=起床 · at six|adv=在六点 · every morning.|adv=每天早上",
      "I wash my face and brush my teeth. ||| 我洗脸刷牙。 ||| 两个动作并列，第二个动词前也要有主语 I 的搭配：I wash ... and brush ... ||| I|subj=我 · wash|verb=洗 · my face|obj=我的脸 · and|conn=并且 · brush|verb=刷 · my teeth.|obj=我的牙",
      "We have breakfast at seven. ||| 我们七点吃早饭。 ||| 三餐前不加 a：have breakfast。 ||| We|subj=我们 · have breakfast|verb=吃早饭 · at seven.|adv=在七点",
      "Then I go to school by bus. ||| 然后我坐公交车去学校。 ||| 交通方式用 by + 交通工具：by bus / by bike。 ||| Then|adv=然后 · I|subj=我 · go|verb=去 · to school|adv=到学校 · by bus.|adv=坐公交车",
      "Classes start at eight o'clock. ||| 八点开始上课。 ||| 整点可以说 at eight o'clock；主语 Classes 是复数，动词用 start。 ||| Classes|subj=课程 · start|verb=开始 · at eight o'clock.|adv=在八点",
      "I like my school life. ||| 我喜欢我的校园生活。 ||| like + 名词，表达喜欢什么。 ||| I|subj=我 · like|verb=喜欢 · my school life.|obj=我的校园生活"
    ]
  },
  {
    id: 'sy1l7',
    title: '第 7 课 · 在教室里',
    subtitle: '课堂用语与祈使句',
    pattern: '动词开头 = 请别人做某事 ／ Can you ...?',
    guide: [
      { h: '祈使句省略主语', b: 'Open your books. 没有 you，因为是在直接对对方说；加 please 更客气。' },
      { h: 'Can you ...? 提请求', b: 'Can you answer this question? 用 can 提问，回答 Yes, I can. / No, I can\u0027t.' }
    ],
    sents: [
      "Open your books, please. ||| 请打开你们的书。 ||| 动词 open 开头，please 放句尾表客气。 ||| Open|verb=打开 · your books,|obj=你们的书 · please.|excl=请",
      "Listen to me carefully. ||| 仔细听我讲。 ||| listen to + 人/物；carefully 副词修饰 listen。 ||| Listen|verb=听 · to me|obj=我 · carefully.|adv=仔细地",
      "Look at the blackboard. ||| 看黑板。 ||| look at + 东西 = 看…… ||| Look|verb=看 · at the blackboard.|obj=黑板",
      "Can you answer this question? ||| 你能回答这个问题吗？ ||| Can you + 动词原形? 是最常用的请求句式。 ||| Can|verb=能 · you|subj=你 · answer|verb=回答 · this question?|obj=这个问题",
      "Yes, I can. ||| 是的，我能。 ||| 用 can 提问，就用 can 回答。 ||| Yes,|excl=是的， · I|subj=我 · can.|verb=能",
      "Please read after me. ||| 请跟我读。 ||| read after me = 跟着我读。 ||| Please|excl=请 · read|verb=读 · after me.|adv=跟着我"
    ]
  },
  {
    id: 'sy1l8',
    title: '第 8 课 · 小对话：第一次见面',
    subtitle: '把前 7 课的句子放进一段真实对话',
    pattern: 'Are you ...? ／ Where are you from? ／ How old are you?',
    guide: [
      { h: '对话一人一句', b: '第 1、3、5 句是 A 问，第 2、4、6 句是 B 答；听写时报的是整句，不要漏掉前面的 Yes / No。' },
      { h: '问句的三种开头', b: 'Are you ...? 问身份；Where ... 问地点；How old ... 问年龄，三个问句正好各用一次。' }
    ],
    sents: [
      "Good morning! Are you new here? ||| 早上好！你是新来的吗？ ||| Are you + 形容词 / 名词? 问对方是不是…… ||| Good morning!|excl=早上好！ · Are|verb=是 · you|subj=你 · new|pred=新来的 · here?|adv=在这里",
      "Yes, I am. My name is Lily. ||| 是的。我叫莉莉。 ||| 回答 Are you ...? 用 Yes, I am.，再补全自己的名字。 ||| Yes,|excl=是的， · I|subj=我 · am.|verb=是 · My name|subj=我的名字 · is|verb=是 · Lily.|pred=莉莉",
      "Where are you from? ||| 你来自哪里？ ||| Where are you from? 就是「你来自哪里」。 ||| Where|pred=哪里 · are|verb=是 · you|subj=你 · from?|adv=来自",
      "I am from Chengdu. ||| 我来自成都。 ||| be from + 地方 = 来自某地。 ||| I|subj=我 · am|verb=是 · from Chengdu.|adv=来自成都",
      "How old are you? ||| 你多大了？ ||| How old are you? 问年龄。 ||| How old|pred=多大 · are|verb=是 · you?|subj=你",
      "I am eleven. Let's be friends. ||| 我十一岁。我们做朋友吧。 ||| Let's + 动词原形 = 我们一起……吧。 ||| I|subj=我 · am|verb=是 · eleven.|pred=十一岁 · Let's|subj=让我们 · be|verb=做 · friends.|pred=朋友"
    ]
  }
];

export const COURSE_1: BuiltinBook = buildBook(
  {
    id: 'sy-b1',
    title: '鹿鸣课程 · 第一阶 · 启蒙 · 开口句',
    short: '鹿鸣 · 第一阶',
    level: 'A0',
    subtitle: '从 Hello 到第一次见面：最简句起步，一句一句说完整',
    desc: 'A0 起步：自我介绍、这是什么、我的家人、颜色、数字、我的一天、课堂用语，最后用一段小对话收口。'
  },
  LESSONS
);
