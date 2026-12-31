import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第四册 · 表达句（B1 提升）
 * 定语从句、条件句、被动、转述、推测、预约、道歉与请求、描写人物、工作与学习、旅行安排。
 * 每课 9~13 句：核心句型配 3~4 个同型变体，让复杂结构也能连续成句。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy4l1',
    title: '第 1 课 · 那个人、那本书',
    subtitle: '定语从句 who / which / that / whose / where',
    pattern: '名词 + who / which / that + 句子',
    guide: [
      { h: 'who 指人，which 指物', b: 'the man who works here；the book which is on the desk。' },
      { h: 'where 指地点，whose 表所属', b: 'the place where we met；the girl whose father is a doctor。' }
    ],
    sents: [
      "The {1} who works here is very kind. ||| 在这儿工作的{1}很和善。 ||| who 指人，引导定语从句修饰前面的名词。 ||| The {1}|subj=这个{1} · who|conn=（指人） · works|verb=工作 · here|adv=在这儿 · is|verb=是 · very kind.|pred=很和善 ||| @man~男人,woman~女人,teacher~老师",
      "I like the book which is {1}. ||| 我喜欢那本{1}的书。 ||| which 指物，引导定语从句。 ||| I|subj=我 · like|verb=喜欢 · the book|obj=那本书 · which|conn=（指物） · is|verb=是 · {1}.|pred={1} ||| @about animals~关于动物,written in English~用英语写的,on the desk~在桌上",
      "The man that we met yesterday is my uncle. ||| 我们昨天遇到的那个人是我叔叔。 ||| that 既能指人也能指物，最通用。 ||| The man|subj=那个人 · that|conn=（连接） · we|subj=我们 · met|verb=遇到 · yesterday|adv=昨天 · is|verb=是 · my uncle.|pred=我叔叔",
      "She is the girl whose father is a doctor. ||| 她就是那个爸爸是医生的女孩。 ||| whose 表所属，后面直接跟名词。 ||| She|subj=她 · is|verb=是 · the girl|pred=那个女孩 · whose|conn=（谁的） · father|subj=爸爸 · is|verb=是 · a doctor.|pred=医生",
      "This is the place where we first met. ||| 这就是我们第一次见面的地方。 ||| where 指地点，引导定语从句。 ||| This|subj=这 · is|verb=是 · the place|pred=那个地方 · where|conn=（在哪儿） · we|subj=我们 · first|adv=第一次 · met.|verb=见面"
    ]
  },
  {
    id: 'sy4l2',
    title: '第 2 课 · 如果……就……',
    subtitle: '真实条件句 if + 现在时，主句 will',
    pattern: 'If + 一般现在时, 主句 will + 动词原形',
    guide: [
      { h: '从句现在时，主句将来', b: 'If it rains tomorrow, we will stay at home. 从句不能用 will。' },
      { h: '从句可以放后面', b: 'We will go out if the weather is fine. 意思一样。' }
    ],
    sents: [
      "If it {1} tomorrow, we will stay at home. ||| 如果明天{1}，我们就待在家。 ||| if 从句用一般现在时，主句用 will。 ||| If|conn=如果 · it|subj=天 · {1}|verb={1} · tomorrow,|adv=明天 · we|subj=我们 · will|verb=会 · stay|verb=待 · at home.|adv=在家 ||| @rains~下雨,snows~下雪,is cold~很冷",
      "If you {1}, you will feel better. ||| 如果你{1}，你会感觉好些。 ||| 从句现在时，主句 will + 原形。 ||| If|conn=如果 · you|subj=你 · {1},|verb={1} · you|subj=你 · will|verb=会 · feel|verb=感觉 · better.|pred=好些 ||| @sleep early~早睡,take this medicine~吃这个药,drink hot water~喝热水",
      "We will go out if the weather is fine. ||| 天气好的话我们就出去。 ||| if 从句放后面，意思不变。 ||| We|subj=我们 · will|verb=会 · go out|verb=出去 · if|conn=如果 · the weather|subj=天气 · is|verb=是 · fine.|pred=好",
      "If I have time, I will {1}. ||| 如果我有时间，我会{1}。 ||| 主句要写完整，will 不能省。 ||| If|conn=如果 · I|subj=我 · have|verb=有 · time,|obj=时间 · I|subj=我 · will|verb=会 · {1}.|verb={1} ||| @call you~给你打电话,visit you~去看你,join you~加入你们",
      "What will you do if it rains? ||| 如果下雨你打算做什么？ ||| 疑问句把 will 提到主语前，if 从句照旧。 ||| What|obj=什么 · will|verb=会 · you|subj=你 · do|verb=做 · if|conn=如果 · it|subj=天 · rains?|verb=下雨"
    ]
  },
  {
    id: 'sy4l3',
    title: '第 3 课 · 被做、被建、被使用',
    subtitle: '被动语态 be + 过去分词',
    pattern: 'be + 过去分词 ／ by + 动作的人',
    guide: [
      { h: '被动强调「被」', b: 'English is spoken all over the world. 不知道或不必说谁做的时候用被动。' },
      { h: '要人做的事用 by', b: 'These books are read by students. by 后面是动作的发出者。' }
    ],
    sents: [
      "English is {1} all over the world. ||| 全世界都{1}英语。 ||| 被动：be + 过去分词。 ||| English|subj=英语 · is|verb=被 · {1}|verb={1} · all over the world.|adv=全世界 ||| @spoken~说,taught~教,learned~学",
      "The bridge was {1} in 1998. ||| 这座桥是1998年{1}的。 ||| 过去被动：was / were + 过去分词。 ||| The bridge|subj=这座桥 · was|verb=被 · {1}|verb={1} · in 1998.|adv=在1998年 ||| @built~建造,repaired~修好,opened~开通",
      "These books are {1} by students. ||| 这些书{1}学生。 ||| by + 人 表示动作是谁做的。 ||| These books|subj=这些书 · are|verb=被 · {1}|verb={1} · by students.|adv=由学生 ||| @read~读,used~使用,borrowed~借",
      "The room must be cleaned today. ||| 这房间今天必须打扫。 ||| 情态动词 + be + 过去分词表被动。 ||| The room|subj=房间 · must|verb=必须 · be|verb=被 · cleaned|verb=打扫 · today.|adv=今天",
      "Was the letter sent yesterday? ||| 信昨天寄出去了吗？ ||| 被动疑问：把 was / were 提前。 ||| Was|verb=被 · the letter|subj=信 · sent|verb=寄 · yesterday?|adv=昨天"
    ]
  },
  {
    id: 'sy4l4',
    title: '第 4 课 · 他说、她问',
    subtitle: '间接引语与时态后移',
    pattern: 'He said (that) ... ／ He asked me where ...',
    guide: [
      { h: '时态往后退一步', b: 'is → was、will → would、现在完成 → 过去完成 had done。' },
      { h: '转述疑问变陈述语序', b: 'He asked me where I lived. 不再用 did，也不倒装。' }
    ],
    sents: [
      "He said he was {1}. ||| 他说他{1}。 ||| 转述过去的话，时态往后退一步：is → was。 ||| He|subj=他 · said|verb=说 · he|subj=他 · was|verb=是 · {1}.|pred={1} ||| @tired~累,busy~忙,at home~在家",
      "She told me she would {1}. ||| 她告诉我她会{1}。 ||| will 转述成 would。 ||| She|subj=她 · told|verb=告诉 · me|obj=我 · she|subj=她 · would|verb=会 · {1}.|verb={1} ||| @come~来,help me~帮我,call back~回电话",
      "He asked me where I {1}. ||| 他问我{1}。 ||| 转述疑问句，语序变回陈述句。 ||| He|subj=他 · asked|verb=问 · me|obj=我 · where|adv=哪里 · I|subj=我 · {1}.|verb={1} ||| @lived~住,worked~工作,was going~要去",
      "She said that she had finished the work. ||| 她说她已经完成工作了。 ||| 现在完成转述成过去完成 had finished。 ||| She|subj=她 · said|verb=说 · that|conn=（连接） · she|subj=她 · had|verb=已经 · finished|verb=完成 · the work.|obj=工作",
      "I told him not to be late. ||| 我告诉他别迟到。 ||| 否定转述用 tell sb not to do。 ||| I|subj=我 · told|verb=告诉 · him|obj=他 · not|adv=别 · to be|verb=是 · late.|pred=迟到"
    ]
  },
  {
    id: 'sy4l5',
    title: '第 5 课 · 他一定、她不可能',
    subtitle: '情态动词表推测',
    pattern: 'must be 一定 ／ cannot be 不可能 ／ might 可能',
    guide: [
      { h: '把握从大到小', b: 'must be 把握最大，might 只是可能，cannot be 是「不可能」。' },
      { h: '后面接动词原形', b: 'must be、might rain：情态动词后面永远原形。' }
    ],
    sents: [
      "He must be {1}. ||| 他一定{1}。 ||| must be 表很有把握的推测。 ||| He|subj=他 · must|verb=一定 · be|verb=是 · {1}.|pred={1} ||| @tired~累了,at home~在家,over forty~四十多岁",
      "She cannot be {1}. ||| 她不可能{1}。 ||| cannot be 是 must be 的反面。 ||| She|subj=她 · cannot|verb=不可能 · be|verb=是 · {1}.|pred={1} ||| @serious~认真的,angry~生气,a teacher~老师",
      "It might {1} later. ||| 等会儿可能会{1}。 ||| might 表可能性更小。 ||| It|subj=天 · might|verb=可能 · {1}|verb={1} · later.|adv=等会儿 ||| @rain~下雨,snow~下雪,get cold~变冷",
      "You must be joking. ||| 你一定是在开玩笑。 ||| must be doing 表「一定正在……」。 ||| You|subj=你 · must|verb=一定 · be|verb=在 · joking.|verb=开玩笑",
      "I am not sure, but I think so. ||| 我不确定，但我觉得是这样。 ||| 不确定时用 I am not sure 开头更稳。 ||| I|subj=我 · am|verb=是 · not|adv=不 · sure,|pred=确定 · but|conn=但 · I|subj=我 · think|verb=觉得 · so.|obj=这样"
    ]
  },
  {
    id: 'sy4l6',
    title: '第 6 课 · 预约一下',
    subtitle: 'make an appointment 与约时间',
    pattern: 'make an appointment with sb ／ Are you free ...? ／ I am afraid I cannot ...',
    guide: [
      { h: 'appointment 是约定', b: 'make an appointment with the doctor = 和医生约个时间。' },
      { h: '拒绝要委婉', b: 'I am afraid I cannot come that day. 先说我怕不行，再给理由。' }
    ],
    sents: [
      "I would like to make an appointment {1}. ||| 我想{1}预约。 ||| make an appointment with sb = 和某人预约。 ||| I|subj=我 · would like|verb=想 · to make|verb=做 · an appointment|obj=一个预约 · {1}.|adv={1} ||| @with the doctor~和医生,for tomorrow~明天,at three~三点",
      "Are you free {1}? ||| 你{1}有空吗？ ||| 约时间先问对方有没有空。 ||| Are|verb=是 · you|subj=你 · free|pred=有空 · {1}?|adv={1} ||| @on Friday morning~周五上午,this afternoon~今天下午,next week~下周",
      "I am afraid I cannot {1}. ||| 恐怕你不能{1}。 ||| I am afraid + 句子，委婉拒绝。 ||| I|subj=我 · am|verb=是 · afraid|pred=恐怕 · I|subj=我 · cannot|verb=不能 · {1}.|verb={1} ||| @come that day~那天来,make it on Monday~约在周一,stay long~待久",
      "Could we change the time? ||| 我们能改一下时间吗？ ||| change the time = 改时间。 ||| Could|verb=可以 · we|subj=我们 · change|verb=改 · the time?|obj=时间",
      "I will confirm it by email. ||| 我会用邮件确认。 ||| by + 方式 = 通过……方式。 ||| I|subj=我 · will|verb=会 · confirm|verb=确认 · it|obj=它 · by email.|adv=用邮件"
    ]
  },
  {
    id: 'sy4l7',
    title: '第 7 课 · 抱歉和麻烦你',
    subtitle: '道歉与最客气的请求',
    pattern: 'I am sorry for ... ／ Could you possibly ...? ／ Never mind.',
    guide: [
      { h: 'sorry for + 名词或 doing', b: 'I am sorry for being late. 后面接名词或动名词。' },
      { h: 'possibly 抬客气', b: 'Could you possibly help me? 比 Could you help me? 更客气。' }
    ],
    sents: [
      "I am sorry for {1}. ||| 我为{1}抱歉。 ||| be sorry for + 名词 / doing 表道歉。 ||| I|subj=我 · am|verb=是 · sorry|pred=抱歉 · for {1}.|adv=为{1} ||| @being late~迟到,the mistake~这个错误,the delay~延误",
      "Could you possibly {1}? ||| 你能不能{1}？ ||| Could you possibly ...? 是最客气的请求。 ||| Could|verb=能 · you|subj=你 · possibly|adv=可能 · {1}?|verb={1} ||| @help me~帮我,wait a moment~等一下,repeat that~重复一遍",
      "I am afraid I {1}. ||| 恐怕我{1}。 ||| 委婉说明做不到。 ||| I|subj=我 · am|verb=是 · afraid|pred=恐怕 · I|subj=我 · {1}.|verb={1} ||| @cannot come~来不了,do not know~不知道,have no time~没时间",
      "Thank you for your help. ||| 谢谢你的帮助。 ||| Thank you for + 名词 / doing。 ||| Thank|verb=感谢 · you|obj=你 · for your help.|adv=为你的帮助",
      "Never mind. It does not matter. ||| 没关系，不要紧。 ||| 两句都是回应道歉的说法。 ||| Never|adv=从不 · mind.|verb=在意 · It|subj=这 · does|verb=（助动词） · not|adv=不 · matter.|verb=要紧"
    ]
  },
  {
    id: 'sy4l8',
    title: '第 8 课 · 他是个什么样的人',
    subtitle: '外貌与性格的描述',
    pattern: 'He is a + 形容词 + man ／ She has + 形容词 + hair ／ What does he look like?',
    guide: [
      { h: '性格用 be，外貌用 have', b: 'He is kind. 说性格；She has long hair. 说外貌。' },
      { h: 'look like 问长相', b: 'What does he look like? 注意有 does，后面 look 用原形。' }
    ],
    sents: [
      "He is a {1} man. ||| 他是个{1}的人。 ||| 形容词放名词前描述性格。 ||| He|subj=他 · is|verb=是 · a {1} man.|pred=一个{1}的人 ||| @kind~善良,tall young~高个年轻,hard-working~勤奋",
      "She has {1} hair. ||| 她有{1}的头发。 ||| 描述外貌用 have + 形容词 + 名词。 ||| She|subj=她 · has|verb=有 · {1} hair.|obj={1}的头发 ||| @long black~长长的黑,short curly~短短的卷,straight brown~直直棕色",
      "He always {1}. ||| 他总是{1}。 ||| 用习惯动作写出性格。 ||| He|subj=他 · always|adv=总是 · {1}.|verb={1} ||| @helps others~帮助别人,keeps his word~守信用,tells funny stories~讲有趣的故事",
      "What does he look like? ||| 他长什么样？ ||| look like 问外貌，注意用 does。 ||| What|obj=什么 · does|verb=（助动词） · he|subj=他 · look|verb=看起来 · like?|adv=像",
      "I have never met anyone like her. ||| 我没见过像她这样的人。 ||| anyone like her = 像她这样的人。 ||| I|subj=我 · have|verb=已经 · never|adv=从未 · met|verb=见过 · anyone|obj=任何人 · like her.|attr=像她"
    ]
  },
  {
    id: 'sy4l9',
    title: '第 9 课 · 工作和学习',
    subtitle: '说职业、说打算',
    pattern: 'work as a ... ／ have been working for ... ／ plan to ...',
    guide: [
      { h: 'work as 是「当」', b: 'I work as a teacher. as 后面是身份。' },
      { h: 'have been doing 表持续', b: 'I have been working here for three years. 强调一直持续到现在。' }
    ],
    sents: [
      "I work as a {1}. ||| 我做{1}工作。 ||| work as + 职业 = 当…… ||| I|subj=我 · work|verb=工作 · as a {1}.|adv=作为{1} ||| @teacher~老师,driver~司机,nurse~护士",
      "I have been working here for {1}. ||| 我在这儿工作{1}了。 ||| have been doing 表一直持续。 ||| I|subj=我 · have|verb=已经 · been|verb=在 · working|verb=工作 · here|adv=在这儿 · for {1}.|adv={1} ||| @three years~三年,six months~半年,a long time~很久",
      "My job is {1}. ||| 我的工作{1}。 ||| My job is + 形容词，评价工作。 ||| My job|subj=我的工作 · is|verb=是 · {1}.|pred={1} ||| @interesting~有趣,quite busy~挺忙,not easy~不容易",
      "What do you do for a living? ||| 你是做什么工作的？ ||| for a living = 为了谋生，问职业的地道说法。 ||| What|obj=什么 · do|verb=（助动词） · you|subj=你 · do|verb=做 · for a living?|adv=为谋生",
      "I am planning to {1}. ||| 我打算{1}。 ||| plan to + 动词原形表打算。 ||| I|subj=我 · am|verb=是 · planning|verb=打算 · to {1}.|verb={1} ||| @change my job~换工作,study abroad~出国学习,start a business~创业"
    ]
  },
  {
    id: 'sy4l10',
    title: '第 10 课 · 出门旅行',
    subtitle: '订票订房与旅途用语',
    pattern: 'book a ... ／ How long does it take? ／ be close to',
    guide: [
      { h: 'book 是动词「订」', b: 'I would like to book a ticket to Beijing. book 当动词用。' },
      { h: 'take 表花时间', b: 'How long does the trip take? 主语是事情，不是人。' }
    ],
    sents: [
      "I would like to book a {1}. ||| 我想订{1}。 ||| book a ticket / a room = 订票 / 订房。 ||| I|subj=我 · would like|verb=想 · to book|verb=订 · a {1}.|obj={1} ||| @ticket to Beijing~去北京的票,room for two nights~住两晚的房间,seat by the window~靠窗的座位",
      "How long does the trip take? ||| 这趟旅行要多久？ ||| take 表花费时间，主语是 the trip。 ||| How long|adv=多久 · does|verb=（助动词） · the trip|subj=这趟旅行 · take?|verb=花费",
      "We are going to {1} next month. ||| 我们下个月要去{1}。 ||| be going to 表已定的计划。 ||| We|subj=我们 · are|verb=是 · going|verb=打算 · to {1}|verb={1} · next month.|adv=下个月 ||| @visit Yunnan~去云南,fly to Xiamen~飞去厦门,travel around China~周游中国",
      "Do not forget to bring your passport. ||| 别忘了带护照。 ||| forget to do = 忘了要做某事。 ||| Do|verb=（助动词） · not|adv=别 · forget|verb=忘记 · to bring|verb=带 · your passport.|obj=你的护照",
      "The hotel is close to the station. ||| 酒店离车站很近。 ||| be close to = 离……近。 ||| The hotel|subj=酒店 · is|verb=是 · close|pred=近 · to the station.|adv=离车站"
    ]
  }
];

export const COURSE_4: BuiltinBook = buildBook(
  {
    id: 'sy-b4',
    title: '鹿鸣课程 · 第四阶 · 提升 · 表达句',
    short: '鹿鸣 · 第四阶',
    level: 'B1',
    subtitle: '定语从句、条件句、被动、转述、推测、预约、描述人物、工作与旅行',
    desc: 'B1 提升：who / which / that 定语从句、if 条件句、被动语态、间接引语、情态推测、预约与道歉、人物描写、职业与出行。'
  },
  LESSONS
);
