import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第二册 · 日常句（A1 入门）
 * 从「我的一天」扩到真实生活：作息频率、家务、爱好、学校、天气、买东西、问路、约定时间、打电话、房间、食物、周末计划。
 * 每课 10~13 句：核心句型配 3~4 个同型变体，把问答骨架连着练够再换场景。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy2l1',
    title: '第 1 课 · 我的作息',
    subtitle: '频率副词 usually / always / never',
    pattern: 'I usually + 动词 ... ／ How often ...?',
    guide: [
      { h: '频率副词站哪儿', b: 'always / usually / often / sometimes / never 放在实义动词前面：I usually get up at six.' },
      { h: 'never 已是否定', b: 'She never eats meat. 不再加 not，写成 She does not never 就错了。' }
    ],
    sents: [
      "I usually get up at {1}. ||| 我通常{1}起床。 ||| usually 放实义动词前；几点用 at。 ||| I|subj=我 · usually|adv=通常 · get up|verb=起床 · at {1}.|adv=在{1} ||| @six thirty~六点半,seven~七点,eight~八点",
      "I always {1} before breakfast. ||| 我早饭前总是{1}。 ||| always 比 usually 更绝对，位置同样在动词前。 ||| I|subj=我 · always|adv=总是 · {1}|verb={1} · before breakfast.|adv=早饭前 ||| @wash my face~洗脸,brush my teeth~刷牙,wash my hands~洗手",
      "She never eats meat. ||| 她从不吃肉。 ||| never = 从不，本身已是否定，不再加 not。 ||| She|subj=她 · never|adv=从不 · eats|verb=吃 · meat.|obj=肉",
      "We sometimes watch TV after dinner. ||| 我们有时晚饭后看电视。 ||| sometimes 表频率，after dinner 表时间。 ||| We|subj=我们 · sometimes|adv=有时 · watch|verb=看 · TV|obj=电视 · after dinner.|adv=晚饭后",
      "How often do you {1}? ||| 你多久{1}一次？ ||| How often 问频率，答 always / usually / sometimes / never。 ||| How often|adv=多久一次 · do|verb=（助动词） · you|subj=你 · {1}?|verb={1} ||| @play football~踢足球,go swimming~去游泳,read books~看书",
      "I go to bed at ten every night. ||| 我每晚十点睡觉。 ||| go to bed = 上床睡觉，跟 go to school 一样不加 the。 ||| I|subj=我 · go|verb=去 · to bed|adv=睡觉 · at ten|adv=在十点 · every night.|adv=每天晚上"
    ]
  },
  {
    id: 'sy2l2',
    title: '第 2 课 · 在家做家务',
    subtitle: '一般现在时三单与 help sb do',
    pattern: 'I + 动词 ... ／ My mother + 动词-s ... ／ Can you help me ...?',
    guide: [
      { h: '三单动词加 -s', b: '主语是 he / she / 我妈妈这样的单个人，动词要加 -s：My mother does the cooking.' },
      { h: 'help 后面不带 to', b: 'help me wash the car，wash 前面不加 to。' }
    ],
    sents: [
      "I {1} every day. ||| 我每天{1}。 ||| 主语 I 用动词原形，every day 表习惯。 ||| I|subj=我 · {1}|verb={1} · every day.|adv=每天 ||| @clean my room~打扫我的房间,wash the dishes~洗碗,sweep the floor~扫地",
      "My mother {1} in the morning. ||| 我妈妈早上{1}。 ||| 主语是一个人，动词要加 -s。 ||| My mother|subj=我妈妈 · {1}|verb={1} · in the morning.|adv=在早上 ||| @does the cooking~做饭,washes our clothes~洗我们的衣服,cleans the windows~擦窗",
      "Can you help me {1}? ||| 你能帮我{1}吗？ ||| help sb do sth：帮忙做某事，后面动词不加 to。 ||| Can|verb=能 · you|subj=你 · help|verb=帮 · me|obj=我 · {1}?|verb={1} ||| @wash the car~洗车,water the flowers~浇花,tidy the desk~整理桌子",
      "I am busy with my homework now. ||| 我现在忙着做作业。 ||| be busy with + 名词 = 忙于…… ||| I|subj=我 · am|verb=是 · busy|pred=忙的 · with my homework|adv=做我的作业 · now.|adv=现在",
      "Let me do it myself. ||| 让我自己做。 ||| myself 是反身代词，表示「我自己」。 ||| Let|verb=让 · me|obj=我 · do|verb=做 · it|obj=它 · myself.|adv=我自己"
    ]
  },
  {
    id: 'sy2l3',
    title: '第 3 课 · 我的爱好',
    subtitle: 'like / enjoy / be good at 后面接 -ing',
    pattern: 'I like + doing ／ be good at + doing ／ enjoy + doing',
    guide: [
      { h: '爱好一律用 -ing', b: 'like / enjoy / be good at / be interested in 后面都接动名词：playing basketball。' },
      { h: 'sound 接形容词', b: 'That sounds interesting. 用形容词，不用 interestingly。' }
    ],
    sents: [
      "I like {1} in my free time. ||| 我空闲时间喜欢{1}。 ||| like + doing，表示长期爱好。 ||| I|subj=我 · like|verb=喜欢 · {1}|obj={1} · in my free time.|adv=在我的空闲时间 ||| @reading books~读书,playing basketball~打篮球,listening to music~听音乐,drawing pictures~画画",
      "My brother is good at {1}. ||| 我哥哥擅长{1}。 ||| be good at + doing，at 后面动词加 -ing。 ||| My brother|subj=我哥哥 · is|verb=是 · good|pred=擅长的 · at {1}.|adv=在{1} ||| @swimming~游泳,singing~唱歌,cooking~做饭",
      "Do you enjoy {1}? ||| 你喜欢{1}吗？ ||| enjoy 后面只能接动名词，不能接 to do。 ||| Do|verb=（助动词） · you|subj=你 · enjoy|verb=喜欢 · {1}?|obj={1} ||| @dancing~跳舞,playing games~玩游戏,running~跑步",
      "I am interested in {1}. ||| 我对{1}感兴趣。 ||| be interested in + 名词 / doing。 ||| I|subj=我 · am|verb=是 · interested|pred=感兴趣的 · in {1}.|adv=对{1} ||| @history~历史,music~音乐,football~足球",
      "That sounds interesting. ||| 听起来挺有意思。 ||| sound + 形容词，表「听起来……」 ||| That|subj=那 · sounds|verb=听起来 · interesting.|pred=有意思"
    ]
  },
  {
    id: 'sy2l4',
    title: '第 4 课 · 在学校',
    subtitle: '科目、星期与三单动作',
    pattern: 'My favourite subject is ... ／ We have ... on Monday ／ next to',
    guide: [
      { h: '星期前面用 on', b: 'on Monday、on Sunday；只说「今天」就用 today，不加介词。' },
      { h: 'next to 是紧挨着', b: 'next to 比 near 更近，是「紧挨在……旁边」。' }
    ],
    sents: [
      "My favourite subject is {1}. ||| 我最喜欢的科目是{1}。 ||| favourite 前加 my 表示「我最喜欢的」。 ||| My favourite subject|subj=我最喜欢的科目 · is|verb=是 · {1}.|pred={1} ||| @English~英语,maths~数学,Chinese~语文,history~历史",
      "We have {1} on Monday. ||| 我们周一有{1}。 ||| 星期前用 on：on Monday。 ||| We|subj=我们 · have|verb=有 · {1}|obj={1} · on Monday.|adv=在周一 ||| @four classes~四节课,a maths test~一场数学测验,a music lesson~一节音乐课",
      "Our teacher {1} very carefully. ||| 我们老师{1}很仔细。 ||| 一个人的主语，动词加 -s；carefully 修饰动词。 ||| Our teacher|subj=我们老师 · {1}|verb={1} · very carefully.|adv=很仔细 ||| @explains the text~讲解课文,checks our homework~检查我们的作业,reads the new words~读生词",
      "I sit next to {1}. ||| 我坐在{1}旁边。 ||| next to = 紧挨着……旁边。 ||| I|subj=我 · sit|verb=坐 · next to {1}.|adv=在{1}旁边 ||| @Li Ming~李明,my best friend~我最好的朋友",
      "After class we play games on the playground. ||| 课后我们在操场上玩游戏。 ||| play games = 玩游戏；on the playground 表地点。 ||| After class|adv=课后 · we|subj=我们 · play|verb=玩 · games|obj=游戏 · on the playground.|adv=在操场上"
    ]
  },
  {
    id: 'sy2l5',
    title: '第 5 课 · 天气与季节',
    subtitle: '问天气与 It is + 天气形容词',
    pattern: 'What is the weather like? ／ It is + 天气 ／ in + 季节',
    guide: [
      { h: '天气的主语是 it', b: 'It is raining. / It is sunny. 这里的 it 指天气，不指具体东西。' },
      { h: '季节前面用 in', b: 'in spring、in summer、in winter，跟月份一样用 in。' }
    ],
    sents: [
      "What is the weather like today? ||| 今天天气怎么样？ ||| What is the weather like? 是问天气的固定句式。 ||| What|pred=什么 · is|verb=是 · the weather|subj=天气 · like|pred=像 · today?|adv=今天",
      "It is {1} today. ||| 今天{1}。 ||| 天气用 It is + 形容词。 ||| It|subj=天 · is|verb=是 · {1}|pred={1} · today.|adv=今天 ||| @sunny~晴天,cold~很冷,raining~在下雨,windy~刮风",
      "It often rains in {1}. ||| {1}经常下雨。 ||| 季节前用 in；often 在动词前。 ||| It|subj=天 · often|adv=经常 · rains|verb=下雨 · in {1}.|adv=在{1} ||| @spring~春天,summer~夏天,autumn~秋天",
      "I like {1} days best. ||| 我最喜欢{1}的日子。 ||| best 放句尾表「最」。 ||| I|subj=我 · like|verb=喜欢 · {1} days|obj={1}的日子 · best.|adv=最 ||| @sunny~晴朗,snowy~下雪,rainy~下雨",
      "Take an umbrella with you. ||| 带把伞。 ||| take + 东西 + with you = 随身带上。 ||| Take|verb=带 · an umbrella|obj=一把伞 · with you.|adv=随身"
    ]
  },
  {
    id: 'sy2l6',
    title: '第 6 课 · 在商店买东西',
    subtitle: '问价格、说价钱、试穿',
    pattern: 'How much is / are ...? ／ It is + 数字 + yuan ／ try it on',
    guide: [
      { h: '单数 is，复数 are', b: 'How much is this book? 但 How much are these shoes? 跟着东西的单复数走。' },
      { h: 'yuan 不加 s', b: 'It is twenty yuan. 二十元、五十元都写 yuan。' }
    ],
    sents: [
      "How much is this {1}? ||| 这{1}多少钱？ ||| How much 问价格；单数东西用 is。 ||| How much|pred=多少钱 · is|verb=是 · this {1}?|subj=这{1} ||| @T-shirt~件T恤,book~本书,pen~支笔",
      "How much are these {1}? ||| 这些{1}多少钱？ ||| 复数东西用 are，名词也要加 s。 ||| How much|pred=多少钱 · are|verb=是 · these {1}?|subj=这些{1} ||| @shoes~鞋,apples~苹果,notebooks~笔记本",
      "It is {1} yuan. ||| 它{1}元。 ||| 价钱：数字 + yuan，yuan 单复数同形。 ||| It|subj=它 · is|verb=是 · {1} yuan.|pred={1}元 ||| @twenty~二十,fifty~五十,ninety-nine~九十九",
      "I would like to buy this one. ||| 我想买这个。 ||| would like to + 动词 = 想要做……，比 want 客气。 ||| I|subj=我 · would like|verb=想要 · to buy|verb=买 · this one.|obj=这个",
      "Can I try it on? ||| 我可以试穿一下吗？ ||| try on 是试穿，代词 it 要放中间：try it on。 ||| Can|verb=能 · I|subj=我 · try|verb=试 · it|obj=它 · on?|adv=穿上",
      "Here is your change. ||| 这是找您的钱。 ||| Here is + 单数名词，递东西给人家时最常用。 ||| Here|adv=这里 · is|verb=是 · your change.|subj=你的找零"
    ]
  },
  {
    id: 'sy2l7',
    title: '第 7 课 · 问路',
    subtitle: 'Where is / How can I get to / 方位介词',
    pattern: 'Where is the ...? ／ Go straight and turn left ／ next to / behind / in front of',
    guide: [
      { h: 'Excuse me 开头', b: '向陌生人问路先说 Excuse me，比直接问礼貌得多。' },
      { h: 'get to 是到达', b: 'How can I get to the station? 到某地用 get to。' }
    ],
    sents: [
      "Excuse me, where is the {1}? ||| 打扰一下，{1}在哪里？ ||| Excuse me 开头最礼貌；where is 问地点。 ||| Excuse me,|excl=打扰一下， · where|pred=哪里 · is|verb=是 · the {1}?|subj={1} ||| @bank~银行,post office~邮局,bookshop~书店,toilet~洗手间",
      "Go {1} and turn left. ||| {1}走，然后左转。 ||| turn left / right 是转向，go straight 是直走。 ||| Go|verb=走 · {1}|adv={1} · and|conn=然后 · turn|verb=转 · left.|adv=左 ||| @straight~直,along this road~沿着这条路",
      "It is {1} the school. ||| 它在学校{1}。 ||| 方位：next to 旁边、behind 后面、in front of 前面。 ||| It|subj=它 · is|verb=是 · {1} the school.|adv=在学校{1} ||| @next to~旁边,behind~后面,in front of~前面",
      "How can I get to the {1}? ||| 我怎么去{1}？ ||| get to + 地点 = 到达某地。 ||| How|adv=怎么 · can|verb=能 · I|subj=我 · get|verb=到达 · to the {1}?|adv=到{1} ||| @station~车站,hospital~医院,museum~博物馆",
      "It is about ten minutes on foot. ||| 走路大约十分钟。 ||| on foot = 步行；about 表大约。 ||| It|subj=它 · is|verb=是 · about ten minutes|pred=大约十分钟 · on foot.|adv=步行"
    ]
  },
  {
    id: 'sy2l8',
    title: '第 8 课 · 时间与约定',
    subtitle: '问几点与约见面',
    pattern: 'What time is it? ／ Let us meet at ... ／ Are you free ...?',
    guide: [
      { h: '半点与整点', b: 'seven o\'clock 七点；half past eight 八点半；a quarter past nine 九点一刻。' },
      { h: 'Let us 提建议', b: 'Let us meet at the school gate. 口语常缩写为 Let\'s。' }
    ],
    sents: [
      "What time is it now? ||| 现在几点了？ ||| What time is it? 是问几点最常用的句子。 ||| What time|pred=几点 · is|verb=是 · it|subj=现在 · now?|adv=现在",
      "It is {1}. ||| 现在{1}。 ||| 整点直接说数字，半点用 half past + 点。 ||| It|subj=现在 · is|verb=是 · {1}.|pred={1} ||| @seven o'clock~七点,half past eight~八点半,a quarter past nine~九点一刻",
      "Let us meet at {1}. ||| 我们{1}见吧。 ||| Let us + 动词原形，表提议。 ||| Let us|subj=让我们 · meet|verb=见面 · at {1}.|adv=在{1} ||| @the school gate~校门口,the bus stop~公交站,the library~图书馆",
      "Are you free {1}? ||| 你{1}有空吗？ ||| free 表有空；时间状语常放句尾。 ||| Are|verb=是 · you|subj=你 · free|pred=有空 · {1}?|adv={1} ||| @this afternoon~今天下午,tonight~今晚,on Sunday~周日",
      "I am sorry, I am busy then. ||| 抱歉，我那时很忙。 ||| then 指前面提到的时间。 ||| I|subj=我 · am|verb=是 · sorry,|pred=抱歉 · I|subj=我 · am|verb=是 · busy|pred=忙 · then.|adv=那时"
    ]
  },
  {
    id: 'sy2l9',
    title: '第 9 课 · 打电话',
    subtitle: '报名字、找人、留言',
    pattern: 'This is ... speaking ／ May I speak to ...? ／ Can I take a message?',
    guide: [
      { h: '电话里不说 I am', b: '报名字用 This is Li Ming speaking.，这是电话里的固定说法。' },
      { h: '留言怎么说', b: 'Can I take a message? 是「我可以帮你记下来吗」。' }
    ],
    sents: [
      "Hello, this is {1} speaking. ||| 你好，我是{1}。 ||| 打电话报名字用 This is ... speaking.，不用 I am。 ||| Hello,|excl=你好， · this|subj=这 · is|verb=是 · {1}|pred={1} · speaking.|verb=在说话 ||| @Li Ming~李明,Wang Fang~王芳,Tom~汤姆",
      "May I speak to {1}? ||| 我可以和{1}通话吗？ ||| speak to + 人 = 和某人通话。 ||| May|verb=可以 · I|subj=我 · speak|verb=说话 · to {1}?|adv=和{1} ||| @Mr Li~李先生,Mary~玛丽,your mother~你妈妈",
      "Hold on a moment, please. ||| 请稍等。 ||| Hold on = 别挂断，稍等一下。 ||| Hold|verb=保持 · on|adv=不断 · a moment,|obj=一会儿 · please.|excl=请",
      "Sorry, he is not here now. ||| 抱歉，他现在不在。 ||| be not here = 不在这里。 ||| Sorry,|excl=抱歉， · he|subj=他 · is|verb=是 · not|adv=不 · here|adv=在这里 · now.|adv=现在",
      "Can I take a message? ||| 我可以帮你留言吗？ ||| take a message = 记下留言。 ||| Can|verb=能 · I|subj=我 · take|verb=记下 · a message?|obj=一条留言",
      "I will call you {1}. ||| 我{1}给你打电话。 ||| will + 动词原形表将来。 ||| I|subj=我 · will|verb=会 · call|verb=打给 · you|obj=你 · {1}.|adv={1} ||| @later~稍后,tonight~今晚,tomorrow morning~明天早上"
    ]
  },
  {
    id: 'sy2l10',
    title: '第 10 课 · 我的房间',
    subtitle: 'There be 与方位介词',
    pattern: 'There is / There are ... ／ under / on / behind',
    guide: [
      { h: 'There be 表「有」', b: '某处有某物用 There is / There are；be 的单复数看后面的名词。' },
      { h: '方位词放句尾', b: 'My cat is under the bed. 介词短语站在句子最后。' }
    ],
    sents: [
      "There is a {1} in my room. ||| 我房间里有一{1}。 ||| There is + 单数名词 + 地点。 ||| There|excl=（句型开头） · is|verb=有 · a {1}|subj=一{1} · in my room.|adv=在我房间 ||| @bed~张床,desk~张书桌,window~扇窗,clock~个钟",
      "There are {1} on the wall. ||| 墙上有{1}。 ||| There are + 复数名词；on the wall 表在墙上。 ||| There|excl=（句型开头） · are|verb=有 · {1}|subj={1} · on the wall.|adv=在墙上 ||| @two pictures~两幅画,some photos~一些照片,three maps~三张地图",
      "My cat is {1} the bed. ||| 我的猫在床{1}。 ||| under 下面、on 上面、behind 后面。 ||| My cat|subj=我的猫 · is|verb=在 · {1} the bed.|adv=床{1} ||| @under~下,on~上,behind~后",
      "I keep my books on the shelf. ||| 我把书放在书架上。 ||| keep + 东西 + 地点 = 把……放在…… ||| I|subj=我 · keep|verb=放 · my books|obj=我的书 · on the shelf.|adv=在书架上",
      "My room is small but clean. ||| 我的房间小但干净。 ||| but 连接两个相反的形容词。 ||| My room|subj=我的房间 · is|verb=是 · small|pred=小 · but|conn=但 · clean.|pred=干净"
    ]
  },
  {
    id: 'sy2l11',
    title: '第 11 课 · 我喜欢的食物',
    subtitle: '点东西、说味道、请人吃喝',
    pattern: 'I would like ... ／ It tastes ... ／ Would you like ...?',
    guide: [
      { h: 'would like 更客气', b: '点菜说 I would like a bowl of noodles.，比 I want 客气得多。' },
      { h: 'taste 接形容词', b: 'It tastes delicious. 不说 It tastes deliciously。' }
    ],
    sents: [
      "I would like {1}, please. ||| 我想要{1}。 ||| 点东西用 would like + 名词，句尾加 please。 ||| I|subj=我 · would like|verb=想要 · {1},|obj={1} · please.|excl=请 ||| @a bowl of noodles~一碗面,a glass of water~一杯水,two eggs~两个鸡蛋",
      "My favourite food is {1}. ||| 我最喜欢的食物是{1}。 ||| favourite 表最喜欢；句末名词用单数。 ||| My favourite food|subj=我最喜欢的食物 · is|verb=是 · {1}.|pred={1} ||| @rice~米饭,dumplings~饺子,fish~鱼",
      "It tastes {1}. ||| 它尝起来{1}。 ||| taste + 形容词，表味道怎么样。 ||| It|subj=它 · tastes|verb=尝起来 · {1}.|pred={1} ||| @delicious~好吃,sweet~甜,a little salty~有点咸",
      "I do not like {1}. ||| 我不喜欢{1}。 ||| 否定用 do not + 动词原形。 ||| I|subj=我 · do|verb=（助动词） · not|adv=不 · like|verb=喜欢 · {1}.|obj={1} ||| @onions~洋葱,coffee~咖啡,spicy food~辣的食物",
      "Would you like some tea? ||| 你想喝点茶吗？ ||| Would you like ...? 是请人吃喝的客气说法。 ||| Would|verb=想要 · you|subj=你 · like|verb=喜欢 · some tea?|obj=一些茶"
    ]
  },
  {
    id: 'sy2l12',
    title: '第 12 课 · 周末计划',
    subtitle: 'be going to 说打算',
    pattern: 'be going to + 动词原形',
    guide: [
      { h: 'be 要随主语变', b: 'I am going to ... / We are going to ... / She is going to ...。' },
      { h: '疑问句提前 be', b: 'Are you going to come with us? 把 are 提到句首。' }
    ],
    sents: [
      "What are you going to do {1}? ||| 你{1}打算做什么？ ||| be going to + 动词原形，表计划。 ||| What|pred=什么 · are|verb=是 · you|subj=你 · going|verb=打算 · to do|verb=做 · {1}?|adv={1} ||| @this weekend~这个周末,tomorrow~明天,on Saturday~周六",
      "I am going to {1}. ||| 我打算{1}。 ||| I am going to + 动词原形。 ||| I|subj=我 · am|verb=是 · going|verb=打算 · to {1}.|verb={1} ||| @visit my grandma~去看我奶奶,play football~踢足球,stay at home~待在家",
      "We are going to {1} together. ||| 我们打算一起{1}。 ||| 主语 we 用 are；together 放句尾。 ||| We|subj=我们 · are|verb=是 · going|verb=打算 · to {1}|verb={1} · together.|adv=一起 ||| @see a film~看电影,go shopping~去购物,clean the house~打扫房子",
      "Are you going to come with us? ||| 你要跟我们一起来吗？ ||| 把 are 提前就变成疑问句。 ||| Are|verb=是 · you|subj=你 · going|verb=打算 · to come|verb=来 · with us?|adv=跟我们",
      "That sounds like a good plan. ||| 听起来是个好计划。 ||| sound like + 名词 = 听起来像…… ||| That|subj=那 · sounds|verb=听起来 · like|verb=像 · a good plan.|pred=一个好计划"
    ]
  }
];

export const COURSE_2: BuiltinBook = buildBook(
  {
    id: 'sy-b2',
    title: '鹿鸣课程 · 第二阶 · 入门 · 日常句',
    short: '鹿鸣 · 第二阶',
    level: 'A1',
    subtitle: '作息、家务、爱好、天气、买东西、问路、打电话：日常 12 个场景',
    desc: 'A1 入门：频率副词、三单动词、-ing 爱好、问价格、问路、约时间、电话用语、There be 与 be going to。'
  },
  LESSONS
);
