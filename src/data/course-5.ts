import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第五册 · 复合句（B2 进阶）
 * 虚拟语气、让步与转折、强调与倒装、非谓语、名词性从句、地道衔接语。
 * 每课 11~14 句：核心结构配 3~4 个同型变体，让复杂句式连着说顺。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy5l1',
    title: '第 1 课 · 如果当初……',
    subtitle: '虚拟语气：与现在、过去相反，以及 wish',
    pattern: 'If + 过去时, would + 原形 ／ should have done ／ wish + 过去时',
    guide: [
      { h: '与现在相反', b: 'If I had more time, I would travel more. 从句用过去时，主句 would + 原形。' },
      { h: '本该做而没做', b: 'You should have told me earlier. should have + 过去分词，带遗憾。' }
    ],
    sents: [
      "If I had more time, I would {1}. ||| 如果我有多一点时间，我会{1}。 ||| 与现在事实相反：if 过去时，主句 would + 原形。 ||| If|conn=如果 · I|subj=我 · had|verb=有 · more time,|obj=更多时间 · I|subj=我 · would|verb=会 · {1}.|verb={1} ||| @learn the guitar~学吉他,travel more~多去旅行,read more books~多读书",
      "I wish I {1}. ||| 我真希望我{1}。 ||| wish + 过去时，表示现在做不到的愿望。 ||| I|subj=我 · wish|verb=希望 · I|subj=我 · {1}.|verb={1} ||| @could fly~会飞,knew the answer~知道答案,lived by the sea~住在海边",
      "She would have {1} if she had known. ||| 如果她早知道，她就会{1}。 ||| 与过去相反：would have + 过去分词。 ||| She|subj=她 · would|verb=会 · have|verb=已经 · {1}|verb={1} · if|conn=如果 · she|subj=她 · had|verb=已经 · known.|verb=知道 ||| @come~来,helped us~帮我们,told me~告诉我",
      "You should have told me earlier. ||| 你本该早点告诉我。 ||| should have done 表「本来应该做而没做」。 ||| You|subj=你 · should|verb=应该 · have|verb=已经 · told|verb=告诉 · me|obj=我 · earlier.|adv=更早",
      "It is time we went home. ||| 我们该回家了。 ||| It is time + 过去时，表「早该做了」。 ||| It|subj=这 · is|verb=是 · time|pred=时间 · we|subj=我们 · went|verb=去 · home.|adv=回家"
    ]
  },
  {
    id: 'sy5l2',
    title: '第 2 课 · 虽然……但是……',
    subtitle: '让步与转折：although / however / while / in spite of',
    pattern: 'Although + 句子, 主句（不加 but） ／ However, ... ／ in spite of + 名词',
    guide: [
      { h: 'although 后面不加 but', b: 'Although it was raining, we still went out. 中文会说「虽然……但是」，英文只能二选一。' },
      { h: 'in spite of 接名词', b: 'In spite of the rain ... 后面跟名词，不跟完整句子。' }
    ],
    sents: [
      "Although it was {1}, we still went out. ||| 虽然{1}，我们还是出门了。 ||| although 引导让步从句，主句不再加 but。 ||| Although|conn=虽然 · it|subj=天 · was|verb=是 · {1},|pred={1} · we|subj=我们 · still|adv=还是 · went out.|verb=出门 ||| @raining~下雨,cold~冷,late~晚了",
      "He is rich, but he is not happy. ||| 他很有钱，但他不快乐。 ||| but 连接两个相反的句子。 ||| He|subj=他 · is|verb=是 · rich,|pred=有钱 · but|conn=但是 · he|subj=他 · is|verb=是 · not|adv=不 · happy.|pred=快乐",
      "However, we decided to {1}. ||| 不过，我们决定{1}。 ||| However 放句首，后面加逗号。 ||| However,|adv=不过 · we|subj=我们 · decided|verb=决定 · to {1}.|verb={1} ||| @wait~等一等,try again~再试一次,stay longer~多待一阵",
      "While I was {1}, she was cooking. ||| 我在{1}的时候，她在做饭。 ||| while 表两个动作同时进行。 ||| While|conn=当……时 · I|subj=我 · was|verb=正在 · {1},|verb={1} · she|subj=她 · was|verb=正在 · cooking.|verb=做饭 ||| @reading~看书,studying~学习,cleaning~打扫",
      "Even though it is hard, I will not give up. ||| 就算很难，我也不会放弃。 ||| even though 比 although 语气更强。 ||| Even though|conn=就算 · it|subj=它 · is|verb=是 · hard,|pred=难 · I|subj=我 · will|verb=会 · not|adv=不 · give up.|verb=放弃",
      "In spite of the rain, they kept playing. ||| 尽管下雨，他们还在继续打球。 ||| in spite of + 名词。 ||| In spite of|conn=尽管 · the rain,|obj=下雨 · they|subj=他们 · kept|verb=继续 · playing.|verb=打球"
    ]
  },
  {
    id: 'sy5l3',
    title: '第 3 课 · 强调与倒装',
    subtitle: 'It is ... that ／ Never have I ... ／ Only then did I ...',
    pattern: '强调句与否定词提前的倒装',
    guide: [
      { h: '强调句骨架', b: 'It is + 被强调部分 + that + 其余部分：It is practice that matters most.' },
      { h: '否定词提前要倒装', b: 'Never have I seen ...、Only then did I realise ...，后面接助动词 + 主语。' }
    ],
    sents: [
      "It is {1} that matters most. ||| 最重要的是{1}。 ||| It is ... that ... 是强调句式。 ||| It|subj=这 · is|verb=是 · {1}|pred={1} · that|conn=（强调） · matters|verb=重要 · most.|adv=最 ||| @practice~练习,attitude~态度,patience~耐心",
      "Never have I {1}. ||| 我从未{1}。 ||| 否定词放句首，主句倒装：Never have I ... ||| Never|adv=从未 · have|verb=已经 · I|subj=我 · {1}.|verb={1} ||| @seen such a view~见过这样的景色,met such a person~遇到这样的人,been so moved~这么感动",
      "Only then did I {1}. ||| 直到那时我才{1}。 ||| Only then 放句首，后面用 did + 原形。 ||| Only then|adv=直到那时 · did|verb=（助动词） · I|subj=我 · {1}.|verb={1} ||| @realise the truth~明白真相,understand him~理解他,find the answer~找到答案",
      "Not only did he {1}, but he also helped others. ||| 他不仅{1}，还帮助了别人。 ||| Not only ... but also ... 前半句倒装。 ||| Not only|adv=不仅 · did|verb=（助动词） · he|subj=他 · {1},|verb={1} · but|conn=而且 · he|subj=他 · also|adv=也 · helped|verb=帮助 · others.|obj=别人 ||| @finish his work~完成工作,win the prize~获奖,keep his promise~守信",
      "What I need is just a little more time. ||| 我需要的只是再多一点时间。 ||| What 引导主语从句，后面用 is。 ||| What|subj=……的东西 · I|subj=我 · need|verb=需要 · is|verb=是 · just|adv=只是 · a little more time.|pred=再多一点时间"
    ]
  },
  {
    id: 'sy5l4',
    title: '第 4 课 · 站在那儿的人',
    subtitle: '非谓语：doing / done / to do',
    pattern: 'doing 做定语或状语 ／ done 表被动完成 ／ to do 表要做',
    guide: [
      { h: 'doing 主动、进行', b: 'The man standing there is my teacher. 站着的是主动动作。' },
      { h: 'done 被动、完成', b: 'The book written last year sold well. 书是「被写的」。' }
    ],
    sents: [
      "The {1} standing there is my teacher. ||| 站在那儿的{1}是我的老师。 ||| doing 短语做定语，修饰前面的名词。 ||| The {1}|subj=这个{1} · standing|verb=站 · there|adv=在那儿 · is|verb=是 · my teacher.|pred=我的老师 ||| @man~男人,woman~女人,boy~男孩",
      "The book {1} last year sold well. ||| 去年{1}的那本书卖得很好。 ||| done 表被动完成的动作，做定语。 ||| The book|subj=那本书 · {1}|attr={1} · last year|adv=去年 · sold|verb=卖 · well.|adv=好 ||| @written~写的,published~出版的,translated~翻译的",
      "I have a lot of work to {1}. ||| 我有很多工作要{1}。 ||| to do 做定语，表「要做的」。 ||| I|subj=我 · have|verb=有 · a lot of work|obj=很多工作 · to {1}.|attr=要{1} ||| @do~做,finish~完成,hand in~交",
      "{1} the news, she began to cry. ||| {1}这个消息，她开始哭。 ||| doing 短语做状语，表时间或原因。 ||| {1}|adv={1} · the news,|obj=这个消息 · she|subj=她 · began|verb=开始 · to cry.|verb=哭 ||| @Hearing~听到,Reading~读到",
      "He stood there, {1}. ||| 他站在那儿，{1}。 ||| doing 表伴随状态。 ||| He|subj=他 · stood|verb=站 · there,|adv=在那儿 · {1}.|adv={1} ||| @looking at the sky~看着天空,saying nothing~什么也没说,holding a book~拿着一本书"
    ]
  },
  {
    id: 'sy5l5',
    title: '第 5 课 · 我认为……是否……',
    subtitle: '名词性从句：that / whether / what / how',
    pattern: 'that 引导宾语从句 ／ whether 表是否 ／ What ... is ...',
    guide: [
      { h: 'whether 表「是否」', b: 'I do not know whether he will come. 不肯定时用 whether。' },
      { h: 'What 从句当主语', b: 'What matters is how you face difficulties. What 相当于「……的东西」。' }
    ],
    sents: [
      "I think that {1} is important. ||| 我认为{1}很重要。 ||| that 引导宾语从句，口语可省略。 ||| I|subj=我 · think|verb=认为 · that|conn=（连接） · {1}|subj={1} · is|verb=是 · important.|pred=重要 ||| @reading aloud~大声朗读,keeping a habit~保持习惯,asking questions~提问",
      "Whether we {1} depends on the weather. ||| 我们是否{1}取决于天气。 ||| whether 引导主语从句，表「是否」。 ||| Whether|conn=是否 · we|subj=我们 · {1}|verb={1} · depends|verb=取决于 · on the weather.|adv=天气 ||| @go out~出门,have the match~比赛,climb the hill~爬山",
      "That is why I {1}. ||| 这就是我{1}的原因。 ||| That is why + 结果句。 ||| That|subj=这 · is|verb=是 · why|conn=为什么 · I|subj=我 · {1}.|verb={1} ||| @came early~来得很早,said nothing~什么也没说,kept trying~一直努力",
      "What matters is how you {1}. ||| 重要的是你{1}。 ||| What 引导主语从句；how 引导表语从句。 ||| What|subj=……的东西 · matters|verb=重要 · is|verb=是 · how|conn=怎么 · you|subj=你 · {1}.|verb={1} ||| @face difficulties~面对困难,use your time~利用时间,treat people~对待别人",
      "I do not know whether he will come. ||| 我不知道他会不会来。 ||| 不确定的「会不会」用 whether。 ||| I|subj=我 · do|verb=（助动词） · not|adv=不 · know|verb=知道 · whether|conn=是否 · he|subj=他 · will|verb=会 · come.|verb=来"
    ]
  },
  {
    id: 'sy5l6',
    title: '第 6 课 · 老实说、顺便说',
    subtitle: '地道衔接语与口头表达',
    pattern: 'To be honest / As a matter of fact / By the way / It depends on ...',
    guide: [
      { h: '三个换话题开头', b: 'By the way 顺便说、As a matter of fact 事实上、To be honest 老实说。' },
      { h: 'It depends on 不把话说死', b: 'It depends on the weather. 是最自然的「要看情况」。' }
    ],
    sents: [
      "As a matter of fact, I {1}. ||| 事实上，我{1}。 ||| As a matter of fact 比 in fact 更口语。 ||| As a matter of fact,|adv=事实上 · I|subj=我 · {1}.|verb={1} ||| @agree with you~同意你,have seen it~已经看过,knew about it~知道这事",
      "By the way, {1}. ||| 顺便说一下，{1}。 ||| By the way 用来切换话题。 ||| By the way,|adv=顺便说一下 · {1}.|subj={1} ||| @the meeting is at three~会议三点开,I moved house last week~我上周搬家了,did you get my message~你收到我消息了吗",
      "On the other hand, it is not cheap. ||| 另一方面，它也不便宜。 ||| on the other hand 承接相反的一面。 ||| On the other hand,|adv=另一方面 · it|subj=它 · is|verb=是 · not|adv=不 · cheap.|pred=便宜",
      "To be honest, I {1}. ||| 老实说，我{1}。 ||| To be honest 开头，语气更真诚。 ||| To be honest,|adv=老实说 · I|subj=我 · {1}.|verb={1} ||| @do not like it~不喜欢它,am not sure~不确定,prefer tea~更喜欢茶",
      "It depends on {1}. ||| 这取决于{1}。 ||| depend on + 名词 = 取决于。 ||| It|subj=这 · depends|verb=取决于 · on {1}.|adv=在{1} ||| @the weather~天气,your choice~你的选择,the time~时间",
      "Let me put it another way. ||| 我换个说法。 ||| put it another way = 换个说法。 ||| Let|verb=让 · me|obj=我 · put|verb=说 · it|obj=它 · another way.|adv=换个方式"
    ]
  }
];

export const COURSE_5: BuiltinBook = buildBook(
  {
    id: 'sy-b5',
    title: '鹿鸣课程 · 第五阶 · 复合句',
    short: '鹿鸣 · 第五阶',
    level: 'B2',
    subtitle: '虚拟、让步、强调倒装、非谓语、名词性从句、地道衔接',
    desc: 'B2 复合句：虚拟语气与 wish、although / however / in spite of、强调句与倒装、doing / done / to do、名词性从句与口头衔接语。'
  },
  LESSONS
);
