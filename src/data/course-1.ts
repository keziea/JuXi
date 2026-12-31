import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第一册 · 开口句（A0 起步）
 * 从最简单的完整句开始：自我介绍、这是/那是、我的家人、颜色、数字、我的一天、课堂用语、第一次见面小对话。
 * 每课 10 句左右：核心句型各配 3~4 个同句型变体（只换名字、名词、颜色、数字），
 * 让人把 "My name is …" 这样的骨架连着说四遍，先把嘴巴练顺，再换场景。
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
      "Hello! My name is {1}. ||| 你好！我叫{1}。 ||| My name is + 名字，是最稳妥的自我介绍。 ||| Hello!|excl=你好！ · My name|subj=我的名字 · is|verb=是 · {1}|pred={1} ||| @Li Ming~李明,Xiao Hong~小红,Wang Fang~王芳,Tom~汤姆",
      "Hi! I am {1}. ||| 嗨！我是{1}。 ||| I am + 名字 = 我是……，口语里常缩成 I'm。 ||| Hi!|excl=嗨！ · I|subj=我 · am|verb=是 · {1}|pred={1} ||| @Amy~艾米,Ben~本,Lily~莉莉",
      "My name is {1}. Nice to meet you. ||| 我叫{1}。很高兴认识你。 ||| 报完名字接一句客套话，一次说完最自然。 ||| My name|subj=我的名字 · is|verb=是 · {1}.|pred={1} · Nice|pred=高兴的 · to meet|attr=认识 · you.|obj=你 ||| @Li Ming~李明,Xiao Hong~小红",
      "Nice to meet you, too. ||| 我也很高兴认识你。 ||| 对方说 Nice to meet you.，你就回这句，too 放句尾表「也」。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you,|obj=你 · too.|adv=也",
      "This is my friend, Tom. ||| 这是我的朋友，汤姆。 ||| This is 用来把身边的人介绍给别人。 ||| This|subj=这位 · is|verb=是 · my friend,|pred=我的朋友， · Tom.|pred=汤姆",
      "Good morning, everyone. ||| 大家早上好。 ||| 问候语后面可以加称呼：Good morning, + 人。 ||| Good morning,|excl=早上好， · everyone.|subj=大家",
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
      "What is this? ||| 这是什么？ ||| 问近处的东西用 What is this?，口语常说 What\u0027s this? ||| What|pred=什么 · is|verb=是 · this?|subj=这",
      "This is a {1}. ||| 这是一{1}。 ||| This is + a + 单数名词，介绍近处的一样东西。 ||| This|subj=这 · is|verb=是 · a {1}.|pred=一{1} ||| @book~本书,pen~支笔,bag~个书包,cup~个杯子",
      "That is a {1}. ||| 那是一{1}。 ||| 远处的东西用 that，句式不变，只把 this 换成 that。 ||| That|subj=那 · is|verb=是 · a {1}.|pred=一{1} ||| @desk~张桌子,chair~把椅子,ruler~把尺子,map~张地图",
      "Is this your {1}? ||| 这是你的{1}吗？ ||| 把 is 提到 this 前面，就变成问「是不是」。 ||| Is|verb=是 · this|subj=这 · your {1}?|pred=你的{1} ||| @bag~书包,pen~钢笔,book~书",
      "No, it is not my {1}. ||| 不，它不是我的{1}。 ||| 否定回答：No, it is not ...，is not 常缩成 isn\u0027t。 ||| No,|excl=不， · it|subj=它 · is|verb=是 · not|adv=不 · my {1}.|pred=我的{1} ||| @bag~书包,pen~钢笔",
      "It is a red pen. ||| 这是一支红色的钢笔。 ||| 颜色形容词放在名词前面：a red pen。 ||| It|subj=它 · is|verb=是 · a red pen.|pred=一支红色的钢笔",
      "That is her ruler. ||| 那是她的尺子。 ||| 远处的东西用 that 开头，她的用 her。 ||| That|subj=那 · is|verb=是 · her ruler.|pred=她的尺子"
    ]
  },
  {
    id: 'sy1l3',
    title: '第 3 课 · 我的家人',
    subtitle: '介绍家人：This is / He is / I have',
    pattern: 'This is my + 家人 ／ He / She is a + 职业 ／ I have ...',
    guide: [
      { h: 'he 他，she 她', b: '男性家人用 he，女性家人用 she；说「他是老师」就是 He is a teacher.' },
      { h: 'have 表拥有', b: 'I have + 东西 = 我有……；主语是 he / she 时要把 have 变成 has。' }
    ],
    sents: [
      "This is my {1}. ||| 这是我的{1}。 ||| 介绍家人继续用 This is ... ||| This|subj=这位 · is|verb=是 · my {1}.|pred=我的{1} ||| @mother~妈妈,father~爸爸,sister~姐姐,brother~弟弟",
      "She is a {1}. ||| 她是一名{1}。 ||| 说职业：He / She is a + 职业。 ||| She|subj=她 · is|verb=是 · a {1}.|pred=一名{1} ||| @teacher~老师,nurse~护士,doctor~医生",
      "My father is a {1}. ||| 我的爸爸是一名{1}。 ||| 主语 My father 是第三人称单数，用 is。 ||| My father|subj=我的爸爸 · is|verb=是 · a {1}.|pred=一名{1} ||| @doctor~医生,driver~司机,worker~工人",
      "I have a {1}. ||| 我有一个{1}。 ||| I have + 名词 = 我有…… ||| I|subj=我 · have|verb=有 · a {1}.|obj=一个{1} ||| @little brother~弟弟,little sister~妹妹,big family~大家庭",
      "His name is Ben. ||| 他叫本。 ||| 「他的」用 his，「她的」用 her。 ||| His name|subj=他的名字 · is|verb=是 · Ben.|pred=本",
      "We are a happy family. ||| 我们是快乐的一家人。 ||| 主语是复数用 are；happy 放在名词前修饰 family。 ||| We|subj=我们 · are|verb=是 · a happy family.|pred=快乐的一家人",
      "Do you have any brothers? ||| 你有兄弟吗？ ||| 有 have 的句子提问要用 do：Do you have ...? ||| Do|verb=（助动词） · you|subj=你 · have|verb=有 · any brothers?|obj=兄弟吗",
      "I have two brothers and one sister. ||| 我有两个哥哥和一个姐姐。 ||| and 连接并列的两样东西，数量词放在名词前。 ||| I|subj=我 · have|verb=有 · two brothers|obj=两个哥哥 · and|conn=和 · one sister.|obj=一个姐姐"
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
      "What colour is your {1}? ||| 你的{1}是什么颜色的？ ||| 问颜色：What colour is + 单数东西? ||| What colour|pred=什么颜色 · is|verb=是 · your {1}?|subj=你的{1} ||| @car~小汽车,bag~书包,coat~外套",
      "It is {1}. ||| 它是{1}的。 ||| 一种颜色直接说；两种颜色用 and 连起来。 ||| It|subj=它 · is|verb=是 · {1}.|pred={1} ||| @blue~蓝色,red~红色,green~绿色,white~白色",
      "The coat is {1}. ||| 这件外套是{1}的。 ||| 单数东西加颜色：The + 东西 + is + 颜色。 ||| The coat|subj=这件外套 · is|verb=是 · {1}.|pred={1} ||| @blue~蓝色,black~黑色,brown~棕色",
      "I like {1} apples. ||| 我喜欢{1}苹果。 ||| like + 复数名词表示喜欢这一类东西。 ||| I|subj=我 · like|verb=喜欢 · {1} apples.|obj={1}苹果 ||| @green~青,red~红,sweet~甜",
      "These {1} are new. ||| 这些{1}是新的。 ||| these 指近处的「这些」，后面名词加 s，动词用 are。 ||| These|subj=这些 · {1}|subj={1} · are|verb=是 · new.|pred=新的 ||| @books~书,shoes~鞋,pens~钢笔",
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
      "I am {1} years old. ||| 我{1}岁。 ||| 年龄：I am + 数字 + years old. ||| I|subj=我 · am|verb=是 · {1} years old.|pred={1}岁 ||| @ten~十,eight~八,twelve~十二",
      "How many {1} do you have? ||| 你有多少{1}？ ||| 问数量：How many + 复数名词 + do you have? ||| How many|attr=多少 · {1}|obj={1} · do|verb=（助动词） · you|subj=你 · have?|verb=有 ||| @pencils~支铅笔,books~本书,apples~个苹果",
      "I have {1} books. ||| 我有{1}本书。 ||| 数量词放名词前，数字说清楚再报东西。 ||| I|subj=我 · have|verb=有 · {1} books.|obj={1}本书 ||| @three~三,ten~十,twenty~二十",
      "We have six classes today. ||| 今天我们六节课。 ||| 数字放在复数名词前：six classes。 ||| We|subj=我们 · have|verb=有 · six classes|obj=六节课 · today.|adv=今天",
      "There are twenty boys in my class. ||| 我们班有二十个男生。 ||| There are + 复数名词 + 地点。 ||| There|excl=（句型开头） · are|verb=有 · twenty boys|subj=二十个男生 · in my class.|adv=在我们班",
      "I have three pencils and two pens. ||| 我有三支铅笔和两支钢笔。 ||| and 连接两样并列的东西。 ||| I|subj=我 · have|verb=有 · three pencils|obj=三支铅笔 · and|conn=和 · two pens.|obj=两支钢笔",
      "Look! Ten birds are in the tree. ||| 看！树上有十只鸟。 ||| 倒装感更强的说法：Ten birds are in the tree. = There are ten birds in the tree. ||| Look!|excl=看！ · Ten birds|subj=十只鸟 · are|verb=在 · in the tree.|adv=在树上",
      "What is your phone number? ||| 你的电话号码是多少？ ||| 问号码：What is your + 名词 + number? ||| What|pred=什么 · is|verb=是 · your phone number?|subj=你的电话号码",
      "It is zero one three eight. ||| 是 0 1 3 8。 ||| 电话号码一个数字一个数字念，0 常念 zero 或 oh。 ||| It|subj=它 · is|verb=是 · zero one three eight.|pred=0 1 3 8"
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
      "I get up at {1}. ||| 我{1}起床。 ||| 几点用 at：at six。 ||| I|subj=我 · get up|verb=起床 · at {1}.|adv=在{1} ||| @six~六点,seven~七点,half past six~六点半",
      "I go to school at {1}. ||| 我{1}去上学。 ||| 去某地用 go to + 地点，时间用 at。 ||| I|subj=我 · go|verb=去 · to school|adv=上学 · at {1}.|adv=在{1} ||| @seven~七点,eight~八点",
      "I wash my face and brush my teeth. ||| 我洗脸刷牙。 ||| 两个动作并列，第二个动词前也要有主语 I 的搭配：I wash ... and brush ... ||| I|subj=我 · wash|verb=洗 · my face|obj=我的脸 · and|conn=并且 · brush|verb=刷 · my teeth.|obj=我的牙",
      "We have breakfast at seven. ||| 我们七点吃早饭。 ||| 三餐前不加 a：have breakfast。 ||| We|subj=我们 · have breakfast|verb=吃早饭 · at seven.|adv=在七点",
      "Then I go to school by bus. ||| 然后我坐公交车去学校。 ||| 交通方式用 by + 交通工具：by bus / by bike。 ||| Then|adv=然后 · I|subj=我 · go|verb=去 · to school|adv=到学校 · by bus.|adv=坐公交车",
      "Classes start at eight o\u0027clock. ||| 八点开始上课。 ||| 整点可以说 at eight o\u0027clock；主语 Classes 是复数，动词用 start。 ||| Classes|subj=课程 · start|verb=开始 · at eight o\u0027clock.|adv=在八点",
      "My mother cooks dinner every evening. ||| 我妈妈每天做晚饭。 ||| 主语是第三人称单数，动词加 -s：cooks。 ||| My mother|subj=我妈妈 · cooks|verb=做 · dinner|obj=晚饭 · every evening.|adv=每天晚上",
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
      "Open your {1}, please. ||| 请打开你们的{1}。 ||| 动词 open 开头，please 放句尾表客气。 ||| Open|verb=打开 · your {1},|obj=你们的{1} · please.|excl=请 ||| @books~书,exercise books~练习本,notebooks~笔记本",
      "Listen to me carefully. ||| 仔细听我讲。 ||| listen to + 人/物；carefully 副词修饰 listen。 ||| Listen|verb=听 · to me|obj=我 · carefully.|adv=仔细地",
      "Look at the blackboard. ||| 看黑板。 ||| look at + 东西 = 看…… ||| Look|verb=看 · at the blackboard.|obj=黑板",
      "Can you {1}? ||| 你能{1}吗？ ||| Can you + 动词原形? 是最常用的请求句式。 ||| Can|verb=能 · you|subj=你 · {1}?|verb={1} ||| @help me~帮我一下,answer this question~回答这个问题,spell your name~拼一下你的名字",
      "Yes, I can. ||| 是的，我能。 ||| 用 can 提问，就用 can 回答。 ||| Yes,|excl=是的， · I|subj=我 · can.|verb=能",
      "Sorry, I can\u0027t. ||| 对不起，我不能。 ||| can\u0027t 是 cannot 的缩写，回答不能就说 Sorry, I can\u0027t. ||| Sorry,|excl=对不起， · I|subj=我 · can\u0027t.|verb=不能",
      "Please read after me. ||| 请跟我读。 ||| read after me = 跟着我读。 ||| Please|excl=请 · read|verb=读 · after me.|adv=跟着我",
      "May I ask a question? ||| 我可以问个问题吗？ ||| May I + 动词原形? 是最客气的请求方式。 ||| May|verb=可以 · I|subj=我 · ask|verb=问 · a question?|obj=一个问题"
    ]
  },
  {
    id: 'sy1l8',
    title: '第 8 课 · 小对话：第一次见面',
    subtitle: '把前面 7 课放进一段真实对话',
    pattern: 'Are you ...? ／ Where are you from? ／ How old are you?',
    guide: [
      { h: '对话一人一句', b: '第 1、3、5 句是 A 问，第 2、4、6 句是 B 答；听写时报的是整句，不要漏掉前面的 Yes / No。' },
      { h: '问句的三种开头', b: 'Are you ...? 问身份；Where ... 问地点；How old ... 问年龄，三个问句正好各用一次。' }
    ],
    sents: [
      "Good morning! Are you new here? ||| 早上好！你是新来的吗？ ||| Are you + 形容词 / 名词? 问对方是不是…… ||| Good morning!|excl=早上好！ · Are|verb=是 · you|subj=你 · new|pred=新来的 · here?|adv=在这里",
      "Yes, I am. My name is {1}. ||| 是的。我叫{1}。 ||| 回答 Are you ...? 用 Yes, I am.，再补全自己的名字。 ||| Yes,|excl=是的， · I|subj=我 · am.|verb=是 · My name|subj=我的名字 · is|verb=是 · {1}.|pred={1} ||| @Lily~莉莉,Li Ming~李明",
      "Where are you from? ||| 你来自哪里？ ||| Where are you from? 就是「你来自哪里」。 ||| Where|pred=哪里 · are|verb=是 · you|subj=你 · from?|adv=来自",
      "I am from {1}. ||| 我来自{1}。 ||| be from + 地方 = 来自某地。 ||| I|subj=我 · am|verb=是 · from {1}.|adv=来自{1} ||| @Chengdu~成都,Beijing~北京,Shanghai~上海",
      "How old are you? ||| 你多大了？ ||| How old are you? 问年龄。 ||| How old|pred=多大 · are|verb=是 · you?|subj=你",
      "I am eleven. ||| 我十一岁。 ||| 口语里可以省掉 years old。 ||| I|subj=我 · am|verb=是 · eleven.|pred=十一岁",
      "What is your name? ||| 你叫什么名字？ ||| 问名字最直接的说法。 ||| What|pred=什么 · is|verb=是 · your name?|subj=你的名字",
      "Let\u0027s be friends. ||| 我们做朋友吧。 ||| Let\u0027s + 动词原形 = 我们一起……吧。 ||| Let\u0027s|subj=让我们 · be|verb=做 · friends.|pred=朋友"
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
