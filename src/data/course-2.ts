import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第二册 · 日常句（A1 基础）
 * 从「我的一天」到「在餐馆」：一般现在时、现在进行时、天气、There be、方位、买东西、问路，最后一课用餐馆小对话收口。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy2l1',
    title: '第 1 课 · 我的一天',
    subtitle: '一般现在时说习惯：gets up / usually / on Fridays',
    pattern: '主语 + 动词（三单加 -s）+ 时间 / 地点',
    guide: [
      { h: '频率副词站动词前', b: 'usually / often / always 放在实义动词前面：I usually walk to school.' },
      { h: '三单别丢 -s', b: '主语是 My mother / My best friend 这类第三人称单数，动词要加 -s：gets up、cooks、helps。' }
    ],
    sents: [
      "My mother gets up early every day. ||| 我妈妈每天都很早起床。 ||| 主语 My mother 是三单，get 要加 s 变成 gets。 ||| My mother|subj=我的妈妈 · gets up|verb=起床 · early|adv=很早 · every day.|adv=每天",
      "She cooks breakfast for us. ||| 她给我们做早饭。 ||| cook sth. for sb. = 为某人做某物。 ||| She|subj=她 · cooks|verb=做 · breakfast|obj=早饭 · for us.|adv=给我们",
      "I usually walk to school. ||| 我通常走路去上学。 ||| usually 放在实义动词 walk 前面。 ||| I|subj=我 · usually|adv=通常 · walk|verb=走 · to school.|adv=去学校",
      "My best friend often helps me with my English. ||| 我最好的朋友经常帮我学英语。 ||| help sb. with sth. = 在某件事上帮某人。 ||| My best friend|subj=我最好的朋友 · often|adv=经常 · helps|verb=帮助 · me|obj=我 · with my English.|adv=学英语",
      "We play basketball after school on Fridays. ||| 我们每周五放学后打篮球。 ||| 星期几前面用 on：on Fridays 表每周五。 ||| We|subj=我们 · play|verb=打 · basketball|obj=篮球 · after school|adv=放学后 · on Fridays.|adv=每周五",
      "What time do you go to bed? ||| 你几点睡觉？ ||| 问几点：What time do you + 动词原形? ||| What time|adv=几点 · do|verb=（助动词） · you|subj=你 · go|verb=去 · to bed?|adv=上床睡觉"
    ]
  },
  {
    id: 'sy2l2',
    title: '第 2 课 · 我喜欢的东西',
    subtitle: 'like / love doing 与否定 doesn\’t',
    pattern: 'I like + doing sth. ／ doesn\’t + 动词原形',
    guide: [
      { h: 'like 后面接 doing', b: '说长期爱好：like / love + 动词 -ing：like listening to music。' },
      { h: '否定用 doesn\’t', b: '主语是三单时，否定用 doesn\’t + 动词原形：doesn\’t like，不能写成 doesn\’t likes。' }
    ],
    sents: [
      "I like listening to music after dinner. ||| 我喜欢晚饭后听音乐。 ||| like doing sth. = 喜欢做某事。 ||| I|subj=我 · like|verb=喜欢 · listening to music|obj=听音乐 · after dinner.|adv=晚饭后",
      "My sister loves drawing animals. ||| 我姐姐很喜欢画动物。 ||| love doing 比 like doing 程度更深。 ||| My sister|subj=我姐姐 · loves|verb=喜爱 · drawing animals.|obj=画动物",
      "He likes football, but I like basketball. ||| 他喜欢足球，但我喜欢篮球。 ||| but 连接两个相反的意思，前面加逗号。 ||| He|subj=他 · likes|verb=喜欢 · football,|obj=足球， · but|conn=但是 · I|subj=我 · like|verb=喜欢 · basketball.|obj=篮球",
      "What kind of books do you like? ||| 你喜欢哪一类书？ ||| What kind of + 名词 = 哪一类…… ||| What kind of|attr=哪一类 · books|obj=书 · do|verb=（助动词） · you|subj=你 · like?|verb=喜欢",
      "I like stories about animals. ||| 我喜欢关于动物的故事。 ||| about = 关于，放在名词后面。 ||| I|subj=我 · like|verb=喜欢 · stories|obj=故事 · about animals.|attr=关于动物的",
      "My little brother doesn't like milk. ||| 我弟弟不喜欢牛奶。 ||| 三单否定：doesn't + 动词原形 like。 ||| My little brother|subj=我弟弟 · doesn't|verb=不（助动词） · like|verb=喜欢 · milk.|obj=牛奶"
    ]
  },
  {
    id: 'sy2l3',
    title: '第 3 课 · 现在在做什么',
    subtitle: '现在进行时：am / is / are + doing',
    pattern: '主语 + be + doing ／ What are you doing?',
    guide: [
      { h: '正在做：be + doing', b: '此刻正在发生的动作用 am / is / are + 动词 -ing：She is doing her homework.' },
      { h: '进行时的否定与疑问', b: '否定把 not 放在 be 后面；疑问把 be 提到句首：Is your mother cooking?' }
    ],
    sents: [
      "Look! The children are playing in the park. ||| 看！孩子们正在公园里玩。 ||| 现在进行时：be + doing，are 跟着复数 The children。 ||| Look!|excl=看！ · The children|subj=孩子们 · are|verb=（正在） · playing|verb=玩 · in the park.|adv=在公园里",
      "My father is reading a newspaper at home. ||| 我爸爸正在家看报纸。 ||| is + reading 说的是此刻正在做的事。 ||| My father|subj=我爸爸 · is|verb=（正在） · reading|verb=看 · a newspaper|obj=报纸 · at home.|adv=在家",
      "What are you doing now? ||| 你现在在做什么？ ||| 问正在做什么：What are you doing? ||| What|obj=什么 · are|verb=（正在） · you|subj=你 · doing|verb=做 · now?|adv=现在",
      "I am waiting for the bus. ||| 我在等公交车。 ||| wait for + 东西 = 等…… ||| I|subj=我 · am|verb=（正在） · waiting|verb=等 · for the bus.|obj=公交车",
      "She is not watching TV. She is doing her homework. ||| 她没在看电视，她在写作业。 ||| 进行时的否定把 not 放在 be 后面。 ||| She|subj=她 · is|verb=（正在） · not|adv=没有 · watching|verb=看 · TV.|obj=电视 · She|subj=她 · is|verb=（正在） · doing|verb=做 · her homework.|obj=她的作业",
      "Is your mother cooking? ||| 你妈妈在做饭吗？ ||| 把 is 提到句首，就变成进行时的问句。 ||| Is|verb=（正在） · your mother|subj=你妈妈 · cooking?|verb=做饭"
    ]
  },
  {
    id: 'sy2l4',
    title: '第 4 课 · 天气',
    subtitle: 'It is + 天气形容词 / was / be going to',
    pattern: 'It is + sunny / rainy / cold ／ It is going to + 动词',
    guide: [
      { h: '天气用 it 开头', b: '说天气永远用 It 作主语：It is sunny today.，不要写成 Today is sunny.' },
      { h: '昨天 was，明天 going to', b: '过去的天气用 was：It was rainy yesterday.；将来的天气用 is going to：It is going to rain.' }
    ],
    sents: [
      "It is sunny today. ||| 今天天气晴朗。 ||| 说天气：It is + 天气形容词 + 时间。 ||| It|subj=天气 · is|verb=是 · sunny|pred=晴朗的 · today.|adv=今天",
      "How is the weather in Beijing? ||| 北京的天气怎么样？ ||| 问天气：How is the weather + 地点? ||| How|pred=怎么样 · is|verb=是 · the weather|subj=天气 · in Beijing?|adv=在北京",
      "It was rainy and cold yesterday. ||| 昨天又下雨又冷。 ||| 说昨天要用过去式 was。 ||| It|subj=天气 · was|verb=是（过去式） · rainy and cold|pred=下雨又冷 · yesterday.|adv=昨天",
      "It is going to rain tomorrow. ||| 明天要下雨。 ||| be going to + 动词原形 = 将要…… ||| It|subj=天气 · is going to|verb=将要 · rain|verb=下雨 · tomorrow.|adv=明天",
      "Take an umbrella with you. ||| 带上一把伞。 ||| take sth. with you = 随身带上某物。 ||| Take|verb=带 · an umbrella|obj=一把伞 · with you.|adv=随身",
      "The weather is nice for a picnic. ||| 这天气很适合野餐。 ||| be nice for + 事情 = 适合做…… ||| The weather|subj=天气 · is|verb=是 · nice|pred=好的 · for a picnic.|adv=适合野餐"
    ]
  },
  {
    id: 'sy2l5',
    title: '第 5 课 · 在哪里',
    subtitle: 'There be、方位介词与 one 代替名词',
    pattern: 'There is / There are + 名词 + 地点 ／ between A and B',
    guide: [
      { h: 'There be 的单复数', b: '后面是单数用 There is，复数用 There are；提问就把 is / are 提到 there 前面。' },
      { h: '方位介词', b: 'near 附近、behind 后面、under 下面、between A and B 在两者之间、next to 紧挨着。' }
    ],
    sents: [
      "There is a small shop near my home. ||| 我家附近有一家小商店。 ||| There is + 单数名词 + 地点。 ||| There|excl=（句型开头） · is|verb=有 · a small shop|subj=一家小商店 · near my home.|adv=我家附近",
      "There are two hospitals in this town. ||| 这个镇上有两家医院。 ||| 后面是复数 two hospitals，所以用 There are。 ||| There|excl=（句型开头） · are|verb=有 · two hospitals|subj=两家医院 · in this town.|adv=在这个镇上",
      "Is there a park near the school? ||| 学校附近有公园吗？ ||| There be 的问句：Is there + 名词 + 地点? ||| Is|verb=有 · there|excl=（句型开头） · a park|subj=一个公园 · near the school?|adv=学校附近",
      "Yes, there is one behind the library. ||| 有的，图书馆后面就有一个。 ||| one 代替前面提过的 a park，避免重复。 ||| Yes,|excl=是的， · there|excl=（句型开头） · is|verb=有 · one|subj=一个 · behind the library.|adv=在图书馆后面",
      "My pen is under the desk. ||| 我的钢笔在书桌下面。 ||| under = 在……下面。 ||| My pen|subj=我的钢笔 · is|verb=在 · under the desk.|adv=在书桌下面",
      "The school is between the bank and the supermarket. ||| 学校在银行和超市之间。 ||| between A and B = 在 A 和 B 之间。 ||| The school|subj=学校 · is|verb=在 · between the bank and the supermarket.|adv=在银行和超市之间"
    ]
  },
  {
    id: 'sy2l6',
    title: '第 6 课 · 在商店',
    subtitle: '购物：Can I help you? / How much / try it on',
    pattern: 'Can I ...? ／ How much is ...? ／ I want to + 动词',
    guide: [
      { h: 'a pair of 表一双', b: '裤子、鞋子、眼镜这类成双的东西用 a pair of + 复数：a pair of shoes。' },
      { h: '代词夹中间', b: 'try on 这类「动词 + 副词」搭配，代词要放中间：try it on，不能说 try on it。' }
    ],
    sents: [
      "Can I help you? ||| 需要我帮忙吗？ ||| 店员招呼顾客最常用的一句。 ||| Can|verb=能 · I|subj=我 · help|verb=帮忙 · you?|obj=你",
      "I want to buy a pair of shoes. ||| 我想买一双鞋。 ||| want to + 动词原形；a pair of + 复数 = 一双…… ||| I|subj=我 · want|verb=想要 · to buy|obj=买 · a pair of shoes.|obj=一双鞋",
      "How much is this dress? ||| 这条连衣裙多少钱？ ||| 问价钱：How much is + 单数东西? ||| How much|pred=多少钱 · is|verb=是 · this dress?|subj=这条连衣裙",
      "It is eighty yuan. ||| 八十元。 ||| 人民币「元」用 yuan，复数也不加 s。 ||| It|subj=它 · is|verb=是 · eighty yuan.|pred=八十元",
      "It is too expensive for me. ||| 对我来说太贵了。 ||| too + 形容词 + for sb. = 对某人来说太…… ||| It|subj=它 · is|verb=是 · too expensive|pred=太贵 · for me.|adv=对我来说",
      "Can I try it on? ||| 我可以试穿一下吗？ ||| try sth. on = 试穿，代词 it 要放在 try 和 on 中间。 ||| Can|verb=能 · I|subj=我 · try|verb=试 · it|obj=它 · on?|adv=（穿上）"
    ]
  },
  {
    id: 'sy2l7',
    title: '第 7 课 · 问路',
    subtitle: '礼貌开口、指路与距离',
    pattern: 'Excuse me, where is ...? ／ Go straight ／ It takes ...',
    guide: [
      { h: '先 Excuse me 再问', b: '开口问路前先说 Excuse me，后面接 where / how far 开头的问句。' },
      { h: '指路三步', b: '先方向 Go straight / Turn left，再说路口 at the second crossing，最后说距离 It takes ten minutes on foot.' }
    ],
    sents: [
      "Excuse me, where is the train station? ||| 打扰一下，火车站在哪里？ ||| Excuse me 是开口问路前的客气话。 ||| Excuse me,|excl=打扰一下， · where|pred=哪里 · is|verb=是 · the train station?|subj=火车站",
      "Go straight along this road. ||| 沿着这条路一直走。 ||| go straight = 直走；along = 沿着。 ||| Go|verb=走 · straight|adv=直着 · along this road.|adv=沿着这条路",
      "Turn left at the second crossing. ||| 在第二个十字路口向左转。 ||| at the + 序数词 + crossing = 在第几个路口。 ||| Turn|verb=转 · left|adv=向左 · at the second crossing.|adv=在第二个路口",
      "It is next to the post office. ||| 它在邮局旁边。 ||| next to = 紧挨着。 ||| It|subj=它 · is|verb=在 · next to the post office.|adv=邮局旁边",
      "How far is it from here? ||| 离这里有多远？ ||| How far = 多远；from here = 从这里。 ||| How far|pred=多远 · is|verb=是 · it|subj=它 · from here?|adv=离这里",
      "It takes about ten minutes on foot. ||| 走路大约要十分钟。 ||| It takes + 时间 = 要花多少时间；on foot = 步行。 ||| It|subj=（占位的它） · takes|verb=花费 · about ten minutes|obj=大约十分钟 · on foot.|adv=步行"
    ]
  },
  {
    id: 'sy2l8',
    title: '第 8 课 · 小对话：在餐馆',
    subtitle: '点餐对话：would like / a glass of / 结账',
    pattern: 'Would you like ...? ／ I\’d like ... ／ How much is it?',
    guide: [
      { h: 'would like 比 want 客气', b: '点餐、招待客人用 Would you like ...? 和 I\’d like ...，不直接用 want。' },
      { h: '量词不能丢', b: 'a glass of orange juice 一杯橙汁、one bowl of beef noodles 一碗牛肉面，量词后面接复数名词。' }
    ],
    sents: [
      "Welcome! What would you like to drink? ||| 欢迎！您想喝点什么？ ||| would like to + 动词原形 = 想要做……（客气说法） ||| Welcome!|excl=欢迎！ · What|obj=什么 · would|verb=想要 · you|subj=您 · like|verb=想要 · to drink?|obj=喝",
      "I'd like a glass of orange juice, please. ||| 我想要一杯橙汁。 ||| I'd like = I would like；a glass of = 一杯。 ||| I'd|subj=我 · like|verb=想要 · a glass of orange juice,|obj=一杯橙汁 · please.|excl=谢谢",
      "Would you like some noodles too? ||| 您也要一些面条吗？ ||| 表示客气邀请的问句里用 some，不用 any。 ||| Would|verb=想要 · you|subj=您 · like|verb=要 · some noodles|obj=一些面条 · too?|adv=也",
      "Yes, one bowl of beef noodles, please. ||| 好的，请来一碗牛肉面。 ||| one bowl of = 一碗…… ||| Yes,|excl=好的， · one bowl of beef noodles,|obj=一碗牛肉面 · please.|excl=请",
      "How much is it? ||| 一共多少钱？ ||| 结账时问价最常用的一句。 ||| How much|pred=多少钱 · is|verb=是 · it?|subj=它",
      "It's thirty-five yuan. Enjoy your meal! ||| 三十五元。请慢用！ ||| Enjoy your meal! 是上菜时的客套话。 ||| It's|subj=它 · thirty-five yuan.|pred=三十五元 · Enjoy|verb=享用 · your meal!|obj=你的这顿饭"
    ]
  }
];

export const COURSE_2: BuiltinBook = buildBook(
  {
    id: 'sy-b2',
    title: '鹿鸣课程 · 第二阶 · 日常 · 日常句',
    short: '鹿鸣 · 第二阶',
    level: 'A1',
    subtitle: '我的一天、我喜欢的东西、现在做什么、天气、问路、买东西',
    desc: 'A1 基础：一般现在时与现在进行时、天气、There be 与方位、购物、问路，最后一课在餐馆点餐。'
  },
  LESSONS
);
