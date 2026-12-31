import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第三册 · 交流句（A2 进阶）
 * 过去时讲故事、假期、将来计划、比较级、打电话、看病、邀请，最后用「周末计划」小对话收口。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy3l1',
    title: '第 1 课 · 昨天我做了什么',
    subtitle: '一般过去时：visited / went / told / did not',
    pattern: '主语 + 动词过去式 ／ did not + 动词原形 ／ Did you ...?',
    guide: [
      { h: '过去时动词要变形', b: '规则动词加 -ed（visited），不规则动词单独记：go → went、fly → flew、tell → told、have → had。' },
      { h: '否定和问句交给 did', b: 'did not（didn\u0027t）和 Did ...? 后面的动词要还原成原形：did not finish、Where did you go?' }
    ],
    sents: [
      "Yesterday I visited my grandparents. ||| 昨天我去看望了爷爷奶奶。 ||| 过去发生的事用动词过去式：visit → visited。 ||| Yesterday|adv=昨天 · I|subj=我 · visited|verb=看望 · my grandparents.|obj=我的爷爷奶奶",
      "We went to the park and flew kites. ||| 我们去了公园放风筝。 ||| go → went，fly → flew，不规则动词要背熟。 ||| We|subj=我们 · went|verb=去 · to the park|adv=到公园 · and|conn=并且 · flew|verb=放 · kites.|obj=风筝",
      "My grandpa told me an interesting story. ||| 我爷爷给我讲了一个有趣的故事。 ||| tell → told；tell sb. sth. = 给某人讲某事。 ||| My grandpa|subj=我爷爷 · told|verb=讲 · me|obj=我 · an interesting story.|obj=一个有趣的故事",
      "I did not finish my homework until nine. ||| 我直到九点才写完作业。 ||| not ... until = 直到……才。 ||| I|subj=我 · did|verb=（助动词） · not|adv=不 · finish|verb=完成 · my homework|obj=我的作业 · until nine.|adv=直到九点",
      "Where did you go last Sunday? ||| 上周日你去哪儿了？ ||| 过去时的问句：Where did you + 动词原形? ||| Where|adv=哪里 · did|verb=（助动词） · you|subj=你 · go|verb=去 · last Sunday?|adv=上周日",
      "We had a wonderful time together. ||| 我们一起度过了一段美好的时光。 ||| have a good / wonderful time = 玩得开心，过去式 had。 ||| We|subj=我们 · had|verb=有 · a wonderful time|obj=一段美好的时光 · together.|adv=一起"
    ]
  },
  {
    id: 'sy3l2',
    title: '第 2 课 · 我的假期',
    subtitle: '用过去时讲一次旅行：stayed / swam / took',
    pattern: '主语 + 动词过去式 + 地点 + for + 时间段',
    guide: [
      { h: 'for + 时间段', b: 'We stayed there for five days. 里的 for five days 表示持续了五天。' },
      { h: '过去的状态用 was / were', b: 'The sea was blue. / The beaches were clean.：描述当时的样子，不用 is / are。' }
    ],
    sents: [
      "Last summer I went to Qingdao with my family. ||| 去年夏天我和家人去了青岛。 ||| go to + 地方；with my family 表同伴。 ||| Last summer|adv=去年夏天 · I|subj=我 · went|verb=去 · to Qingdao|adv=到青岛 · with my family.|adv=和家人一起",
      "We stayed there for five days. ||| 我们在那儿待了五天。 ||| for + 时间段 = 持续多久。 ||| We|subj=我们 · stayed|verb=待 · there|adv=在那儿 · for five days.|adv=五天",
      "The sea was blue and the beach was clean. ||| 大海是蓝的，沙滩很干净。 ||| 描述过去的样子用 was。 ||| The sea|subj=大海 · was|verb=是 · blue|pred=蓝色的 · and|conn=而且 · the beach|subj=沙滩 · was|verb=是 · clean.|pred=干净的",
      "We swam in the sea every afternoon. ||| 我们每天下午都在海里游泳。 ||| swim → swam；in the sea = 在海里。 ||| We|subj=我们 · swam|verb=游泳 · in the sea|adv=在海里 · every afternoon.|adv=每天下午",
      "I took a lot of photos. ||| 我拍了很多照片。 ||| take photos = 拍照；a lot of = 很多。 ||| I|subj=我 · took|verb=拍 · a lot of photos.|obj=很多照片",
      "It was the best holiday of my life. ||| 那是我一生中最棒的一次假期。 ||| the best + 名词 + of my life = 我一生中最……的。 ||| It|subj=那 · was|verb=是 · the best holiday|pred=最棒的假期 · of my life.|attr=我一生中的"
    ]
  },
  {
    id: 'sy3l3',
    title: '第 3 课 · 我的计划',
    subtitle: '将来时：be going to / will 与 when 从句',
    pattern: 'be going to + 动词 ／ will + 动词原形 ／ when + 一般现在时',
    guide: [
      { h: '打算用 going to，决定用 will', b: '事先想好的计划用 be going to：I am going to visit the museum.；说话时临时决定用 will。' },
      { h: '主将从现', b: 'I will call you when I arrive. 主句用将来时，when 引导的从句用一般现在时表将来。' }
    ],
    sents: [
      "I am going to visit the museum this weekend. ||| 这个周末我打算去参观博物馆。 ||| be going to + 动词原形 = 打算做。 ||| I|subj=我 · am going to|verb=打算 · visit|verb=参观 · the museum|obj=博物馆 · this weekend.|adv=这个周末",
      "We will have an English test next week. ||| 下周我们要考英语。 ||| will + 动词原形表将来。 ||| We|subj=我们 · will|verb=将 · have|verb=有 · an English test|obj=一次英语考试 · next week.|adv=下周",
      "What are you going to do after class? ||| 下课后你打算做什么？ ||| 问打算：What are you going to + 动词原形? ||| What|obj=什么 · are|verb=（助动词） · you|subj=你 · going to|verb=打算 · do|verb=做 · after class?|adv=下课后",
      "I plan to learn to swim this summer. ||| 今年夏天我计划学游泳。 ||| plan to + 动词原形 = 计划做…… ||| I|subj=我 · plan|verb=计划 · to learn|obj=学 · to swim|obj=游泳 · this summer.|adv=今年夏天",
      "Will you come to my birthday party? ||| 你会来我的生日聚会吗？ ||| 把 will 提到句首，就变成将来的问句。 ||| Will|verb=将 · you|subj=你 · come|verb=来 · to my birthday party?|adv=到我的生日聚会",
      "I will call you when I arrive. ||| 我到了就给你打电话。 ||| 主句将来时，when 从句用一般现在时表将来。 ||| I|subj=我 · will|verb=会 · call|verb=打给 · you|obj=你 · when I arrive.|adv=当我到达时"
    ]
  },
  {
    id: 'sy3l4',
    title: '第 4 课 · 比较',
    subtitle: '比较级与最高级：taller / busier / the most interesting',
    pattern: 'A + 动词 + 比较级 + than + B ／ the + 最高级 + of / in ...',
    guide: [
      { h: '短词加 -er，长词用 more', b: 'tall → taller、busy → busier；useful、interesting 这类长词前面加 more / most。' },
      { h: 'as ... as 一样', b: 'Her bike is as new as mine. = 她的车和我的一样新，中间用原级。' }
    ],
    sents: [
      "My brother is taller than me. ||| 我哥哥比我高。 ||| 比较级 taller + than。 ||| My brother|subj=我哥哥 · is|verb=是 · taller|pred=更高 · than me.|adv=比我",
      "This street is busier than that one. ||| 这条街比那条更热闹。 ||| 辅音字母 + y 结尾，变 y 为 i 再加 -er：busy → busier。 ||| This street|subj=这条街 · is|verb=是 · busier|pred=更繁忙 · than that one.|adv=比那条",
      "Which subject do you think is the most interesting? ||| 你觉得哪门学科最有趣？ ||| the most + 形容词 = 最……（多音节词用 most）。 ||| Which subject|subj=哪门学科 · do|verb=（助动词） · you|subj=你 · think|verb=认为 · is|verb=是 · the most interesting?|pred=最有趣的",
      "English is more useful than I thought. ||| 英语比我想象的更有用。 ||| useful 的比较级是 more useful，不在词尾加 -er。 ||| English|subj=英语 · is|verb=是 · more useful|pred=更有用 · than I thought.|adv=比我想的",
      "Today is the coldest day of the year. ||| 今天是今年最冷的一天。 ||| the + 最高级 + of the year = 一年中最……的。 ||| Today|subj=今天 · is|verb=是 · the coldest day|pred=最冷的一天 · of the year.|attr=一年中的",
      "Her bike is as new as mine. ||| 她的自行车和我的一样新。 ||| as + 形容词原级 + as = 和……一样…… ||| Her bike|subj=她的自行车 · is|verb=是 · as new|pred=一样新 · as mine.|adv=和我的"
    ]
  },
  {
    id: 'sy3l5',
    title: '第 5 课 · 打电话',
    subtitle: '电话用语：this is ... speaking / hold on / take a message',
    pattern: 'This is ... speaking. ／ Could I speak to ...? ／ tell sb. to do sth.',
    guide: [
      { h: '电话里不说 I am', b: '自我介绍说 This is Lucy speaking.；请人接听说 Could I speak to Tom?' },
      { h: '留言与回电', b: 'take a message 记留言；tell him to call me back 让他给我回电话，用的是 tell sb. to do sth.' }
    ],
    sents: [
      "Hello, this is Lucy speaking. ||| 你好，我是露西。 ||| 电话里自我介绍用 this is ... speaking，不用 I am。 ||| Hello,|excl=你好， · this|subj=这 · is|verb=是 · Lucy|pred=露西 · speaking.|verb=在说话",
      "Could I speak to Tom, please? ||| 请问我能和汤姆通话吗？ ||| Could I speak to + 人? 电话里最客气的说法。 ||| Could|verb=能 · I|subj=我 · speak|verb=通话 · to Tom,|adv=和汤姆 · please?|excl=请问",
      "Hold on, please. I'll get him. ||| 请稍等，我去叫他。 ||| Hold on = 别挂，等一下。 ||| Hold on,|verb=别挂 · please.|excl=请 · I'll|subj=我将 · get|verb=叫 · him.|obj=他",
      "Sorry, he is out. Can I take a message? ||| 对不起，他不在。要我帮你留言吗？ ||| take a message = 记下留言。 ||| Sorry,|excl=对不起， · he|subj=他 · is out.|pred=不在 · Can|verb=能 · I|subj=我 · take|verb=记下 · a message?|obj=一条留言",
      "Yes, please tell him to call me back. ||| 好的，请让他给我回电话。 ||| tell sb. to do sth. = 让某人做某事。 ||| Yes,|excl=好的， · please|excl=请 · tell|verb=告诉 · him|obj=他 · to call|comp=打电话 · me|obj=我 · back.|adv=回",
      "My phone number is 5832 1190. ||| 我的电话号码是 5832 1190。 ||| 「电话号码」用 phone number，号码按数字读。 ||| My phone number|subj=我的电话号码 · is|verb=是 · 5832 1190.|pred=5832 1190"
    ]
  },
  {
    id: 'sy3l6',
    title: '第 6 课 · 看病',
    subtitle: '描述症状、问持续时间与医嘱',
    pattern: 'What\u0027s the matter? ／ have a + 病症 ／ should + 动词原形',
    guide: [
      { h: '症状用 have a', b: 'have a headache 头疼、have a sore throat 嗓子疼、have a cold 感冒，都带 a。' },
      { h: 'should 给建议', b: 'You should drink more water. 用 should + 动词原形给出建议，语气不硬。' }
    ],
    sents: [
      "What is the matter with you? ||| 你怎么了？ ||| What is the matter with you? = 你哪里不舒服？ ||| What|subj=什么 · is|verb=是 · the matter|pred=问题 · with you?|adv=对你",
      "I have a headache and a sore throat. ||| 我头疼，嗓子也疼。 ||| have a headache 头疼；have a sore throat 嗓子疼。 ||| I|subj=我 · have|verb=有 · a headache|obj=头疼 · and|conn=还有 · a sore throat.|obj=嗓子疼",
      "How long have you been like this? ||| 你这样多久了？ ||| 问持续多久用现在完成时：How long have you been ...? ||| How long|adv=多久 · have|verb=（助动词） · you|subj=你 · been|verb=是 · like this?|adv=像这样",
      "Since yesterday evening. ||| 从昨天晚上开始。 ||| since + 时间点 = 自从…… ||| Since|adv=自从 · yesterday evening.|adv=昨天晚上",
      "You should drink more water and have a good rest. ||| 你应该多喝水，好好休息。 ||| should + 动词原形表建议。 ||| You|subj=你 · should|verb=应该 · drink|verb=喝 · more water|obj=更多的水 · and|conn=并且 · have|verb=有 · a good rest.|obj=好好休息",
      "Take this medicine three times a day. ||| 这个药一天吃三次。 ||| three times a day = 一天三次。 ||| Take|verb=吃 · this medicine|obj=这个药 · three times a day.|adv=一天三次"
    ]
  },
  {
    id: 'sy3l7',
    title: '第 7 课 · 邀请',
    subtitle: '发出邀请、接受与婉拒',
    pattern: 'Would you like to ...? ／ I\u0027d love to. ／ because + 原因',
    guide: [
      { h: '邀请与接受', b: '发出邀请用 Would you like to ...?，接受说 I\u0027d love to.，拒绝先说 I\u0027m sorry 再给理由。' },
      { h: 'because 讲原因', b: 'I can\u0027t come because I have a class. because 后面接完整句子，说明原因。' }
    ],
    sents: [
      "Would you like to come to my birthday party? ||| 你愿意来我的生日聚会吗？ ||| 发出邀请：Would you like to + 动词原形? ||| Would|verb=想要 · you|subj=你 · like|verb=想 · to come|obj=来 · to my birthday party?|adv=到我的生日聚会",
      "I'd love to. Thank you for inviting me. ||| 我很愿意。谢谢你邀请我。 ||| I'd love to. 是接受邀请最地道的答法。 ||| I'd|subj=我 · love|verb=很愿意 · to.|adv=（接上文） · Thank|verb=感谢 · you|obj=你 · for inviting me.|adv=邀请我",
      "When does the party start? ||| 聚会什么时候开始？ ||| 问时间：When does + 主语 + 动词原形? ||| When|adv=什么时候 · does|verb=（助动词） · the party|subj=聚会 · start?|verb=开始",
      "It starts at seven on Saturday evening. ||| 周六晚上七点开始。 ||| 钟点用 at，具体某一天用 on。 ||| It|subj=它 · starts|verb=开始 · at seven|adv=在七点 · on Saturday evening.|adv=在周六晚上",
      "I'm sorry I can't come because I have a class. ||| 很抱歉我不能来，因为我有课。 ||| because 引出原因，后面接完整句子。 ||| I'm|subj=我 · sorry|pred=抱歉的 · I|subj=我 · can't|verb=不能 · come|verb=来 · because|conn=因为 · I|subj=我 · have|verb=有 · a class.|obj=一节课",
      "I hope you have a good time. ||| 希望你玩得开心。 ||| have a good time = 玩得开心。 ||| I|subj=我 · hope|verb=希望 · you|subj=你 · have|verb=度过 · a good time.|obj=美好的时光"
    ]
  },
  {
    id: 'sy3l8',
    title: '第 8 课 · 小对话：周末计划',
    subtitle: '约着一起去科技馆：be going to / Can I ...? / Let\u0027s meet',
    pattern: 'Do you have any plans ...? ／ Let\u0027s meet at ...',
    guide: [
      { h: '问安排与回应', b: 'Do you have any plans for the weekend? 问周末安排；Sounds great! 是口语里常用的积极回应。' },
      { h: '约会地点与时间', b: 'Let\u0027s meet at the bus stop at nine. 小地点 at the bus stop，钟点 at nine，两个 at 各管各的。' }
    ],
    sents: [
      "Do you have any plans for the weekend? ||| 你周末有什么安排吗？ ||| 问计划：Do you have any plans for ...? ||| Do|verb=（助动词） · you|subj=你 · have|verb=有 · any plans|obj=什么安排 · for the weekend?|adv=周末",
      "I'm going to the science museum with my cousin. ||| 我要和我表哥去科技馆。 ||| be going to + 地点 = 要去某地。 ||| I'm|subj=我 · going|verb=去 · to the science museum|adv=到科技馆 · with my cousin.|adv=和我表哥一起",
      "Sounds great! What can we see there? ||| 听起来太棒了！我们在那儿能看到什么？ ||| Sounds great! 是口语里很常用的回应。 ||| Sounds|verb=听起来 · great!|pred=太棒了 · What|obj=什么 · can|verb=能 · we|subj=我们 · see|verb=看到 · there?|adv=在那儿",
      "We can see many robots and old inventions. ||| 我们可以看到很多机器人和古老的发明。 ||| can + 动词原形；and 连接两个并列的东西。 ||| We|subj=我们 · can|verb=能 · see|verb=看到 · many robots|obj=很多机器人 · and|conn=和 · old inventions.|obj=古老的发明",
      "Can I go with you? ||| 我能和你们一起去吗？ ||| with you = 和你们一起。 ||| Can|verb=能 · I|subj=我 · go|verb=去 · with you?|adv=和你们一起",
      "Sure. Let's meet at the bus stop at nine. ||| 当然。我们九点在公交站见吧。 ||| Let's + 动词原形 = 我们一起……吧。 ||| Sure.|excl=当然 · Let's|subj=让我们 · meet|verb=见面 · at the bus stop|adv=在公交站 · at nine.|adv=在九点"
    ]
  }
];

export const COURSE_3: BuiltinBook = buildBook(
  {
    id: 'sy-b3',
    title: '鹿鸣课程 · 第三阶 · 交流 · 交流句',
    short: '鹿鸣 · 第三阶',
    level: 'A2',
    subtitle: '用过去时讲故事，用将来时说计划，会把话说明白',
    desc: 'A2 进阶：一般过去时、假期叙述、将来时与 when 从句、比较级与最高级、打电话、看病、邀请，最后一课约周末计划。'
  },
  LESSONS
);
