import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第六阶 · 高阶（C1 长难句）
 * 非谓语动词、让步与对比、被动与客观表达、虚拟语气与愿望、强调与倒装，
 * 最后用一段课堂讨论的小对话收口。每课 6 句，全部是完整句。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy6l1',
    title: '第 1 课 · 非谓语动词',
    subtitle: 'doing 作主语 / to do 表目的 / 分词作定语与状语',
    pattern: 'Doing sth. helps ... ／ To do sth., 主句 ／ 名词 + doing ...',
    guide: [
      { h: '动名词作主语，谓语用单数', b: 'Reading every day helps you... 动名词短语作主语看作一件事，谓语动词用单数。' },
      { h: '分词看主语：主动 doing，被动 done', b: 'The boy sitting by the window... 男孩是主动坐，用 sitting；Encouraged by his parents... 他是被鼓励，用过去分词。' }
    ],
    sents: [
      'Reading every day helps you remember new words. ||| 每天阅读帮助你记住新单词。 ||| 动名词 Reading 作主语时，谓语用单数 helps。 ||| Reading|subj=阅读 · every day|adv=每天 · helps|verb=帮助 · you|obj=你 · remember|verb=记住 · new words.|obj=新单词',
      'To improve your English, you should read more books. ||| 为了提高英语水平，你应该多读书。 ||| 不定式 To improve 放在句首表示目的。 ||| To improve|adv=为了提高 · your English,|obj=你的英语， · you|subj=你 · should read|verb=应该读 · more books.|obj=更多的书',
      'Having finished his homework, he went out to play. ||| 做完作业后，他出去玩了。 ||| 完成式分句表示动作先于主句发生，主语必须和主句一致。 ||| Having finished|adv=做完……之后 · his homework,|obj=他的作业， · he|subj=他 · went out|verb=出去 · to play.|adv=玩',
      'The teacher asked us to hand in the report on time. ||| 老师要求我们按时交报告。 ||| ask sb. to do sth. = 要求某人做某事。 ||| The teacher|subj=老师 · asked|verb=要求 · us|obj=我们 · to hand in|comp=交上 · the report|obj=报告 · on time.|adv=按时',
      'The boy sitting by the window is my cousin. ||| 坐在窗边的那个男孩是我的表弟。 ||| 现在分词短语 sitting... 作后置定语，相当于 who is sitting。 ||| The boy|subj=那个男孩 · sitting by the window|attr=坐在窗边 · is|verb=是 · my cousin.|pred=我的表弟',
      'Encouraged by his parents, he tried again. ||| 在父母的鼓励下，他又试了一次。 ||| 过去分词 Encouraged 表被动，作状语。 ||| Encouraged|adv=被鼓励 · by his parents,|adv=被他的父母， · he|subj=他 · tried|verb=尝试 · again.|adv=又'
    ]
  },
  {
    id: 'sy6l2',
    title: '第 2 课 · 让步与对比',
    subtitle: 'although / while / even if / not as ... as / the more ..., the better ...',
    pattern: 'Although + 从句, 主句 ／ The + 比较级 ..., the + 比较级 ...',
    guide: [
      { h: 'although 和 but 不同时出现', b: 'Although he is young, he knows a lot. 中文可以说「虽然……但是……」，英文只能留一个连接词。' },
      { h: '越……越……的固定语序', b: 'The more you practice, the better you will speak. 两个分句都用 the + 比较级开头。' }
    ],
    sents: [
      'Although he is young, he knows a lot about science. ||| 虽然他年纪小，但他懂很多科学知识。 ||| although 引导让步状语从句，主句里不能再加 but。 ||| Although|conn=虽然 · he|subj=他 · is|verb=是 · young,|pred=年幼 · he|subj=他 · knows|verb=知道 · a lot|obj=很多 · about science.|adv=关于科学',
      'While I understand your point, I still disagree with you. ||| 虽然我理解你的观点，但我仍然不同意你。 ||| while 放在句首也可以表示「虽然」，语气比 although 轻。 ||| While|conn=虽然 · I|subj=我 · understand|verb=理解 · your point,|obj=你的观点， · I|subj=我 · still|adv=仍然 · disagree|verb=不同意 · with you.|adv=你',
      'He is not as careful as his sister. ||| 他不如他姐姐细心。 ||| 同级比较的否定式：not as + 形容词 + as。 ||| He|subj=他 · is|verb=是 · not|adv=不 · as careful|pred=一样细心 · as his sister.|adv=像他姐姐',
      'The more you practice, the better you will speak. ||| 你练得越多，说得就越好。 ||| the + 比较级, the + 比较级 = 越……越…… ||| The more|adv=越…… · you|subj=你 · practice,|verb=练习， · the better|adv=越好 · you|subj=你 · will speak.|verb=会说',
      'Unlike his brother, Tom enjoys quiet evenings at home. ||| 和他哥哥不同，汤姆喜欢在家安静地度过夜晚。 ||| unlike = 不像……，是介词，放在句首作对比。 ||| Unlike|adv=不像 · his brother,|obj=他的哥哥， · Tom|subj=汤姆 · enjoys|verb=喜欢 · quiet evenings|obj=安静的夜晚 · at home.|adv=在家',
      'Even if it takes a long time, the work is worth doing. ||| 即使要花很长时间，这份工作也值得做。 ||| even if = 即使；be worth doing = 值得做。 ||| Even if|conn=即使 · it|subj=它 · takes|verb=花费 · a long time,|obj=很长时间， · the work|subj=这份工作 · is|verb=是 · worth doing.|pred=值得做的'
    ]
  },
  {
    id: 'sy6l3',
    title: '第 3 课 · 被动与客观表达',
    subtitle: 'is spoken / was built / is being cleaned / has been solved / It is said that ...',
    pattern: 'be + 过去分词 (+ by ...) ／ It is said that + 从句',
    guide: [
      { h: '时态跟着 be 变，过去分词不变', b: 'is spoken（现在）、was built（过去）、is being cleaned（进行）、has been solved（完成）——变的是 be，实义动词始终是过去分词。' },
      { h: 'It is said that ... 是客观说法', b: '据说、据报道、人们认为：It is said / reported / believed that + 从句，避免直接说是谁说的。' }
    ],
    sents: [
      'English is spoken all over the world. ||| 全世界都在说英语。 ||| 一般现在时被动语态：is + 过去分词。 ||| English|subj=英语 · is spoken|verb=被说 · all over the world.|adv=全世界',
      'This bridge was built more than a hundred years ago. ||| 这座桥是一百多年前建的。 ||| 一般过去时被动：was / were + 过去分词。 ||| This bridge|subj=这座桥 · was built|verb=被建造 · more than a hundred years ago.|adv=一百多年前',
      'The classroom is being cleaned by the students. ||| 教室正在被学生们打扫。 ||| 现在进行时被动：is / are being + 过去分词。 ||| The classroom|subj=教室 · is being cleaned|verb=正在被打扫 · by the students.|adv=被学生们',
      'The problem has already been solved. ||| 这个问题已经被解决了。 ||| 现在完成时被动：has / have been + 过去分词。 ||| The problem|subj=这个问题 · has|verb=（助动词） · already|adv=已经 · been solved.|verb=被解决',
      'It is said that the old tree is over five hundred years old. ||| 据说这棵古树有五百多年的历史。 ||| It is said that... = 据说……，是常见的客观表达。 ||| It|subj=（形式主语） · is said|verb=据说 · that|conn=（引导词） · the old tree|subj=这棵古树 · is|verb=是 · over five hundred years old.|pred=五百多岁',
      'The meeting will be held in the school hall next Friday. ||| 会议将于下周五在学校礼堂举行。 ||| 一般将来时被动：will be + 过去分词。 ||| The meeting|subj=会议 · will be held|verb=将被举行 · in the school hall|adv=在学校礼堂 · next Friday.|adv=下周五'
    ]
  },
  {
    id: 'sy6l4',
    title: '第 4 课 · 虚拟语气与愿望',
    subtitle: 'If I were you / I wish I could / If ... had done, would have done / would rather do than do',
    pattern: 'If + 过去时, 主语 + would do ／ If + had done, 主语 + would have done ／ wish + 过去时',
    guide: [
      { h: '与现在相反用过去时，与过去相反用过去完成时', b: 'If I were you, I would... 说的是现在；If she had left earlier, she would not have missed the train. 说的是过去。' },
      { h: 'suggest / important 后的 should 可省', b: 'He suggested that we (should) start early. 表示建议、要求、重要性的从句里，动词用 (should) + 动词原形。' }
    ],
    sents: [
      'If I were you, I would accept the offer. ||| 如果我是你，我会接受这个提议。 ||| 与现在事实相反，be 动词一律用 were。 ||| If|conn=如果 · I|subj=我 · were|verb=是 · you,|pred=你， · I|subj=我 · would accept|verb=会接受 · the offer.|obj=这个提议',
      'I wish I could speak English as well as you. ||| 我希望我能像你一样说一口好英语。 ||| wish 后的从句用过去式，表示与现在相反的愿望。 ||| I|subj=我 · wish|verb=希望 · I|subj=我 · could speak|verb=能说 · English|obj=英语 · as well as|adv=和……一样好 · you.|obj=你',
      'If she had left earlier, she would not have missed the train. ||| 如果她早点出发，就不会错过火车了。 ||| 与过去事实相反：从句用 had done，主句用 would have done。 ||| If|conn=如果 · she|subj=她 · had left|verb=已经出发 · earlier,|adv=更早， · she|subj=她 · would not have missed|verb=就不会错过 · the train.|obj=火车',
      'It is important that everyone should follow the rules. ||| 每个人都遵守规则是很重要的。 ||| It is important that ... (should) do 表示「该做某事」。 ||| It|subj=（形式主语） · is|verb=是 · important|pred=重要的 · that|conn=（引导词） · everyone|subj=每个人 · should follow|verb=应该遵守 · the rules.|obj=规则',
      'I would rather stay at home than go out in such weather. ||| 这种天气我宁愿待在家里也不愿出去。 ||| would rather do A than do B = 宁愿做 A 也不愿做 B。 ||| I|subj=我 · would rather stay|verb=宁愿待 · at home|adv=在家 · than|conn=而不愿 · go out|verb=出去 · in such weather.|adv=在这样的天气里',
      'He suggested that we should start the meeting early. ||| 他建议我们早点开始会议。 ||| suggest 后的从句常用 should + 动词原形，should 可以省掉。 ||| He|subj=他 · suggested|verb=建议 · that|conn=（引导词） · we|subj=我们 · should start|verb=应该开始 · the meeting|obj=会议 · early.|adv=提前'
    ]
  },
  {
    id: 'sy6l5',
    title: '第 5 课 · 强调与倒装',
    subtitle: 'It is ... that ... / Never have I ... / Only in this way can we ... / Not only does ...',
    pattern: 'It is / was + 被强调部分 + that / who + 其余 ／ 否定词或 Only 放句首 → 部分倒装',
    guide: [
      { h: '强调句去掉 It is ... that 后仍是完整句', b: 'It was Tom who broke the window yesterday. 去掉 It was ... who 剩下 Tom broke the window yesterday，说明强调句成立。' },
      { h: '否定词、Only + 状语放句首要倒装', b: 'Never have I seen...；Only in this way can we solve... 把助动词或情态动词提到主语前面。' }
    ],
    sents: [
      'It was Tom who broke the window yesterday. ||| 昨天打破窗户的正是汤姆。 ||| 强调句型：It is / was + 被强调部分 + that / who + 其余部分。 ||| It|subj=（强调句型） · was|verb=是 · Tom|pred=汤姆 · who|conn=（强调句连接词） · broke|verb=打破了 · the window|obj=窗户 · yesterday.|adv=昨天',
      "It is the teacher's encouragement that makes me confident. ||| 正是老师的鼓励让我变得自信。 ||| 强调主语时，后面的动词与强调的部分保持一致。 ||| It|subj=（强调句型） · is|verb=是 · the teacher's encouragement|pred=老师的鼓励 · that|conn=（强调句连接词） · makes|verb=让 · me|obj=我 · confident.|comp=自信",
      'Never have I seen such a beautiful sunset. ||| 我从未见过如此美丽的日落。 ||| 否定词 Never 放句首，句子用部分倒装：have I seen。 ||| Never|adv=从不 · have|verb=（助动词） · I|subj=我 · seen|verb=见过 · such a beautiful sunset.|obj=如此美丽的日落',
      'There are many reasons why people choose to live in cities. ||| 人们选择住在城市有很多原因。 ||| There be 句型里 be 的单复数由后面的名词决定。 ||| There|excl=（引导词） · are|verb=有 · many reasons|subj=很多原因 · why|conn=（关系副词） · people|subj=人们 · choose|verb=选择 · to live|verb=住 · in cities.|adv=在城市',
      'Only in this way can we solve the problem on time. ||| 只有这样我们才能按时解决问题。 ||| Only + 状语放句首，主句用部分倒装：can we solve。 ||| Only|adv=只有 · in this way|adv=这样 · can|verb=（情态动词） · we|subj=我们 · solve|verb=解决 · the problem|obj=问题 · on time.|adv=按时',
      'Not only does reading widen our minds, but it also improves our writing. ||| 阅读不仅开阔我们的视野，还提高我们的写作能力。 ||| Not only 放句首时，前一个分句倒装：does reading widen... ||| Not only|conn=不仅 · does|verb=（助动词） · reading|subj=阅读 · widen|verb=开阔 · our minds,|obj=我们的视野， · but|conn=而且 · it|subj=它 · also|adv=也 · improves|verb=提高 · our writing.|obj=我们的写作'
    ]
  },
  {
    id: 'sy6l6',
    title: '第 6 课 · 小对话：一次课堂讨论',
    subtitle: '把强调、倒装、形式宾语与非谓语放进一段真实的课堂对话',
    pattern: 'What do you think of ...? ／ I found it so ... that ... ／ Which part do you like best?',
    guide: [
      { h: 'find + it + 形容词 + that 从句', b: 'I found it so inspiring that I read it twice. it 是形式宾语，真正的宾语是后面的 that 从句。' },
      { h: '给建议：ask sb. to do sth.', b: 'Our teacher asked us to write a book report. 老师要求我们写一篇读书报告。' }
    ],
    sents: [
      'What do you think of the book we read last week? ||| 你觉得我们上周读的那本书怎么样？ ||| What do you think of... = 你觉得……怎么样？ ||| What|obj=什么 · do|verb=（助动词） · you|subj=你 · think of|verb=觉得 · the book|obj=那本书 · we|subj=我们 · read|verb=读了 · last week?|adv=上周',
      'I found it so inspiring that I read it twice. ||| 我觉得它太鼓舞人心了，我读了两遍。 ||| find + it + 形容词 + that 从句，it 是形式宾语。 ||| I|subj=我 · found|verb=觉得 · it|obj=它 · so inspiring|comp=如此鼓舞人心 · that|conn=以至于 · I|subj=我 · read|verb=读了 · it|obj=它 · twice.|adv=两遍',
      'Which part do you like best? ||| 你最喜欢哪一部分？ ||| which part 提问「哪一部分」，best 表示最喜欢。 ||| Which part|obj=哪一部分 · do|verb=（助动词） · you|subj=你 · like|verb=喜欢 · best?|adv=最',
      'I like the ending best, because it gives readers hope. ||| 我最喜欢结尾，因为它给读者希望。 ||| because 引导原因；give sb. sth. = 给某人某物。 ||| I|subj=我 · like|verb=喜欢 · the ending|obj=结尾 · best,|adv=最， · because|conn=因为 · it|subj=它 · gives|verb=给 · readers|obj=读者 · hope.|obj=希望',
      'Our teacher asked us to write a book report. ||| 老师让我们写一篇读书报告。 ||| ask sb. to do sth.：让某人做某事。 ||| Our teacher|subj=我们的老师 · asked|verb=让 · us|obj=我们 · to write|comp=写 · a book report.|obj=一篇读书报告',
      'I am going to finish it before Friday. ||| 我打算在周五之前写完。 ||| be going to 表计划；before 后面接时间，主句常用将来时。 ||| I|subj=我 · am|verb=（助动词） · going to finish|verb=打算写完 · it|obj=它 · before Friday.|adv=在周五之前'
    ]
  }
];

export const COURSE_6: BuiltinBook = buildBook(
  {
    id: 'sy-b6',
    title: '鹿鸣课程 · 第六阶 · 高阶 · 长难句',
    short: '鹿鸣 · 第六阶',
    level: 'C1',
    subtitle: '非谓语、让步、被动、虚拟、强调与倒装',
    desc: 'C1 高阶：从会写复合句到会写长难句——非谓语动词、让步与对比、被动与客观表达、虚拟语气、强调句与倒装，最后一课在一段课堂讨论里把它们用起来。'
  },
  LESSONS
);
