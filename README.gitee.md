<div align="center">

<img src="build/icon-256.png" width="120" height="120" alt="拾语图标" />

# 拾语 · Shiyu

### 单词与语法 · 句练工作台

**背单词 · 拆句子 · 练语法。**

<p>
  <a href="https://gitee.com/azs_A/juxi/releases/latest/download/Shiyu-Setup-1.8.0.exe">
    <img src="docs/readme/btn-installer.png" width="400" alt="下载安装包 Shiyu-Setup-1.8.0.exe" />
  </a>
  &nbsp;
  <a href="https://gitee.com/azs_A/juxi/releases/latest/download/Shiyu-Source-1.8.0.zip">
    <img src="docs/readme/btn-archive.png" width="400" alt="下载压缩包 Shiyu-Source-1.8.0.zip" />
  </a>
</p>

<p><sub><strong>v1.8.0</strong> · 两个按钮始终指向<strong>最新版</strong>，下载文件名自带版本号（<code>Shiyu-Setup-1.8.0.exe</code> / <code>Shiyu-Source-1.8.0.zip</code>）· 安装包（Windows x64 安装程序，内置离线发音包 + 离线 OCR）· 压缩包（完整源码 ZIP）· 免费 · 数据只存本机</sub></p>

</div>

---

## ✨ 这是什么

**拾语**（原「句析」，v1.7.0 起改名）是一款把**背单词**和**拆句子学语法**放在一起的 Windows 桌面软件：

- **背单词**：内置 3 个词库共 167 个核心词（A1 / A2 / B1）+ 我的生词本；按间隔重复自动排今天该复习的词和新词，支持新词自评、看英文选中文、看中文选英文、听音选英文、看义拼写、自由复习、词表搜索筛选与掌握度统计。
- **拆句子学语法**：把一句英文切成**语块**，按「看 → 猜 → 拼 / 填 → 写 / 听」四步反复过一遍；内置 16 讲 96 句语法课程，也能导入整本电子书，按原书 Lesson / Unit / 第 X 课拆成单元，每个单元自己选闯关类型：听写·选英文 / 听写·选中文 / 默写 / 看英文写中文 / 看中文写英文。
- **整本书导入**：支持 EPUB / TXT / DOCX / PDF / HTML 等常见格式；整页是图片的扫描版 PDF 也能直接导，本机离线 OCR 识别、不用联网，自动拆课拆句、逐句配对中文。
- **学习记录与全量备份**：记到哪本书哪一课哪一句、各闯关类型各自练到哪、背单词学过多少 / 掌握多少；设置里一键导出 ZIP 压缩包（书库 + 句子进度 + 闯关进度 + 单词进度 + 学习记录 + 统计 + 设置），换电脑直接导入整份恢复。

| 例句 | 中文 | 逐块拆解 |
|---|---|---|
| `There is a book on the desk.` | 桌子上有一本书。 | `[主语]There` / `[谓语]is` / `[宾语]a book` / `[状语]on the desk` |

---

## 🆕 v1.8.0：改名「拾语 / Shiyu」· 新图标 · 错题本 · 拼写重抄 · 接着背

- 🏷 **正式改名**：词句 → **拾语 / Shiyu**（名字取「一个个把词拾起来」）。软件名、窗口标题、标题栏、侧栏、快捷方式、安装目录、安装包、源码包、备份包全部改过来：
  - 安装包 `Shiyu-Setup-1.8.0.exe`（固定名 `Shiyu-Setup.exe`），源码包 `Shiyu-Source-1.8.0.zip`（固定名 `Shiyu-Source.zip`），备份包 `Shiyu-Backup-v1.8.0-日期.zip`。
  - 默认安装目录 `%LOCALAPPDATA%\Programs\Shiyu`，主程序 `拾语.exe`；安装时浏览选 `E:\` 仍自动补全为 `E:\Shiyu`。
  - 老数据自动搬家：v1.7.x 的 `%APPDATA%\ciju-study`、更早的 `juxi-grammar` / `句析` 目录，首次启动自动把学习状态、发音缓存、OCR 缓存搬到 `%APPDATA%\shiyu-study`，书库与进度一条不丢。
- 🖼 **新图标**：深墨绿底 + 米白翻开的书页 + 一点朱砂。16–1024px 全尺寸重制，任务栏、桌面、安装向导、标题栏、侧栏统一使用；侧栏 Logo 也换成同一枚书页图形，缩到 30px 仍分得清。
- 📕 **错题本**：答错过又还没背熟的词自动汇总成「错题本」，首页多一个「错题重练 · N 词」入口，词表新增「错题」筛选；错得多的词排前面，随时可以单独把错题过一轮。
- ✍️ **拼写答错要重抄**：拼写题写错后要照着正确拼写逐字抄一遍，「下一词」在抄对之前是灰的，抄对了才放行（设置 → 背单词目标里可关）。
- ⏯ **接着背**：一组没背完就退出/关窗口，回到背单词页会看到「上次这一组还剩 N 个词没背完」，点一下从断点接着背；进度存本地，7 天内有效，点「重新开始」就丢掉。
- ⌨️ **快捷键说明**：按 `?` 或点页面右上「快捷键」，随时看全部键盘操作。
- 🧹 **细节**：反馈文案区分「要重抄」与「不用重抄」；重抄框自动聚焦并把光标交给它；词表筛选记住当前词库；侧栏标语与版本号统一 1.8.0。
- **兼容**：数据格式仍是 manifest v5，v1.7.x 的备份 ZIP / JSON 直接能导入，不用手动迁移。

## 🆕 v1.7.1：背单词细节打磨（当时软件还叫「词句」）

- **答错自动回炉**：复习答错的词排到本组末尾，用「看英文选中文」再确认一遍，卡上标「回炉第 2 遍」；完成卡注明回炉了几个词。
- **题型不再跳**：修掉一个真 bug —— 原来答完拼写题后记忆阶段变化会当场把卡换成四选一，现在一张卡出卡即定题型。
- **拼写逐字比对**：拼错时给出「你写的／正确拼写」对照，对的字母绿、错的字母红。
- **生词本没释义也能背**：翻面后给提示框和「去生词本补查释义」按钮，不拿空释义去凑四选一。
- **词表「重新熟悉」**：进入复习的词可以一键退回「不认识」，10 分钟后重新考。
- **每日复习上限**：设置 → 背单词目标可选 20/40/60/80/120 词。
- **中途退出先问一句**、**连续天数**、**听音慢速再听**。
- **发布物**：`CiJu-Setup-1.7.1.exe` / `CiJu-Source-1.7.1.zip`（当时的旧名）。

## 🆕 v1.7.0：改名「词句 / CiJu」· 新增完整背单词

- 🏷 **改名**：句析 → 词句 / CiJu（v1.8.0 起再改为拾语 / Shiyu），安装目录 `%LOCALAPPDATA%\Programs\CiJu`，主程序 `词句.exe`。
- 📚 **背单词词库**：3 个内置词库「入门必会 · A1」56 词、「日常交流 · A2」56 词、「读写提升 · B1」55 词（共 167 个唯一词，全部来自内置 96 句里出现过的词）+「我的生词本」；每词配音标、词性、中文释义和自动匹配的课本原句例句。
- 🧠 **间隔重复**：0–8 阶段间隔（10 分钟、8 小时、1 天、2 天、4 天、7 天、15 天、30 天、60 天）；每天先排到期复习（默认上限 40）再补新词（默认 10，可在首页切 5 / 10 / 15 / 20 / 30）；今日额度用完还想学可点「再加 5 个新词」。
- 🃏 **新词卡**：自动发音 → 空格/回车翻面看中文与课本例句 → 1–4 四档自评。
- 🎯 **到期复习四题型**：看英文选中文、看中文选英文、听音选英文、看义拼写英文；答错回退 10 分钟后再来。
- 🔁 **自由复习与词表**：已学词可随时按最久未看再过一轮；词表支持搜索、按状态筛选、朗读。
- 📊 **记录与统计联动**：学习记录页「背单词进度」、学习统计页「背单词累计」六格卡。
- 🗜 **ZIP 备份升级 v5**：新增 `wordProgress`；`words.csv` 增加记忆阶段与复习列。


---

> v1.6.0 的点书先选闯关类型与按类型独立进度、v1.5.0 的学习记录与 ZIP 全量备份、v1.4.2 的 OCR 多核提速、v1.4.1 的整书拆到每课每句、v1.4.0 的扫描版 PDF 离线识别与发音人可选、v1.3.0 的内置离线发音包全部保留。

---

## 🎯 内置内容与资源

| 模块 | 内容 |
|---|---|
| **内置语法课程** | 16 讲 × 6 句 = **96 句**、**484 个语块**：基础篇 A1（be 动词 / There be / 名词冠词所有格 / 一般现在 / 现在进行 / 一般过去）、进阶篇 A2（一般将来 / 情态动词 / 现在完成 / 比较最高级 / 被动语态）、提升篇 B1（宾语从句 / 定语从句 / 状语从句 / 非谓语动词 / 虚拟语气与倒装），每讲配 3 张语法讲堂卡 |
| **内置背单词词库** | 3 个词库共 **167 个唯一词**：入门必会 · A1（56）、日常交流 · A2（56）、读写提升 · B1（55）；每词含英式音标、词性、中文释义、课本例句与原句翻译；另有「我的生词本」动态词库 |
| **句析四步法** | 看（认语块）→ 猜（判成分）→ 拼块成句 / 挖空填空 → 中译英默写 / 听写；单句评级 S / SS / SSS / A / B / C，经验值 XP |
| **句子间隔复习** | 8 级记忆等级（新句 → 长驻），间隔 8h / 1d / 3d / 7d / 14d / 30d；答错降级 15 分钟后再来 |
| **语法库** | 句子成分九类卡片、8 大时态、6 大句型、6 类从句、16 讲讲堂手风琴，例句均可朗读 |
| **音标教室** | 英式国际音标 **44 音**（12 单元音 + 8 双元音 + 24 辅音），每音标配中文定位、口型提示与多个可点读例词 |
| **生词本** | 解析页点句中任意单词弹出单词卡（音标、英文释义、朗读、星标收藏），本地缓存；内置词优先用词库中文释义，并可在背单词里继续复习 |
| **语法来源（内置 8 个）** | English Grammar in Use · Cambridge Dictionary Grammar · Oxford Practice Grammar · 旋元佑《文法俱乐部》· 张道真《实用英语语法》· British Council LearnEnglish Grammar · Purdue OWL · 义务教育英语课程标准 2022 |
| **发音来源（内置 8 个）** | **内置离线发音包（878 条，装完可断网听）** · 有道发音（真人单词 / 短语）· 百度翻译发音（清晰整句）· Windows 系统离线语音（兜底）· Free Dictionary API（查词）· Cambridge Dictionary · Merriam-Webster · Oxford Learner's Dictionaries · BBC The Sounds of English；支持美式 / 英式、语速 0.60×–1.40×，四级音源自动降级 |

---

## 🚀 快速开始

1. 点顶部 **「下载安装包」** 下载 **`Shiyu-Setup-1.8.0.exe`**（最新版安装程序，文件名自带版本号）；或点 **「下载压缩包」** 下载 **`Shiyu-Source-1.8.0.zip`**（最新版完整源码，文件名自带版本号）。旧链接用的固定名 `Shiyu-Setup.exe` / `Shiyu-Source.zip` 也同步保留，指向同一份最新版。
2. 安装包双击即可安装；在“选定安装位置”页点「浏览」选 `E:\`（或任意目录），路径框会自动补成 `E:\Shiyu`，安装后桌面与开始菜单快捷方式自动指向 `Shiyu\拾语.exe`。
3. 打开即学：首页点「开始第一讲」或「背单词」；也可以到「导入书籍」点击或拖入你自己的第一本书，按原书单元练。

> **压缩包怎么用**：`Shiyu-Source-1.8.0.zip`（同 `Shiyu-Source.zip`）内含完整工程源码、文档、图标与截图资源，不包含 `node_modules`、`.github` 与打包产物；解压后按下方「开发与构建」执行 `npm install` 即可运行或自行打包。

> **安装提示**：安装包暂未做代码签名，若 Windows SmartScreen 提示“已保护你的电脑”，点「更多信息 → 仍要运行」即可。  
> 支持 Windows 10 / 11 64 位；**内置课程的发音已随安装包自带（878 条），断网也能听**；扫描版 PDF 的离线识别同样**完全在本机完成、不联网**。需要联网的只有「在线发音人（有道真人 / 百度整句）」「导入书籍里新句子的在线音」与「在线查词」，拿不到时自动降级为离线包或系统语音。

### 导入一本书：支持哪些格式

| 格式 | 说明 |
|---|---|
| `TXT` / `MD` | 自动识别 UTF-8 / UTF-16 BOM / GB18030（兼容 GBK） |
| `EPUB` | 读取 `container.xml → OPF → spine`，按章节顺序拆单元，`dc:title` 作书名 |
| `DOCX` | 读 `word/document.xml`，Heading / Title 段落转单元标题，`core.xml` 取书名 |
| `PDF`（文字版） | 读文字层，识别 `Lesson / Unit / Chapter / 第 N 课` 等标题行 |
| `PDF`（扫描版 / 图片版） | 无文字层时自动走本机离线 OCR（tesseract.js，英文与中文分通道识别）→ 按 `Lesson N` 拆课、按句拆行、把「参考译文」逐句配到英文上；整本书目录页、生词页眉自动跳过，`Lesson 1…144` 每课单独成单元、课内逐句成行；看图课无译文标「仅英文」；**多核并行 OCR（最多 6 路）+ 缓存预检跳过重复渲染**；可取消、可改页码范围、已识别页有缓存 |
| `HTML` / `XHTML` | 读 `<title>`、`h1–h6` 与段落 / 列表块级文字 |
| `FB2` / `ODT` / `RTF` | 读取 `book-title` / `section`、`text:h` / `text:p`、基础 RTF 控制字 |
| `MOBI` / `AZW3` | 不直接解析，请先用 Calibre 等工具转成 EPUB 再导入 |

- 单元标题识别：`Lesson / Unit / Chapter / Part / Module / Section / Text / Passage / Dialogue / Reading` 开头、`第 N 课 / 单元 / 章…`、`#` Markdown 标题、短编号行 `1. 标题`、短全大写英文行。
- 单元内配对：`英文 ||| 中文`、英中混排一行、或英文段落在前中文段落在后按句序配对；只有英文的书同样可以练。
- 自己准备 TXT 时，可以按下面的写法（导入后书库会显示为《我的第一本英语读本》）：

```
# 我的第一本英语读本

Lesson 1 A new morning
Good morning, Tom. How are you today?
I am fine, thank you. And you?
I am fine too. It is a nice day.
Let us go to school together.
好的，早上好，汤姆。你今天好吗？
我很好，谢谢。你呢？
我也很好。今天天气真好。
我们一起去上学吧。
```

详细规则见 [02 用户操作文档](docs/02_用户操作文档.md) 与 [05 课程与资源文档](docs/05_课程与资源文档.md)。

---

## 🧭 功能一览

- **背单词**：今日计划（到期复习 + 新词）、新词卡四档自评、看英文选中文 / 看中文选英文 / 听音选英文 / 看义拼写四题型、拼写检查、自由复习、词表搜索筛选、生词本词库、每日新词上限设置、到期词数徽标、记录页与统计页背单词进度
- **学习**：今日学习首页（今日目标环、四格统计、复习提醒、背单词入口、16 讲语法地图）、**学习记录**（上次学到哪本书哪一课第几句、各闯关类型进度、书库/语法进度、背单词进度、最近记录时间线）、语法课程、书库、间隔复习
- **练习**：点书先选闯关类型（听写·选英文原句 / 听写·选中文意思 / 默写 / 看英文写中文 / 看中文写英文 + 听音写英文 / 综合闯关 / 混合挑战），每种类型独立记进度；另有猜一猜 · 句子成分、拼块成句、挖空填空、单句评级与结算页；键盘 `1`–`4` / `空格` / `Enter` 全程可用
- **发音**：**10 个发音人可选可试听**（智能推荐 / 离线标准美音 / 离线标准英音 / 有道真人美·英 / 百度整句美·英 / 本机系统语音逐个列出）；内置离线包 878 条（断网可听）→ 本机缓存 → 在线（有道/百度互为兜底）→ 系统语音；练习页工具条可切美音 / 英音 / 慢速
- **顺手度**：学习记录与位置标注（上次学到第几课第几句，记录页/首页/书库/书页/单元页都能看到并一键继续）、断点续学、每日自动快照（可回滚）、界面音效（可关）、生词本搜索与全部连读
- **导入**：TXT / MD / EPUB / DOCX / PDF（文字版 + **扫描版离线 OCR**）/ HTML / FB2 / ODT / RTF 多格式电子书选书或拖入；扫描版 PDF 进度条 + 可取消 + 页码范围 + 缓存续跑；**多核并行 OCR 提速约 3 倍，缓存预检二次导入几秒出结果**；整书按 `Lesson N` 拆到每课每句（新概念第一册实测 299 页 → 144 课 1692 句）；粘贴单讲课程；解析预览后导入书库
- **查阅**：语法库、音标教室、生词本、权威资源
- **数据**：完整状态存应用数据目录的 `juxi-state.json`（重启不丢书、不受浏览器 5MB 配额限制；首次启动自动迁移旧版「句析」数据）；**ZIP 全量备份**——「导出全部数据（ZIP 压缩包）」含 `manifest.json`、`state.json`、书库全部书与句子、内置 16 讲语法、生词本、全部学习记录、单词记忆进度与三份进度报告；「导入数据（ZIP / 旧版 JSON）」可选**整份覆盖**或**合并补入**；每日自动快照、两步确认重置
- **外观**：晨雾（默认）/ 夜航 / 羊皮纸三套主题；字号 14–22px；动效 完整 / 轻量 / 关闭
- **性能**：动画只动 `transform` / `opacity`，主进程开启 GPU 光栅化与零拷贝，适配 **60–165Hz** 高刷新率；OCR worker 池按 CPU 核数自动开 2–6 路并发
- **快捷键**：`Alt + ←` 返回上一页；解析阶段 `Enter` 继续；输入框 `Enter` 提交、`Shift + Enter` 换行；背单词 `空格` 翻释义、`1`–`4` 自评/选项、`Enter` 下一题、`Esc` 退出

---

## 📚 文档体系

仓库 `docs/` 下共 8 篇文档，**00 总操作文档只管文档联动、不管 UI**，升级时联动更新：

| 编号 | 文档 | 管什么 |
|---|---|---|
| 00 | [总操作文档](docs/00_总操作文档.md) | 文档地图、依赖关系、变更影响矩阵、升级联动流程、唯一事实来源（SSOT） |
| 01 | [UI 设计文档](docs/01_UI设计文档.md) | 主题色板、字体字号、空间与组件规范、动效与高帧率原则、文案语气 |
| 02 | [用户操作文档](docs/02_用户操作文档.md) | 安装、每个页面怎么用、背单词、闯关类型、书籍导入与按单元练、常见问题 |
| 03 | [技术架构文档](docs/03_技术架构文档.md) | 技术栈、目录结构、进程模型与 IPC、状态存储、核心算法、电子书多格式解析、构建与打包 |
| 04 | [功能规格文档](docs/04_功能规格文档.md) | 功能清单（FR 编号）、输入 / 行为 / 结果 / 验收标准、边界与异常 |
| 05 | [课程与资源文档](docs/05_课程与资源文档.md) | 16 讲课程清单、背单词词库（167 词）、数据字段规范、导入格式、语法 / 发音来源 |
| 06 | [测试验收文档](docs/06_测试验收文档.md) | 自检脚本、最近一次执行结果、手工验收清单、已知问题、回归范围 |
| 07 | [更新日志](docs/07_更新日志.md) | 每个版本的新增 / 变更 / 修复 / 已知问题 / 升级注意 |

---

## 🛠 开发与构建

环境要求：Node.js ≥ 20、npm ≥ 10、Windows 10 / 11 x64。

```bash
# 安装依赖
npm install

# 开发模式（Vite + Electron 热更新）
npm run dev

# 仅构建渲染层
npm run build:renderer

# 数据校验 / 冒烟 / 端到端 / 打包产物冒烟
npm run check:data
npm run smoke
npm run e2e
npm run smoke:packaged

# 打包 Windows 安装包（本机使用 dist:local，跳过在线下载 Electron）
npm run dist:local
```

> 改了内置课程、单词或音标例词后，先跑 `npm run audio:build` 重新生成内置离线发音包（增量、可反复跑），否则新文本没有离线音频。

> 离线 OCR 语言包（`public/ocr/lang/eng.traineddata.gz`、`chi_sim.traineddata.gz`）已随仓库提供；在新环境重新准备时执行 `npm run ocr:assets`（从 `@tesseract.js-data/*` 拷入）。**`build.asar` 必须保持 `false`**，否则打包版读不到 tesseract 的 worker 与语言包。

> 产物输出到 `release/`：`Shiyu-Setup-<version>.exe` 与免安装目录 `release/win-unpacked/拾语.exe`。  
> 本机若 `npm run dist` 长时间卡在下载 Electron，请直接用 `npm run dist:local`。

### 项目结构

```
英语语法/
├─ electron/              主进程与预加载（无边框窗口、IPC、CSP、GPU 开关、旧版数据迁移）
├─ src/
│  ├─ components/         图标、侧栏、题目组件（Guess / Chunk / Cloze / Recall / Dictation / TransExercise / ListenExercise / ModeChooser）
│  ├─ pages/              Dashboard / Vocab / Courses / Books / Book / Unit / Learn / Review / Records / Library / Phonetics / Resources / Import / Words / Stats / Settings
│  ├─ lib/                check / srs / exercises / modes / vocab（背词调度）/ backupZip（ZIP 备份）/ importer / bookFile / bookOcr / ocrBook / books / tts / useSay / sfx / dict
│  ├─ state/              store（本地状态、持久化、单词与闯关进度、导入导出、断点续学、每日快照）
│  ├─ data/               内置 16 讲课程、背单词词库 vocab.ts（167 词）、44 音标、语法库、权威资源、audio-manifest（离线发音清单）
│  └─ styles.css          三主题变量与全部组件样式
├─ public/audio/          内置离线发音包 us/（487）uk/（391），构建时整体拷入 dist
├─ public/ocr/lang/       离线 OCR 语言包 eng / chi_sim（tesseract.js），构建时拷入 dist/ocr/lang
├─ scripts/               check-data / build-audio / ocr-assets / smoke / e2e / smoke-packaged / _e2e-vocab / _e2e-modes / _e2e-data / _e2e-persist
├─ build/                 应用图标（ico / png 多尺寸）与安装脚本 installer.nsh
├─ docs/                  00–07 文档 + README 截图与按钮图
└─ .github/               发布说明
```

---

## 📦 两个压缩包/安装包入口说明

| 平台 | 安装包入口（带版本号 · 始终最新） | 压缩包入口（带版本号 · 始终最新） | 固定名兼容入口 | 内容 |
|---|---|---|---|---|
| **GitHub** | `releases/latest/download/Shiyu-Setup-1.8.0.exe` | `releases/latest/download/Shiyu-Source-1.8.0.zip` | `releases/latest/download/Shiyu-Setup.exe` · `releases/latest/download/Shiyu-Source.zip` | 安装包约 98 MB（含离线发音包与离线 OCR 语言包；已剔除浏览器专用 wasm.js，控制在 100 MB 内以适配 Gitee 附件上限）；压缩包约 18–19 MB（完整源码、文档与资源） |
| **Gitee** | `releases/download/latest/Shiyu-Setup-1.8.0.exe` | `releases/download/latest/Shiyu-Source-1.8.0.zip` | `releases/download/latest/Shiyu-Setup.exe` · `releases/download/latest/Shiyu-Source.zip` | 同上，Gitee 镜像下载 |

---

## 📜 版本历史

| 版本 | 日期 | 主题 | 下载 |
|---|---|---|---|
| **v1.8.0**（最新） | 2026-12-31 | 改名「拾语 / Shiyu」+ 全尺寸新图标 + 侧栏书页 Logo；新增错题本重练、拼写答错必重抄、接着背（断点续接）、快捷键说明面板；词句 → 拾语全量替换（安装目录 / 主程序 / 备份包 / 文档）；迁移 ciju-study 旧数据 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Setup-1.8.0.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Source-1.8.0.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.8.0) |
| v1.7.1 | 2026-12-31 | 背单词细节打磨：答错回炉重考、题型冻结（修答完换题型的 bug）、拼写逐字比对、生词本无释义词题型降级、词表「重新熟悉」、听音慢速、每日复习上限、退出确认、连续天数 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Setup-1.8.0.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Source-1.8.0.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.8.0) |
| v1.7.0 | 2026-12-31 | 改名「词句 / CiJu」（v1.8.0 起再改为拾语 / Shiyu）；新增完整背单词（3 词库 167 词 + 生词本、间隔重复、新词自评、四题型、拼写、词表、记录/统计联动）；ZIP v5 含 `wordProgress`；旧版「句析」数据自动迁移 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Setup-1.8.0.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/latest/Shiyu-Source-1.8.0.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.8.0) |
| v1.6.0 | 2026-12-31 | 重做「开始闯关」：点书先选类型再列单元；四种主模式（听写·选英文原句 / 听写·选中文意思 / 默写 / 看英文写中文 / 看中文写英文）+ 听音写英文 / 综合闯关 / 混合挑战；每种类型独立记进度（`modeProgress`） | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.6.0) |
| v1.5.0 | 2026-12-31 | 修复导入书在书库不出现/重启丢失（状态改存 `juxi-state.json`）；新增「学习记录」页与各页“上次学到第几课第几句”标注；数据导出/导入改为 ZIP 全量压缩包（兼容旧 JSON，整份覆盖 / 合并补入） | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.5.0) |
| v1.4.2 | 2026-12-31 | README 下载按钮放大到 400px；扫描版 PDF 多核并行 OCR 提速约 3 倍 + 缓存预检二次导入几秒出结果；数据导出 / 导入改走系统文件对话框并支持整份覆盖 / 合并补入；下载文件名带版本号 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.4.2) |
| v1.4.1 | 2026-12-31 | 整书扫描版 PDF 拆课拆句补强（新概念第一册 299 页 → 144 课、1692 句、1129 句带中文；目录页 / 页眉 / 漏课 / 译文标题全修）；在线发音修复（有道长句回退百度整句、新增「百度整句 · 英音」，共 10 个发音人磁贴） | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.4.1) |
| v1.4.0 | 2026-12-30 | 扫描版 PDF 离线 OCR 拆课拆句 + 逐句中英配对（进度条 / 取消 / 页码范围 / 缓存续跑）；发音人可选可试听（离线 / 有道真人 / 百度整句 / 系统语音逐个列出）；导入页简化 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.4.0) |
| v1.3.0 | 2026-12-30 | 发音开箱可用：内置离线发音包 878 条（断网可听）+ 四级音源链 + 练习页发音工具条；新增断点续学、每日自动快照、界面音效、生词本搜索与连读 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.3.0) |
| v1.2.2 | 2026-12-30 | 空书库 + 多格式电子书导入：移除示例书与示例文本，支持 TXT / MD / EPUB / DOCX / PDF / HTML / FB2 / ODT / RTF 选书或拖入，按原书章节自动拆单元 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.2) |
| v1.2.1 | 2026-12-30 | 子路由自动导航补全：安装目录页点“浏览”后路径框立即显示 `<所选目录>\Shiyu`，程序与卸载器直接落在单层子目录内 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.1) |
| v1.2.0 | 2026-12-30 | 子路由自动导航初版：安装后创建英文子目录并自动改写快捷方式、启动入口与卸载图标 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.0) |
| v1.1.0 | 2026-12-30 | 整本书导入、书库按单元练、英译中回译、混合挑战、长单元分段 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.1.0) |
| v1.0.0 | 2026-12-30 | 首个正式版：句析四步法 + 16 讲 96 句 + 双发音引擎 + 完整文档体系 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.0.0) |

> 顶部两个按钮永远指向**最新版且文件名带版本号**：本版为 `Shiyu-Setup-1.8.0.exe` 与 `Shiyu-Source-1.8.0.zip`，每次发版都会同时上传「带版本号的新附件」与「固定名附件（`Shiyu-Setup.exe` / `Shiyu-Source.zip`，兼容旧链接）」，并把 README 按钮链接改到新版本号；历史版本可在各平台的 Releases 页面按当时版本下载。

---

## 📄 声明

- 本软件为个人学习工具，内置课程、背单词词库与语法 / 音标讲解为原创整理，内置的语法与发音来源仅提供名称与官方链接，不转载受版权保护的原文。
- 软件不附带任何内置书籍或教材原文；导入的书籍、课文请确保你拥有用于个人学习的合法权利，请勿传播或商用，导入内容只保存在本机。
- 扫描版 PDF 的文字识别由开源引擎 **tesseract.js**（Apache-2.0）在本机离线完成，识别模型为 `@tesseract.js-data/eng` 与 `@tesseract.js-data/chi_sim`（Apache-2.0）；识别结果只保存在本机，不上传任何内容。识别质量受扫描件清晰度影响，可能有少量识别误差，请导入后对照原书核对。
- 第三方免费接口（有道发音、百度翻译发音、Free Dictionary API）不保证长期可用；内置离线发音包是**构建期从这些公开接口缓存下来的音频**，定位为个人学习用发音缓存，随安装包分发、不作商业音库；任一接口失效时软件自动降级到下一级音源。
- 开源协议：MIT。

<div align="center">
<br/>
<b>背单词 · 拆句子 · 练语法。</b><br/>
<sub>如果拾语对你有帮助，欢迎点个 ⭐ Star</sub>
</div>
