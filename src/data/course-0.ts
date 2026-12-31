import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第 0 阶 · 开口（A0-）
 * 真正的零起点：从「你好」开始，一句一句把嘴张开。
 * 每课只碰一个句型，配 3~4 个同型变体连着说，先会开口，再谈语法。
 * 这一阶不出从句、不出时态，全部是能立刻说出口的完整短句。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy0l1',
    title: '第 1 课 · 你好，再见',
    subtitle: '打招呼与告别：Hello / Good morning / See you',
    pattern: 'Hello! ／ Good + 时段 ／ See you + 时间',
    guide: [
      { h: '按时间换招呼', b: 'Good morning 早上、Good afternoon 下午、Good evening 晚上。用错时段不礼貌，但对方一般会笑着纠正你。' },
      { h: '告别两句就够', b: '走的时候说 See you tomorrow. 或 Goodbye.；晚上分开说 Good night.，这句也用于睡前。' }
    ],
    sents: [
      'Hello! ||| 你好！ ||| 最常用的招呼，见了谁都能说。 ||| Hello!|excl=你好！',
      'Good {1}! ||| {1}好！ ||| 按时段换词：morning 早上，afternoon 下午，evening 晚上。 ||| Good|attr=好的 · {1}!|excl={1} ||| @morning~早上,afternoon~下午,evening~晚上',
      'How are you? ||| 你好吗？ ||| 招呼之后的第二句，问对方近况。 ||| How|adv=怎么样 · are|verb=是 · you?|subj=你',
      'I am fine, thank you. ||| 我很好，谢谢你。 ||| 最标准的回答，口语也常说 I am fine。 ||| I|subj=我 · am|verb=是 · fine,|pred=好的， · thank|verb=谢谢 · you.|obj=你',
      'And you? ||| 你呢？ ||| 反问对方，把话递回去，别让对话断在这里。 ||| And|conn=那么 · you?|subj=你呢',
      'See you {1}. ||| {1}见。 ||| see you 后面接时间，就是约定下次见面。 ||| See|verb=见 · you|obj=你 · {1}.|adv={1} ||| @tomorrow~明天,tonight~今晚,next week~下周',
      'Goodbye! ||| 再见！ ||| 正式告别，比 bye 稳。 ||| Goodbye!|excl=再见！',
      'Good night! ||| 晚安！ ||| 晚上分开或睡前说这一句。 ||| Good|attr=好的 · night!|excl=夜晚！'
    ]
  },
  {
    id: 'sy0l2',
    title: '第 2 课 · 我叫……',
    subtitle: '报名字：My name is / I am / 问名字',
    pattern: 'My name is + 名字 ／ I am + 名字 ／ What is your name?',
    guide: [
      { h: '两个报名字的句式', b: 'My name is Li Ming. 和 I am Li Ming. 都对；后者更随意，常见于同龄人之间。' },
      { h: '名字前不加 a / the', b: '人名是专有名词：My name is Li Ming. 不写成 a Li Ming。' }
    ],
    sents: [
      'What is your name? ||| 你叫什么名字？ ||| 问名字最直接的一句。 ||| What|pred=什么 · is|verb=是 · your name?|subj=你的名字',
      'My name is {1}. ||| 我叫{1}。 ||| 报名字最稳的句式。 ||| My name|subj=我的名字 · is|verb=是 · {1}.|pred={1} ||| @Li Ming~李明,Wang Fang~王芳,Tom~汤姆',
      'I am {1}. ||| 我是{1}。 ||| I am + 名字，口语常缩成 I am 的短式。 ||| I|subj=我 · am|verb=是 · {1}.|pred={1} ||| @Amy~艾米,Ben~本,Lily~莉莉',
      'How do you spell it? ||| 怎么拼？ ||| 没听清名字时问拼写，一个字母一个字母报。 ||| How|adv=怎么 · do|verb=（助动词） · you|subj=你 · spell|verb=拼写 · it?|obj=它',
      'Nice to meet you. ||| 很高兴认识你。 ||| 报完名字接这一句，一次说完最自然。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you.|obj=你',
      'Nice to meet you, too. ||| 我也很高兴认识你。 ||| 对方说这句，你就回这句，too 放句末表「也」。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you,|obj=你 · too.|adv=也',
      'This is my friend, {1}. ||| 这是我的朋友{1}。 ||| This is 用来把身边的人介绍给第三者。 ||| This|subj=这位 · is|verb=是 · my friend,|pred=我的朋友， · {1}.|pred={1} ||| @Tom~汤姆,Anna~安娜,Mike~迈克',
      'I am from {1}. ||| 我来自{1}。 ||| 说自己从哪来，from 后面接地名。 ||| I|subj=我 · am|verb=来自 · from {1}.|adv=从{1} ||| @Chengdu~成都,Beijing~北京,Shanghai~上海'
    ]
  },
  {
    id: 'sy0l3',
    title: '第 3 课 · 这是什么',
    subtitle: '近处远处：This is / That is / Is this ...?',
    pattern: 'This is a + 名词 ／ That is a + 名词 ／ Is this your ...?',
    guide: [
      { h: '近 this，远 that', b: '伸手能碰到用 this，要指过去用 that；回答时用 it 代替它俩，别重复。' },
      { h: '疑问句把 is 提前', b: 'This is your bag. → Is this your bag? 只把 is 挪到最前面，其余不动。' }
    ],
    sents: [
      'What is this? ||| 这是什么？ ||| 问近处的东西。 ||| What|pred=什么 · is|verb=是 · this?|subj=这',
      'This is a {1}. ||| 这是一{1}。 ||| 近处的东西用 this。 ||| This|subj=这 · is|verb=是 · a {1}.|pred=一{1} ||| @book~本书,pen~支笔,bag~个书包,cup~个杯子',
      'That is a {1}. ||| 那是一{1}。 ||| 远处的用 that，句式不动。 ||| That|subj=那 · is|verb=是 · a {1}.|pred=一{1} ||| @desk~张桌子,chair~把椅子,map~张地图,door~扇门',
      'It is my {1}. ||| 这是我的{1}。 ||| 回答时用 it 代替 this / that。 ||| It|subj=它 · is|verb=是 · my {1}.|pred=我的{1} ||| @book~书,bag~书包,phone~手机',
      'Is this your {1}? ||| 这是你的{1}吗？ ||| 把 is 提到前面就成疑问句。 ||| Is|verb=是 · this|subj=这 · your {1}?|pred=你的{1} ||| @pen~笔,book~书,key~钥匙',
      'Yes, it is. ||| 是的。 ||| 肯定回答，不用再重复名词。 ||| Yes,|excl=是的， · it|subj=它 · is.|verb=是',
      'No, it is not. ||| 不，不是。 ||| 否定回答，口语里常说 is not 的短式。 ||| No,|excl=不， · it|subj=它 · is|verb=是 · not.|adv=不'
    ]
  },
  {
    id: 'sy0l4',
    title: '第 4 课 · 数字与电话号码',
    subtitle: '0–10 与念号码：My phone number is / How many',
    pattern: 'My phone number is + 数字 ／ How many + 复数 ／ I have + 数量',
    guide: [
      { h: '号码一位一位念', b: '电话号码不按「千、百」念，一个数字一个数字念：one three eight four。0 念 zero 或 oh。' },
      { h: 'How many 后面跟复数', b: '问数量用 How many + 复数名词：How many books do you have?' }
    ],
    sents: [
      'My phone number is {1}. ||| 我的电话号码是{1}。 ||| 号码一位一位念，0 念 zero 或 oh。 ||| My phone number|subj=我的电话号码 · is|verb=是 · {1}.|pred={1} ||| @one three eight four~一三八四,zero five two six~零五二六,seven nine two one~七九二一',
      'What is your phone number? ||| 你的电话号码是多少？ ||| 问号码，答的时候同样一位一位念。 ||| What|pred=多少 · is|verb=是 · your phone number?|subj=你的电话号码',
      'How many {1} do you have? ||| 你有几{1}？ ||| how many 后面一定跟复数。 ||| How many|adv=多少 · {1}|obj={1} · do|verb=（助动词） · you|subj=你 · have?|verb=有 ||| @books~本书,pens~支笔,cats~只猫',
      'I have {1}. ||| 我有{1}。 ||| 回答数量，名词用复数。 ||| I|subj=我 · have|verb=有 · {1}.|obj={1} ||| @three books~三本书,five pens~五支笔,two cats~两只猫',
      'One, two, three, four, five. ||| 一、二、三、四、五。 ||| 先把 1 到 5 念顺，这是所有数字的地基。 ||| One,|obj=一 · two,|obj=二 · three,|obj=三 · four,|obj=四 · five.|obj=五',
      'Six, seven, eight, nine, ten. ||| 六、七、八、九、十。 ||| 再把 6 到 10 念顺。 ||| Six,|obj=六 · seven,|obj=七 · eight,|obj=八 · nine,|obj=九 · ten.|obj=十',
      'My room number is {1}. ||| 我的房间号是{1}。 ||| 房间号、门牌号也一样一位一位念。 ||| My room number|subj=我的房间号 · is|verb=是 · {1}.|pred={1} ||| @two zero one~二零一,four one five~四一五'
    ]
  },
  {
    id: 'sy0l5',
    title: '第 5 课 · 我几岁',
    subtitle: '年龄：How old are you / I am ... years old',
    pattern: 'How old are you? ／ I am + 数字 + years old',
    guide: [
      { h: '年龄用 be 动词', b: '英语说年龄不说「我有十岁」，而是 I am ten years old.，动词用 am / is / are。' },
      { h: '问别人换成 is', b: 'How old is your sister? 第三人称单数用 is。' }
    ],
    sents: [
      'How old are you? ||| 你几岁了？ ||| 问年龄最标准的一句。 ||| How old|pred=多大 · are|verb=是 · you?|subj=你',
      'I am {1} years old. ||| 我{1}岁。 ||| 年龄用 be + 数字 + years old。 ||| I|subj=我 · am|verb=是 · {1} years old.|pred={1}岁 ||| @eight~八,nine~九,ten~十',
      'My brother is {1} years old. ||| 我弟弟{1}岁。 ||| 第三人称单数用 is。 ||| My brother|subj=我弟弟 · is|verb=是 · {1} years old.|pred={1}岁 ||| @six~六,seven~七,twelve~十二',
      'How old is your {1}? ||| 你的{1}多大了？ ||| 问别人年龄，动词换成 is。 ||| How old|pred=多大 · is|verb=是 · your {1}?|subj=你的{1} ||| @sister~姐姐,brother~哥哥,father~爸爸',
      'She is {1}. ||| 她{1}。 ||| 简单答一句年龄或身份。 ||| She|subj=她 · is|verb=是 · {1}.|pred={1} ||| @ten~十岁,twelve~十二岁,a teacher~一名老师',
      'We are the same age. ||| 我们同岁。 ||| same 前面一定加 the。 ||| We|subj=我们 · are|verb=是 · the same age.|pred=同岁',
      'He is {1} years older than me. ||| 他比我大{1}岁。 ||| 比较年龄用 older than。 ||| He|subj=他 · is|verb=是 · {1} years|adv={1}岁 · older|comp=更大 · than me.|adv=比我 ||| @two~两,three~三'
    ]
  },
  {
    id: 'sy0l6',
    title: '第 6 课 · 什么颜色',
    subtitle: '颜色：What color is it / It is red',
    pattern: 'What color is it? ／ It is + 颜色 ／ Is your ... red?',
    guide: [
      { h: '颜色放名词前', b: 'a red pen、a blue bag：颜色形容词站在名词前面，不在后面。' },
      { h: '问颜色两句话', b: 'What color is it? 问东西；What is your favorite color? 问喜好。' }
    ],
    sents: [
      'What color is it? ||| 它是什么颜色？ ||| 问东西的颜色。 ||| What color|pred=什么颜色 · is|verb=是 · it?|subj=它',
      'It is {1}. ||| 它是{1}。 ||| 回答颜色，一个词就够。 ||| It|subj=它 · is|verb=是 · {1}.|pred={1} ||| @red~红色,blue~蓝色,green~绿色,yellow~黄色',
      'I like the {1} one. ||| 我喜欢{1}的那个。 ||| 挑东西说颜色 + one，避免重复名词。 ||| I|subj=我 · like|verb=喜欢 · the {1} one.|obj={1}的那个 ||| @red~红色,blue~蓝色,black~黑色',
      'Is your bag {1}? ||| 你的书包是{1}吗？ ||| 问对方东西的颜色。 ||| Is|verb=是 · your bag|subj=你的书包 · {1}?|pred={1}吗 ||| @red~红色,black~黑色,white~白色',
      'Yes, it is red. ||| 是的，是红色的。 ||| 简短肯定，把颜色再说一遍。 ||| Yes,|excl=是的， · it|subj=它 · is|verb=是 · red.|pred=红色的',
      'No, it is blue. ||| 不，是蓝色的。 ||| 否定之后直接给对的颜色。 ||| No,|excl=不， · it|subj=它 · is|verb=是 · blue.|pred=蓝色的',
      'What is your favorite color? ||| 你最喜欢什么颜色？ ||| favorite 前面加 your，表示「你的」。 ||| What|pred=什么 · is|verb=是 · your favorite color?|subj=你最喜欢的颜色'
    ]
  },
  {
    id: 'sy0l7',
    title: '第 7 课 · 我的家人',
    subtitle: '介绍家人：This is my / He is a / I have ... people',
    pattern: 'This is my + 家人 ／ He / She is a + 职业 ／ I have + 数字 + people',
    guide: [
      { h: 'he 他，she 她', b: '男性家人用 he，女性家人用 she，动词都用 is。' },
      { h: '几口人怎么说', b: 'I have four people in my family. 也可说 There are four people in my family.' }
    ],
    sents: [
      'This is my {1}. ||| 这是我的{1}。 ||| 介绍家人继续用 This is。 ||| This|subj=这位 · is|verb=是 · my {1}.|pred=我的{1} ||| @mother~妈妈,father~爸爸,sister~姐姐,brother~弟弟',
      'He is a {1}. ||| 他是一名{1}。 ||| 男性家人的职业，用 he + is。 ||| He|subj=他 · is|verb=是 · a {1}.|pred=一名{1} ||| @teacher~老师,driver~司机,doctor~医生',
      'She is a {1}. ||| 她是一名{1}。 ||| 女性家人用 she。 ||| She|subj=她 · is|verb=是 · a {1}.|pred=一名{1} ||| @nurse~护士,teacher~老师,worker~工人',
      'I have {1} people in my family. ||| 我家有{1}口人。 ||| people 是 person 的复数，前面直接放数字。 ||| I|subj=我 · have|verb=有 · {1} people|obj={1}口人 · in my family.|adv=在我家 ||| @four~四,three~三,five~五',
      'We are a happy family. ||| 我们是幸福的一家。 ||| family 指一家人时可以当整体。 ||| We|subj=我们 · are|verb=是 · a happy family.|pred=幸福的一家',
      'I love my {1}. ||| 我爱我的{1}。 ||| 表达感情，love 比 like 重。 ||| I|subj=我 · love|verb=爱 · my {1}.|obj=我的{1} ||| @mother~妈妈,father~爸爸,family~家人'
    ]
  },
  {
    id: 'sy0l8',
    title: '第 8 课 · 在哪儿',
    subtitle: '位置：Where is / on / in / under',
    pattern: 'Where is my + 东西? ／ It is on / in / under the + 地点',
    guide: [
      { h: '三个方位词', b: 'on 在表面上、in 在里面、under 在下面。先记这三个，日常足够。' },
      { h: '问人用 are', b: 'Where are you? 问人在哪，第二人称用 are。' }
    ],
    sents: [
      'Where is my {1}? ||| 我的{1}在哪儿？ ||| where 问地点。 ||| Where|adv=哪儿 · is|verb=是 · my {1}?|subj=我的{1} ||| @pen~笔,bag~书包,phone~手机',
      'It is on the {1}. ||| 它在{1}上。 ||| on 表示在表面上。 ||| It|subj=它 · is|verb=是 · on the {1}.|adv=在{1}上 ||| @desk~桌子,table~餐桌,bed~床',
      'It is in the {1}. ||| 它在{1}里。 ||| in 表示在里面。 ||| It|subj=它 · is|verb=是 · in the {1}.|adv=在{1}里 ||| @bag~书包,box~盒子,room~房间',
      'It is under the {1}. ||| 它在{1}下面。 ||| under 表示在下面。 ||| It|subj=它 · is|verb=是 · under the {1}.|adv=在{1}下面 ||| @chair~椅子,desk~桌子,bed~床',
      'Where are you? ||| 你在哪儿？ ||| 问人在哪，动词用 are。 ||| Where|adv=哪儿 · are|verb=是 · you?|subj=你',
      'I am at {1}. ||| 我在{1}。 ||| at 接具体地点。 ||| I|subj=我 · am|verb=是 · at {1}.|adv=在{1} ||| @home~家,school~学校,the bus stop~公交站',
      'Is it in your bag? ||| 它在你包里吗？ ||| 一般疑问句，答案只有 Yes / No。 ||| Is|verb=是 · it|subj=它 · in your bag?|adv=在你包里'
    ]
  },
  {
    id: 'sy0l9',
    title: '第 9 课 · 天气怎么样',
    subtitle: '天气：How is the weather / It is sunny',
    pattern: 'How is the weather today? ／ It is + 天气词 ／ Take your + 东西',
    guide: [
      { h: '天气句开头用 It', b: '说天气不用 he / she，固定用 It is：It is cold today.' },
      { h: '正在下雨用进行时', b: 'It is raining now. 强调此刻正在下；It is rainy today. 说的是整天的天气。' }
    ],
    sents: [
      'How is the weather today? ||| 今天天气怎么样？ ||| 问天气最标准的一句。 ||| How|adv=怎么样 · is|verb=是 · the weather|subj=天气 · today?|adv=今天',
      'It is {1} today. ||| 今天{1}。 ||| 天气先说 It is + 形容词。 ||| It|subj=天 · is|verb=是 · {1}|pred={1} · today.|adv=今天 ||| @sunny~晴,rainy~下雨,cold~冷,hot~热',
      'It is a {1} day. ||| 这是个{1}天。 ||| 形容词放 day 前面。 ||| It|subj=这 · is|verb=是 · a {1} day.|pred=一个{1}天 ||| @sunny~晴,beautiful~好,windy~有风',
      'I like {1} days. ||| 我喜欢{1}天。 ||| 复数 days 表示一类天气。 ||| I|subj=我 · like|verb=喜欢 · {1} days.|obj={1}天 ||| @sunny~晴,rainy~雨,snowy~雪',
      'Is it cold outside? ||| 外面冷吗？ ||| outside 表户外。 ||| Is|verb=是 · it|subj=天 · cold|pred=冷 · outside?|adv=外面',
      'Take your {1}. ||| 带上你的{1}。 ||| 祈使句直接给建议。 ||| Take|verb=带上 · your {1}.|obj=你的{1} ||| @coat~外套,umbrella~伞,hat~帽子',
      'It is raining now. ||| 现在正在下雨。 ||| 进行时表示此刻正在发生。 ||| It|subj=天 · is|verb=正在 · raining|verb=下雨 · now.|adv=现在'
    ]
  },
  {
    id: 'sy0l10',
    title: '第 10 课 · 你要吗',
    subtitle: '要不要：Do you want / Would you like / Yes please',
    pattern: 'Do you want some + 东西? ／ Would you like ...? ／ Yes, please.',
    guide: [
      { h: '接受和拒绝都要客气', b: '接受说 Yes, please.；拒绝说 No, thanks.，只说不礼貌。' },
      { h: 'Would you like 更客气', b: '对长辈、店员用 Would you like ...?，比 Do you want ...? 稳。' }
    ],
    sents: [
      'Do you want some {1}? ||| 你要{1}吗？ ||| 问对方要不要东西。 ||| Do|verb=（助动词） · you|subj=你 · want|verb=要 · some {1}?|obj={1} ||| @water~水,tea~茶,coffee~咖啡',
      'Yes, please. ||| 好的，谢谢。 ||| 接受时加 please。 ||| Yes,|excl=好的， · please.|adv=请',
      'No, thanks. ||| 不用了，谢谢。 ||| 拒绝也要道谢。 ||| No,|excl=不用， · thanks.|verb=谢谢',
      'Would you like {1}? ||| 你想来点{1}吗？ ||| would you like 比 do you want 客气。 ||| Would|verb=（助动词） · you|subj=你 · like|verb=想 · {1}?|obj={1} ||| @some tea~点茶,a cup of coffee~杯咖啡,a glass of water~杯水',
      'I would like {1}. ||| 我想要{1}。 ||| I would like 是最稳的点单句。 ||| I|subj=我 · would|verb=（助动词） · like|verb=想要 · {1}.|obj={1} ||| @a cup of tea~一杯茶,a glass of water~一杯水',
      'Here you are. ||| 给你。 ||| 递东西给对方时说。 ||| Here|adv=这里 · you|subj=你 · are.|verb=是',
      'Thank you very much. ||| 非常感谢。 ||| very much 加强语气。 ||| Thank|verb=谢谢 · you|obj=你 · very much.|adv=非常'
    ]
  },
  {
    id: 'sy0l11',
    title: '第 11 课 · 我会／我不会',
    subtitle: '能力：I can / I can not / Can you ...?',
    pattern: 'I can + 动词原形 ／ I can not + 动词原形 ／ Can you ...?',
    guide: [
      { h: 'can 后面跟原形', b: 'I can swim. 不说 I can to swim. 也不说 I can swimming。' },
      { h: '否定和疑问', b: '否定把 not 放在 can 后面：I can not drive.；疑问把 can 提到最前：Can you swim?' }
    ],
    sents: [
      'I can {1}. ||| 我会{1}。 ||| can 后面直接跟动词原形。 ||| I|subj=我 · can|verb=（助动词） · {1}.|verb={1} ||| @swim~游泳,sing~唱歌,cook~做饭',
      'I can not {1}. ||| 我不会{1}。 ||| 否定把 not 放在 can 后面。 ||| I|subj=我 · can|verb=（助动词） · not|adv=不 · {1}.|verb={1} ||| @swim~游泳,drive~开车,play the piano~弹钢琴',
      'Can you {1}? ||| 你会{1}吗？ ||| 问别人会不会。 ||| Can|verb=（助动词） · you|subj=你 · {1}?|verb={1} ||| @swim~游泳,speak English~说英语,ride a bike~骑车',
      'Yes, I can. ||| 是的，我会。 ||| 简短肯定，不必重复动词。 ||| Yes,|excl=是的， · I|subj=我 · can.|verb=会',
      'No, I can not. ||| 不，我不会。 ||| 简短否定。 ||| No,|excl=不， · I|subj=我 · can|verb=会 · not.|adv=不',
      'I can {1} a little. ||| 我会一点{1}。 ||| a little 表示会一点点。 ||| I|subj=我 · can|verb=（助动词） · {1}|verb={1} · a little.|adv=一点 ||| @sing~唱歌,cook~做饭,swim~游泳',
      'Can you teach me? ||| 你能教我吗？ ||| teach + 人 = 教谁。 ||| Can|verb=（助动词） · you|subj=你 · teach|verb=教 · me?|obj=我'
    ]
  },
  {
    id: 'sy0l12',
    title: '第 12 课 · 第一次见面',
    subtitle: '合练：招呼 + 名字 + 来处 + 告别',
    pattern: 'Hello! My name is ... ／ Where are you from? ／ See you ...',
    guide: [
      { h: '一段完整的小对话', b: '招呼 → 报名 → 问来处 → 说身份 → 告别。五步走完就是一次完整见面。' },
      { h: '顺序别乱', b: '先说 Hello 再说名字，比直接报名字自然得多。' }
    ],
    sents: [
      'Hello! My name is {1}. ||| 你好！我叫{1}。 ||| 开场先招呼再报名。 ||| Hello!|excl=你好！ · My name|subj=我的名字 · is|verb=是 · {1}.|pred={1} ||| @Li Ming~李明,Xiao Hong~小红',
      'Where are you from? ||| 你从哪儿来？ ||| 问来处，from 放句尾。 ||| Where|adv=哪儿 · are|verb=是 · you|subj=你 · from?|adv=从',
      'I am from {1}. ||| 我来自{1}。 ||| 回答来处。 ||| I|subj=我 · am|verb=来自 · from {1}.|adv=从{1} ||| @Chengdu~成都,Beijing~北京',
      'Are you a {1}? ||| 你是{1}吗？ ||| 问身份或职业。 ||| Are|verb=是 · you|subj=你 · a {1}?|pred=一名{1} ||| @student~学生,teacher~老师,doctor~医生',
      'Yes, I am. ||| 是的。 ||| 回答 be 动词疑问句。 ||| Yes,|excl=是的， · I|subj=我 · am.|verb=是',
      'Nice to meet you. ||| 很高兴认识你。 ||| 告别前再说一次也很自然。 ||| Nice|pred=高兴的 · to meet|attr=认识 · you.|obj=你',
      'See you tomorrow! ||| 明天见！ ||| 收尾，约定下次。 ||| See|verb=见 · you|obj=你 · tomorrow!|adv=明天'
    ]
  }
];

export const COURSE_0: BuiltinBook = buildBook(
  {
    id: 'sy-b0',
    title: '第 0 阶 · 开口（零起点）',
    short: '开口',
    level: 'A0-',
    subtitle: '从「你好」开始：招呼、名字、数字、颜色、家人、天气，一句一句把嘴张开',
    desc: '真正的零起点。每课只碰一个句型，配 3~4 个同型变体连着说；不出从句、不出时态，全部是能立刻说出口的完整短句。'
  },
  LESSONS
);
