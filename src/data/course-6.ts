import { BuiltinBook, RawLesson, buildBook } from './course-kit';

/**
 * 第六册 · 学术与正式表达（C1）
 * 正式衔接、复杂长句、观点论证、让步与反驳、数据与趋势、摘要与总结。
 * 每课 11~15 句：核心结构配 3~4 个同型变体，练到能连续输出书面句。
 */
const LESSONS: RawLesson[] = [
  {
    id: 'sy6l1',
    title: '第 1 课 · 此外、然而、就……而言',
    subtitle: '书面衔接词与正式表达',
    pattern: 'Furthermore, ... ／ Nevertheless, ... ／ In terms of ...',
    guide: [
      { h: '递进与转折各有专词', b: 'Furthermore 表递进，Nevertheless 表转折，都要放在句首并加逗号。' },
      { h: 'in terms of 限定角度', b: 'In terms of cost, the two plans are similar. 先点角度再说判断。' }
    ],
    sents: [
      "Furthermore, the {1} has improved a lot. ||| 此外，{1}已有很大改善。 ||| Furthermore 是书面衔接词，表递进。 ||| Furthermore,|adv=此外 · the {1}|subj={1} · has|verb=已经 · improved|verb=改善 · a lot.|adv=很多 ||| @service~服务,efficiency~效率,quality~质量",
      "Nevertheless, the result was {1}. ||| 然而，结果是{1}的。 ||| Nevertheless 表转折，比 but 正式。 ||| Nevertheless,|adv=然而 · the result|subj=结果 · was|verb=是 · {1}.|pred={1} ||| @surprising~令人意外,satisfactory~令人满意,disappointing~令人失望",
      "In terms of {1}, the two plans are similar. ||| 在{1}方面，两个方案相似。 ||| in terms of + 名词 = 在……方面。 ||| In terms of|adv=在……方面 · {1},|obj={1} · the two plans|subj=两个方案 · are|verb=是 · similar.|pred=相似 ||| @cost~成本,quality~质量,time~时间",
      "This approach is more practical than the previous one. ||| 这种方法比之前的更实用。 ||| approach 表方法，previous 表先前的。 ||| This approach|subj=这种方法 · is|verb=是 · more practical|pred=更实用 · than the previous one.|adv=比之前的",
      "It is worth noting that the data are consistent. ||| 值得注意的是，数据是一致的。 ||| It is worth noting that ... 是学术常用句式。 ||| It|subj=这 · is|verb=是 · worth|pred=值得 · noting|verb=注意 · that|conn=（连接） · the data|subj=数据 · are|verb=是 · consistent.|pred=一致"
    ]
  },
  {
    id: 'sy6l2',
    title: '第 2 课 · 从句套从句',
    subtitle: '复杂长句：although + that / 插入定语从句 / Given that',
    pattern: 'Although ..., some scholars argue that ... ／ the report, which ..., shows that ...',
    guide: [
      { h: '先让步再立论', b: 'Although the theory is accepted, some scholars argue that ... 一句话里两层意思。' },
      { h: '插入从句用逗号', b: 'The report, which was published last month, shows that ... 两个逗号夹住补充信息。' }
    ],
    sents: [
      "Although the theory is widely accepted, some scholars argue that it needs {1}. ||| 尽管这个理论被广泛接受，一些学者认为它需要{1}。 ||| 从句套从句：although + 主句 + that 宾语从句。 ||| Although|conn=尽管 · the theory|subj=这个理论 · is|verb=被 · widely|adv=广泛 · accepted,|verb=接受 · some scholars|subj=一些学者 · argue|verb=认为 · that|conn=（连接） · it|subj=它 · needs|verb=需要 · {1}.|obj={1} ||| @further research~进一步研究,more evidence~更多证据,careful testing~更仔细的检验",
      "The report, which was published last month, shows that {1}. ||| 上个月发布的那份报告显示，{1}。 ||| 插入式定语从句用逗号隔开。 ||| The report,|subj=那份报告 · which|conn=（指物） · was|verb=被 · published|verb=发布 · last month,|adv=上个月 · shows|verb=显示 · that|conn=（连接） · {1}.|obj={1} ||| @the market is growing~市场在增长,demand has risen~需求已上升,costs are falling~成本在下降",
      "What makes the study convincing is that {1}. ||| 让这项研究有说服力的是{1}。 ||| What 主语从句 + that 表语从句。 ||| What|subj=……的东西 · makes|verb=使 · the study|obj=这项研究 · convincing|pred=有说服力 · is|verb=是 · that|conn=（连接） · {1}.|pred={1} ||| @it uses real data~它用了真实数据,it lasted ten years~它持续了十年,it involved many people~它有很多人参与",
      "Given that time is limited, we should focus on the main issue. ||| 鉴于时间有限，我们应聚焦主要问题。 ||| Given that ... 是正式的「考虑到」。 ||| Given that|conn=鉴于 · time|subj=时间 · is|verb=是 · limited,|pred=有限 · we|subj=我们 · should|verb=应当 · focus|verb=聚焦 · on the main issue.|adv=主要问题",
      "The more we practise, the more confident we become. ||| 我们练得越多，就越自信。 ||| the more ... the more ... 表「越……越……」。 ||| The more|adv=越多 · we|subj=我们 · practise,|verb=练习 · the more|adv=越 · confident|pred=自信 · we|subj=我们 · become.|verb=变得"
    ]
  },
  {
    id: 'sy6l3',
    title: '第 3 课 · 有人主张、证据表明',
    subtitle: '观点论证与结论句式',
    pattern: 'argue that ／ the evidence suggests that ／ Therefore, it is reasonable to conclude that ...',
    guide: [
      { h: '论点句三件套', b: 'Some people argue that ...、The evidence suggests that ...、Therefore, it is reasonable to conclude that ...。' },
      { h: 'be explained by', b: 'This can be explained by market demand. 被动句式让论证更客观。' }
    ],
    sents: [
      "Some people argue that {1}. ||| 有人主张{1}。 ||| argue that + 句子，表提出论点。 ||| Some people|subj=有些人 · argue|verb=主张 · that|conn=（连接） · {1}.|obj={1} ||| @technology saves time~技术节省时间,education should be free~教育应当免费,cities are getting safer~城市越来越安全",
      "The evidence suggests that {1}. ||| 证据表明{1}。 ||| evidence suggests that ... 学术常用论证句。 ||| The evidence|subj=证据 · suggests|verb=表明 · that|conn=（连接） · {1}.|obj={1} ||| @the plan works~这个方案有效,the trend will continue~趋势会持续,people care about health~人们关心健康",
      "In my view, the main reason is {1}. ||| 在我看来，主要原因是{1}。 ||| In my view 比 I think 更书面。 ||| In my view,|adv=在我看来 · the main reason|subj=主要原因 · is|verb=是 · {1}.|pred={1} ||| @the lack of time~缺少时间,the high cost~成本高,poor planning~规划不足",
      "This can be explained by {1}. ||| 这可以用{1}来解释。 ||| be explained by + 名词，被动句式论证。 ||| This|subj=这 · can|verb=可以 · be|verb=被 · explained|verb=解释 · by {1}.|adv=用{1} ||| @climate change~气候变化,market demand~市场需求,human behaviour~人的行为",
      "Therefore, it is reasonable to conclude that {1}. ||| 因此，可以合理得出结论：{1}。 ||| Therefore 引出结论。 ||| Therefore,|adv=因此 · it|subj=这 · is|verb=是 · reasonable|pred=合理的 · to conclude|verb=得出结论 · that|conn=（连接） · {1}.|obj={1} ||| @the policy helps~这项政策有帮助,more study is needed~需要更多研究,the change is positive~变化是积极的"
    ]
  },
  {
    id: 'sy6l4',
    title: '第 4 课 · 诚然如此，但是……',
    subtitle: '让步与反驳',
    pattern: 'Admittedly, ... ／ While it is true that ..., ／ On the contrary, ...',
    guide: [
      { h: '先承认再反驳', b: 'While it is true that costs are high, the benefits outweigh the risks. 先让一步再说服人。' },
      { h: 'the fact that 同位语', b: 'We should not ignore the fact that errors happen. that 后面解释这个事实。' }
    ],
    sents: [
      "Admittedly, the plan has some weaknesses. ||| 诚然，这个方案有些弱点。 ||| Admittedly 先承认对方部分有理。 ||| Admittedly,|adv=诚然 · the plan|subj=方案 · has|verb=有 · some weaknesses.|obj=一些弱点",
      "On the contrary, the situation is {1}. ||| 恰恰相反，情况是{1}的。 ||| On the contrary 表完全相反。 ||| On the contrary,|adv=恰恰相反 · the situation|subj=情况 · is|verb=是 · {1}.|pred={1} ||| @improving~在改善,much worse~糟糕得多,quite stable~相当稳定",
      "While it is true that {1}, the benefits outweigh the risks. ||| 虽然{1}是真的，但好处大于风险。 ||| While it is true that ... 先让步再转折。 ||| While|conn=虽然 · it|subj=这 · is|verb=是 · true|pred=真的 · that|conn=（连接） · {1},|obj={1} · the benefits|subj=好处 · outweigh|verb=大于 · the risks.|obj=风险 ||| @costs are high~成本高,change is hard~改变很难,time is short~时间短",
      "That argument is not convincing enough. ||| 那个论点还不够有说服力。 ||| convincing enough = 足够有说服力。 ||| That argument|subj=那个论点 · is|verb=是 · not|adv=不 · convincing|pred=有说服力 · enough.|adv=足够",
      "We should not ignore the fact that {1}. ||| 我们不应忽视{1}这一事实。 ||| the fact that ... 是同位语从句。 ||| We|subj=我们 · should|verb=应当 · not|adv=不 · ignore|verb=忽视 · the fact|obj=事实 · that|conn=（连接） · {1}.|attr={1} ||| @errors happen~会出错,resources are limited~资源有限,people differ~人各不同"
    ]
  },
  {
    id: 'sy6l5',
    title: '第 5 课 · 上涨、下降、占比',
    subtitle: '数据与趋势表达',
    pattern: 'increase by / decline sharply / account for / rise from A to B',
    guide: [
      { h: 'by 表幅度，to 表终点', b: 'increased by ten percent（涨了十个百分点），rose to twenty（涨到二十）。' },
      { h: 'account for 表占比', b: 'This group accounts for a third of the total. 占三分之一的说法。' }
    ],
    sents: [
      "The number of users increased by {1} last year. ||| 用户数量去年增长了{1}。 ||| increase by + 幅度 表增长多少。 ||| The number of users|subj=用户数量 · increased|verb=增长 · by {1}|adv=了{1} · last year.|adv=去年 ||| @ten percent~百分之十,five hundred~五百,twice~一倍",
      "Sales declined sharply in {1}. ||| {1}销量急剧下降。 ||| decline 表下降，sharply 表急剧。 ||| Sales|subj=销量 · declined|verb=下降 · sharply|adv=急剧 · in {1}.|adv=在{1} ||| @the first quarter~第一季度,winter~冬季,2025~2025年",
      "This group accounts for {1} of the total. ||| 这一群体占总数的{1}。 ||| account for + 比例 表占比。 ||| This group|subj=这一群体 · accounts|verb=占 · for {1}|adv={1} · of the total.|adv=总数 ||| @half~一半,thirty percent~百分之三十,a third~三分之一",
      "The figure rose from ten to {1} in two years. ||| 这个数字两年内从十上升到{1}。 ||| rise from A to B 表从……升到…… ||| The figure|subj=这个数字 · rose|verb=上升 · from ten|adv=从十 · to {1}|adv=到{1} · in two years.|adv=两年内 ||| @twenty~二十,fifty~五十,a hundred~一百",
      "Overall, the trend remains stable. ||| 总体来看，趋势保持稳定。 ||| overall 用于总结整体趋势。 ||| Overall,|adv=总体来看 · the trend|subj=趋势 · remains|verb=保持 · stable.|pred=稳定"
    ]
  },
  {
    id: 'sy6l6',
    title: '第 6 课 · 总之、本文讨论',
    subtitle: '摘要、总结与论文用语',
    pattern: 'In conclusion / To sum up / The key point is that ... / This paper mainly discusses ...',
    guide: [
      { h: '总结三件套', b: 'In conclusion 总之、To sum up 概括来说、The key point is that 关键在于。' },
      { h: '论文开头那句', b: 'This paper mainly discusses language learning. 用 mainly 点出重点。' }
    ],
    sents: [
      "In conclusion, {1}. ||| 总之，{1}。 ||| In conclusion 用于最后总结。 ||| In conclusion,|adv=总之 · {1}.|subj={1} ||| @the plan is worth trying~这个方案值得一试,more practice leads to progress~多练就会进步,education matters most~教育最重要",
      "To sum up, the study {1}. ||| 概括来说，这项研究{1}。 ||| To sum up 表概括收尾。 ||| To sum up,|adv=概括来说 · the study|subj=这项研究 · {1}.|verb={1} ||| @has three limits~有三点局限,offers new evidence~提供了新证据,needs more time~需要更多时间",
      "The key point is that {1}. ||| 关键在于{1}。 ||| The key point is that ... 点出核心。 ||| The key point|subj=关键点 · is|verb=是 · that|conn=（连接） · {1}.|pred={1} ||| @practice matters~练习很重要,time is limited~时间有限,we must act now~我们必须现在行动",
      "This paper mainly discusses {1}. ||| 本文主要讨论{1}。 ||| mainly 表「主要」。 ||| This paper|subj=本文 · mainly|adv=主要 · discusses|verb=讨论 · {1}.|obj={1} ||| @language learning~语言学习,reading habits~阅读习惯,study methods~学习方法",
      "Further research is needed to confirm the result. ||| 还需要进一步研究来确认结果。 ||| be needed to do 表「需要做」。 ||| Further research|subj=进一步研究 · is|verb=被 · needed|verb=需要 · to confirm|verb=确认 · the result.|obj=结果"
    ]
  }
];

export const COURSE_6: BuiltinBook = buildBook(
  {
    id: 'sy-b6',
    title: '鹿鸣课程 · 第六阶 · 学术 · 长难句',
    short: '鹿鸣 · 第六阶',
    level: 'C1',
    subtitle: '正式衔接、复杂长句、观点论证、让步反驳、数据趋势、摘要总结',
    desc: 'C1 学术表达：Furthermore / Nevertheless / in terms of、从句嵌套、argue that 论证、让步反驳、数据趋势描述与论文式总结。'
  },
  LESSONS
);
