export interface ResourceItem {
  name: string;
  org: string;
  level: string;
  desc: string;
  url: string;
  tag?: string;
  inApp?: string;
}

export const GRAMMAR_SOURCES: ResourceItem[] = [
  {
    name: 'English Grammar in Use（语法在用）',
    org: 'Raymond Murphy · 剑桥大学出版社',
    level: 'A1–B2 三级',
    desc: '全球最畅销的自学语法书：左页讲解、右页练习，按语法点分单元，拿来就能用。和本软件“一课一组句型、一句一句练”的编排最合拍。',
    url: 'https://www.cambridge.org/us/cambridgeenglish/catalog/grammar-vocabulary-and-pronunciation/english-grammar-use',
    tag: '首选自学教材'
  },
  {
    name: 'Cambridge Dictionary Grammar（剑桥在线语法）',
    org: 'Cambridge University Press',
    level: '全级别 · 免费',
    desc: '剑桥词典官方语法库，英式美式对照，例句权威，遇到拿不准的用法随时查。',
    url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
    tag: '在线权威'
  },
  {
    name: 'Oxford Practice Grammar',
    org: 'Oxford University Press',
    level: 'Basic / Intermediate / Advanced',
    desc: '牛津三册语法练习书，讲解简明、练习题量大，附带在线自测。',
    url: 'https://elt.oup.com/cat/subjects/grammar/oxford_practice_grammar'
  },
  {
    name: '《文法俱乐部》',
    org: '旋元佑',
    level: '中级以上',
    desc: '华语圈经典：不讲死规则，而是把句子拆成“主干 + 修饰”，让人真正看懂句子结构。本软件的“拆句 + 成分着色”正受这种思路启发。',
    url: 'https://search.douban.com/book/subject_search?search_text=%E6%96%87%E6%B3%95%E4%BF%B1%E4%B9%90%E9%83%A8',
    tag: '方法论同源'
  },
  {
    name: '张道真《实用英语语法》',
    org: '商务印书馆',
    level: '系统参考',
    desc: '中国学习者最熟悉的语法工具书之一，体系完整，适合当“语法词典”查漏补缺。',
    url: 'https://search.douban.com/book/subject_search?search_text=%E5%BC%A0%E9%81%93%E7%9C%9F%20%E5%AE%9E%E7%94%A8%E8%8B%B1%E8%AF%AD%E8%AF%AD%E6%B3%95'
  },
  {
    name: 'LearnEnglish Grammar（英国文化教育协会）',
    org: 'British Council',
    level: 'A1–C1 · 免费',
    desc: '按 CEFR 等级划分的免费语法讲解与练习，英文解释浅显易懂，适合顺带练英语。',
    url: 'https://learnenglish.britishcouncil.org/grammar'
  },
  {
    name: 'Purdue OWL · Grammar',
    org: 'Purdue University',
    level: '写作向 · 免费',
    desc: '普渡大学写作中心的英文语法参考，写作文时查标点、从句、时态非常实用。',
    url: 'https://owl.purdue.edu/owl/general_writing/grammar/index.html'
  },
  {
    name: '《义务教育英语课程标准（2022 年版）》',
    org: '中华人民共和国教育部',
    level: '课标依据',
    desc: '中小学英语语法、词汇、语音教学的官方依据，本软件基础篇的语法点顺序参考了其中的分级要求。',
    url: 'http://www.moe.gov.cn/srcsite/A26/s8001/202204/t20220420_619921.html'
  }
];

export const PRON_SOURCES: ResourceItem[] = [
  {
    name: '有道发音 · 美音 / 英音',
    org: '有道词典',
    level: '内置 · 整句发音',
    desc: '句子带语调、连读，接近真人朗读，是整句跟读的首选。',
    url: 'https://dict.youdao.com/',
    tag: '软件内置',
    inApp: '设置 → 发音引擎 → 有道在线发音'
  },
  {
    name: 'Windows 系统离线语音',
    org: 'Microsoft SAPI',
    level: '内置 · 断网可用',
    desc: '调用系统自带英语语音（Zira / David / Aria 等），零延迟、断网也能读，适合单句反复听。',
    url: '',
    tag: '软件内置',
    inApp: '设置 → 发音引擎 → 系统离线语音'
  },
  {
    name: 'Free Dictionary API',
    org: 'dictionaryapi.dev（Wiktionary 数据）',
    level: '内置 · 单词查音标',
    desc: '点击阅读中的单词即可取音标与英文释义，查询结果自动缓存，离线后仍可查看。',
    url: 'https://dictionaryapi.dev/',
    tag: '软件内置',
    inApp: '阅读 / 拆句时点击任意单词'
  },
  {
    name: 'Cambridge Dictionary（剑桥词典）',
    org: 'Cambridge University Press',
    level: '英音 / 美音 · 真人录音',
    desc: '每个词都有英式、美式真人发音和 IPA 音标，配套例证丰富，查发音最权威的选择之一。',
    url: 'https://dictionary.cambridge.org/',
    tag: '真人发音首选'
  },
  {
    name: 'Merriam-Webster（韦氏词典）',
    org: 'Merriam-Webster',
    level: '美式发音权威',
    desc: '美国最权威的词典出版社，美式发音与用法标注清晰，适合以美音为主的学习者。',
    url: 'https://www.merriam-webster.com/'
  },
  {
    name: 'Oxford Learner\'s Dictionaries（牛津学习者词典）',
    org: 'Oxford University Press',
    level: '学习者词典',
    desc: '专为英语学习者编写，音标、重音、英美差异标注详尽，还可导出单词表。',
    url: 'https://www.oxfordlearnersdictionaries.com/'
  },
  {
    name: 'The Sounds of English（BBC 英语发音专辑）',
    org: 'BBC Learning English',
    level: '44 音示范 · 免费',
    desc: 'BBC 出品的音标视频教程，每个音都有真人示范和口型讲解，可与本软件“音标”页对照学习。',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/pronunciation'
  }
];

export const RESOURCE_GUIDE = [
  { h: '语法怎么学', b: '跟着软件「课程」页的六阶自编课程按顺序学：第一阶开口句（A0）→ 第二阶日常句（A1）→ 第三阶交流句（A2）→ 第四阶表达句（B1）→ 第五阶复合句（B2）→ 第六阶长难句（C1），每课先过本课单词（可跳过）再练 6 句语法训练（可跳过），每阶最后一课是小对话。想深入某个语法点，再翻《English Grammar in Use》对应单元；拿不准的用法查剑桥在线语法。' },
  { h: '发音怎么练', b: '平时整句跟读用内置有道发音；断网时用系统离线语音；查单个词的真人音标去剑桥词典或韦氏；音标入门看“音标”页和 BBC 44 音。' },
  { h: '一天怎么安排', b: '10 分钟新课（一课 6 句里的 2–3 句）+ 5 分钟复习到期句子；先求每天开口、动笔，再求量。' }
];