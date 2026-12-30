export interface Phoneme {
  sym: string;
  zh: string;
  tip: string;
  words: { w: string; ipa: string; zh: string }[];
}

/** 英式国际音标常用 44 音（12 单元音 + 8 双元音 + 24 辅音） */
export const MONOPHTHONGS: Phoneme[] = [
  { sym: 'iː', zh: '长衣音', tip: '嘴角向两边咧开像微笑，舌前部抬高，发音拉长。', words: [{ w: 'see', ipa: '/siː/', zh: '看见' }, { w: 'tree', ipa: '/triː/', zh: '树' }] },
  { sym: 'ɪ', zh: '短衣音', tip: '比 /iː/ 短而松，嘴唇放松，不要拖长。', words: [{ w: 'sit', ipa: '/sɪt/', zh: '坐' }, { w: 'big', ipa: '/bɪɡ/', zh: '大的' }] },
  { sym: 'e', zh: '小嘴哎音', tip: '嘴巴微张，舌尖抵下齿，像说“耶”的开头。', words: [{ w: 'bed', ipa: '/bed/', zh: '床' }, { w: 'pen', ipa: '/pen/', zh: '钢笔' }] },
  { sym: 'æ', zh: '大嘴哎音', tip: '嘴角向两边拉，嘴巴张大，舌头压低。', words: [{ w: 'cat', ipa: '/kæt/', zh: '猫' }, { w: 'apple', ipa: '/ˈæpl/', zh: '苹果' }] },
  { sym: 'ɑː', zh: '长啊音', tip: '嘴巴张大、舌位放低，像看医生时发“啊”。', words: [{ w: 'car', ipa: '/kɑː/', zh: '汽车' }, { w: 'father', ipa: '/ˈfɑːðə/', zh: '父亲' }] },
  { sym: 'ɒ', zh: '短圆音', tip: '双唇略圆，短促有力（英式），美式常读作 /ɑː/。', words: [{ w: 'hot', ipa: '/hɒt/', zh: '热的' }, { w: 'box', ipa: '/bɒks/', zh: '盒子' }] },
  { sym: 'ɔː', zh: '长圆音', tip: '双唇收圆向前突出，发音拉长。', words: [{ w: 'door', ipa: '/dɔː/', zh: '门' }, { w: 'four', ipa: '/fɔː/', zh: '四' }] },
  { sym: 'ʊ', zh: '短乌音', tip: '双唇略圆但放松，短促。', words: [{ w: 'book', ipa: '/bʊk/', zh: '书' }, { w: 'good', ipa: '/ɡʊd/', zh: '好的' }] },
  { sym: 'uː', zh: '长乌音', tip: '双唇收圆向前，发音拉长。', words: [{ w: 'food', ipa: '/fuːd/', zh: '食物' }, { w: 'blue', ipa: '/bluː/', zh: '蓝色' }] },
  { sym: 'ʌ', zh: '短啊音', tip: '嘴巴半开，短促放松，像“阿”的短音。', words: [{ w: 'cup', ipa: '/kʌp/', zh: '杯子' }, { w: 'sun', ipa: '/sʌn/', zh: '太阳' }] },
  { sym: 'ɜː', zh: '长鹅音', tip: '舌位居中，双唇自然放松，发音拉长（美式常带卷舌）。', words: [{ w: 'bird', ipa: '/bɜːd/', zh: '鸟' }, { w: 'girl', ipa: '/ɡɜːl/', zh: '女孩' }] },
  { sym: 'ə', zh: '轻读央元音', tip: '最放松的短音，常出现在非重读音节里。', words: [{ w: 'about', ipa: '/əˈbaʊt/', zh: '关于' }, { w: 'teacher', ipa: '/ˈtiːtʃə/', zh: '老师' }] }
];

export const DIPHTHONGS: Phoneme[] = [
  { sym: 'eɪ', zh: '诶音', tip: '从 /e/ 滑向 /ɪ/，前重后轻。', words: [{ w: 'day', ipa: '/deɪ/', zh: '天' }, { w: 'cake', ipa: '/keɪk/', zh: '蛋糕' }] },
  { sym: 'aɪ', zh: '爱音', tip: '从 /a/ 滑向 /ɪ/，嘴巴由大变小。', words: [{ w: 'time', ipa: '/taɪm/', zh: '时间' }, { w: 'my', ipa: '/maɪ/', zh: '我的' }] },
  { sym: 'ɔɪ', zh: '奥衣音', tip: '从 /ɔ/ 滑向 /ɪ/，嘴唇由圆变扁。', words: [{ w: 'boy', ipa: '/bɔɪ/', zh: '男孩' }, { w: 'toy', ipa: '/tɔɪ/', zh: '玩具' }] },
  { sym: 'əʊ', zh: '欧音', tip: '从 /ə/ 滑向 /ʊ/，英式读法；美式写作 /oʊ/。', words: [{ w: 'go', ipa: '/ɡəʊ/', zh: '去' }, { w: 'home', ipa: '/həʊm/', zh: '家' }] },
  { sym: 'aʊ', zh: '奥音', tip: '从 /a/ 滑向 /ʊ/，嘴巴由大收圆。', words: [{ w: 'now', ipa: '/naʊ/', zh: '现在' }, { w: 'house', ipa: '/haʊs/', zh: '房子' }] },
  { sym: 'ɪə', zh: '衣鹅音', tip: '从 /ɪ/ 滑向 /ə/，前重后轻。', words: [{ w: 'near', ipa: '/nɪə/', zh: '近的' }, { w: 'here', ipa: '/hɪə/', zh: '这里' }] },
  { sym: 'eə', zh: '哎鹅音', tip: '从 /e/ 滑向 /ə/，英式常读；美式多带卷舌。', words: [{ w: 'hair', ipa: '/heə/', zh: '头发' }, { w: 'where', ipa: '/weə/', zh: '哪里' }] },
  { sym: 'ʊə', zh: '乌鹅音', tip: '从 /ʊ/ 滑向 /ə/，嘴唇由圆变放松。', words: [{ w: 'tour', ipa: '/tʊə/', zh: '旅行' }, { w: 'poor', ipa: '/pʊə/', zh: '贫穷的' }] }
];

export const CONSONANTS: Phoneme[] = [
  { sym: 'p', zh: '清辅音', tip: '双唇紧闭后突然放开，声带不振动，送气强。', words: [{ w: 'pen', ipa: '/pen/', zh: '钢笔' }] },
  { sym: 'b', zh: '浊辅音', tip: '口型同 /p/，但声带振动，送气弱。', words: [{ w: 'book', ipa: '/bʊk/', zh: '书' }] },
  { sym: 't', zh: '清辅音', tip: '舌尖抵上齿龈后弹开，送气，声带不振动。', words: [{ w: 'time', ipa: '/taɪm/', zh: '时间' }] },
  { sym: 'd', zh: '浊辅音', tip: '口型同 /t/，声带振动。', words: [{ w: 'dog', ipa: '/dɒɡ/', zh: '狗' }] },
  { sym: 'k', zh: '清辅音', tip: '舌后部抬起贴软腭后放开，送气。', words: [{ w: 'cat', ipa: '/kæt/', zh: '猫' }] },
  { sym: 'ɡ', zh: '浊辅音', tip: '口型同 /k/，声带振动。', words: [{ w: 'go', ipa: '/ɡəʊ/', zh: '去' }] },
  { sym: 'f', zh: '清辅音', tip: '上齿轻咬下唇，气流从唇齿间吹出。', words: [{ w: 'five', ipa: '/faɪv/', zh: '五' }] },
  { sym: 'v', zh: '浊辅音', tip: '口型同 /f/，声带振动。', words: [{ w: 'very', ipa: '/ˈveri/', zh: '非常' }] },
  { sym: 'θ', zh: '清咬舌音', tip: '舌尖轻放上下齿之间，气流吹出，声带不振动。', words: [{ w: 'think', ipa: '/θɪŋk/', zh: '想' }] },
  { sym: 'ð', zh: '浊咬舌音', tip: '口型同 /θ/，声带振动。', words: [{ w: 'this', ipa: '/ðɪs/', zh: '这个' }] },
  { sym: 's', zh: '清辅音', tip: '舌尖接近上齿龈，气流成细缝吹出。', words: [{ w: 'sun', ipa: '/sʌn/', zh: '太阳' }] },
  { sym: 'z', zh: '浊辅音', tip: '口型同 /s/，声带振动。', words: [{ w: 'zoo', ipa: '/zuː/', zh: '动物园' }] },
  { sym: 'ʃ', zh: '清辅音', tip: '双唇略向前突出，像让人安静时的“嘘”。', words: [{ w: 'she', ipa: '/ʃiː/', zh: '她' }] },
  { sym: 'ʒ', zh: '浊辅音', tip: '口型同 /ʃ/，声带振动。', words: [{ w: 'vision', ipa: '/ˈvɪʒn/', zh: '视力' }] },
  { sym: 'h', zh: '清辅音', tip: '嘴巴张开，气流从喉咙轻轻呼出。', words: [{ w: 'hat', ipa: '/hæt/', zh: '帽子' }] },
  { sym: 'tʃ', zh: '清辅音', tip: '像中文“吃”的开头，但更轻、不振动声带。', words: [{ w: 'chair', ipa: '/tʃeə/', zh: '椅子' }] },
  { sym: 'dʒ', zh: '浊辅音', tip: '像中文“知”的开头，声带振动。', words: [{ w: 'job', ipa: '/dʒɒb/', zh: '工作' }] },
  { sym: 'm', zh: '鼻音', tip: '双唇紧闭，气流从鼻腔出。', words: [{ w: 'man', ipa: '/mæn/', zh: '男人' }] },
  { sym: 'n', zh: '鼻音', tip: '舌尖抵上齿龈，气流从鼻腔出。', words: [{ w: 'no', ipa: '/nəʊ/', zh: '不' }] },
  { sym: 'ŋ', zh: '后鼻音', tip: '舌后部抬起，气流从鼻腔出，像“英”的尾音。', words: [{ w: 'sing', ipa: '/sɪŋ/', zh: '唱歌' }] },
  { sym: 'l', zh: '边音', tip: '舌尖抵上齿龈，气流从舌头两侧流出。', words: [{ w: 'like', ipa: '/laɪk/', zh: '喜欢' }] },
  { sym: 'r', zh: '浊辅音', tip: '舌尖向上卷但不碰上颚，双唇略收圆。', words: [{ w: 'red', ipa: '/red/', zh: '红色的' }] },
  { sym: 'j', zh: '半元音', tip: '像中文“衣”的起音，快速滑向后面的元音。', words: [{ w: 'yes', ipa: '/jes/', zh: '是的' }] },
  { sym: 'w', zh: '半元音', tip: '双唇收圆向前突出，再快速滑向后面的元音。', words: [{ w: 'we', ipa: '/wiː/', zh: '我们' }] }
];

export const PHONEME_GROUPS = [
  { key: 'mono', title: '单元音 · 12', desc: '舌位和唇形保持不变，分为长音（带 ː）与短音。', list: MONOPHTHONGS },
  { key: 'diph', title: '双元音 · 8', desc: '由一个元音滑向另一个元音，前重后轻。', list: DIPHTHONGS },
  { key: 'cons', title: '辅音 · 24', desc: '清辅音声带不振动，浊辅音声带振动。', list: CONSONANTS }
];