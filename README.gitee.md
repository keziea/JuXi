<div align="center">

<img src="build/icon-256.png" width="120" height="120" alt="句析图标" />

# 句析 · JuXi

### 英语语法句练工作台

**把一句话拆开，语法就懂了。**

<p>
  <a href="https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Setup.exe">
    <img src="docs/readme/btn-installer.png" width="290" alt="下载安装包" />
  </a>
  &nbsp;
  <a href="https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Source.zip">
    <img src="docs/readme/btn-archive.png" width="290" alt="下载压缩包" />
  </a>
</p>

<p><sub><strong>v1.4.0</strong> · 两个按钮都始终指向<strong>最新版</strong> · 安装包（Windows x64 安装程序，内置离线发音包 + 离线 OCR）· 压缩包（完整源码 ZIP）· 免费 · 数据只存本机</sub></p>

</div>

---

## ✨ 这是什么

**句析**是一款专注「拆句子学语法」的 Windows 桌面软件。它不让你背干巴巴的规则表，而是把一句英文切成**语块**，用四种动作反复过一遍，直到这句话真正变成你的：

> **看**（认语块）→ **猜**（判成分）→ **拼 · 填**（拼块成句 / 挖空填空）→ **写 · 听**（中译英默写 / 听写）

它还支持**导入整本书**：全新安装后书库是空的，你自己从电脑里选一本书（EPUB / TXT / DOCX / PDF 等常见格式都行；**整页是图片的扫描版 PDF 也能直接导**，本机离线识别、不用联网），软件自动抽字、按原书的 Lesson / Unit / 第 X 课拆成单元，一个单元一个单元地练——听写、中译英、英译中回译、综合闯关、混合挑战，**每个单元自己挑玩法**。

| 例句 | 中文 | 逐块拆解 |
|---|---|---|
| `There is a book on the desk.` | 桌子上有一本书。 | `[主语]There` / `[谓语]is` / `[宾语]a book` / `[状语]on the desk` |

---

## 🆕 v1.4.0：扫描版 PDF 离线识别拆课 · 发音人随你挑 · 导入页更简约

- 📷 **扫描版 PDF 现在能直接导了**：整页是图片、没有文字层的 PDF（比如《新概念英语》学生用书扫描件），软件自动走**本机离线 OCR**（内置 tesseract.js，不用联网、不用你先转格式）：逐页识别英文正文 + 中文「参考译文」，按 `Lesson N` 标题拆成一课一课，按说话人回合 / 句子拆成一句一行，并把译文**逐句配到英文上**。看图课没有译文就标「仅英文」，照样练听写、拼块、挖空。
- ⏱ **进度看得见、可中断续跑**：识别时显示进度条与“正在识别第 x 页 · 已完成 n / 总页数 · 已用 / 约剩时间”；整本约 15–30 分钟，**只想练前几课**可以点「取消识别」，把页码范围改小再点「重新识别」；识别过的页已缓存，第二次导同一本书几秒出结果。
- 🎙 **发音人可选、可试听**：设置 → 发音 → 「选择发音人」，不再只有美音 / 英音：**智能推荐 · 离线标准美音 · 离线标准英音 · 有道真人（美 / 英）· 百度整句 · 本机 Windows 系统语音逐个列出**（Zira / David / Mark……带 Natural 的自然语音排前面），每个发音人右边都有「试听」，试听句可自己改成任意英文；点一下卡片即选中并全局生效。
- 🧹 **导入页做减法**：去掉右侧常驻说明栏，改为折叠说明；单栏居中，「选书 → 识别 / 预览 → 导入书库」一条线走完，识别完成书名与导入按钮并排在同一行。
- 🔧 **细节修复**：对话课里 OCR 把一句读成两遍的半截句不再导致回合错位；参考译文栏只取栏目之后的中文行，看图课练习页里的说明文字不再混进句子。

> v1.3.0 的内置离线发音包（878 条）、四级音源链、断点续学、每日快照，以及更早的空书库、多格式导入、子路由自动导航（选 `E:\` 立即显示 `E:\JuXi`）全部保留。

---

## 🆕 v1.3.0：发音开箱可用 · 断点续学 · 每日快照

- 🔊 **内置离线发音包**：**878 条音频（美音 487 · 英音 391）**随安装包一起下载，装好就能断网朗读全部内置例句、单词与音标例词——不再依赖系统语音，也不用等联网。约 16 MB，双层发音（有道真人单词 + 百度清晰整句）。
- 🪜 **四级音源链**：`内置离线包 → 本机缓存 → 在线真人 → 系统语音`，任一级失败自动降级，界面实时标出“音源：内置离线包 / 本机缓存 / 在线真人音 / 系统语音”；设置页四张磁贴可强制只用某一级。
- 🎚 **练习页发音工具条**：美音 / 英音一键切、慢速 0.68×、重播按钮；`空格` 重播、`1`–`4` 选选项、`Enter` 继续。
- ⏯ **断点续学**：练到一半关掉软件，首页出现「继续上次 · 《讲名》」+“上次停在《X》第 n/m 步”，一键回到原地。
- 💾 **每日自动快照**：每天首启自动留一份，最多 7 天，设置页可回滚；重置数据前自动补一份，手滑也能救回。
- 🎵 **界面音效**：答对 / 答错 / 练完三种轻提示音（Web Audio 现场合成），可一键关闭。
- 🔎 **生词本更好用**：新增搜索框与「全部连读 / 停止连读」；点词弹窗打开即读，并可「慢速再读一遍」。

> v1.2.2 的空书库 + 多格式电子书导入、v1.2.1 的子路由自动导航（选 `E:\` 立即显示 `E:\JuXi`）全部保留。

---

## v1.2.2：空书库 + 任意常见电子书导入

- 📭 **初始书库为空、无示例书**：全新安装后没有任何内置书或示例书，第一本书由你自己选；内置 16 讲语法课程照旧保留。
- 📚 **多格式电子书直接导入**：支持 `TXT`、`MD`、`EPUB`、`DOCX`、`PDF`（文字版）、`HTML`、`FB2`、`ODT`、`RTF`；点击选书或把书拖进导入区即可，自动抽字并实时预览书名、单元数、句数。
- 🧱 **按原书结构拆单元**：EPUB 按 `spine` 章节顺序读取，Word 按 Heading / Title 转单元标题，PDF 按标题行识别 `Lesson / Unit / Chapter / 第 N 课`；中英文按序配对，一个单元一个单元练。
- 🔤 **中文编码自动识别**：TXT 自动识别 UTF-8、UTF-16 BOM 与 GB18030（兼容 GBK），老中文记事本文件也不乱码。
- 💬 **边界有中文提示**：`MOBI / AZW3` 提示先转 EPUB；扫描版 PDF 提示没有可提取的文字；加密或损坏文件、超过 300 MB 文件都会明确说明原因，不会偷偷失败。

> v1.2.1 的子路由自动导航继续保留：安装目录页点 **浏览** 选 `E:\` 后，路径框立即自动补成 `E:\JuXi`。

---

## v1.2.1：子路由自动导航（目录页可见）

安装时不用自己输英文文件夹名：在“选定安装位置”页点 **浏览** 选择任意文件夹，路径框会**立即自动补上 `JuXi`**——例如选 `E:\`，路径框马上显示 `E:\JuXi`；选 `D:\Apps`，马上显示 `D:\Apps\JuXi`，然后直接安装到这个子目录里：

```
<你选择的父目录>\          例如 E:\
└─ JuXi\                   ← 路径框自动补全，真实程序与卸载器都在这里
   ├─ 句析.exe
   ├─ resources\
   ├─ locales\
   └─ Uninstall 句析.exe
```

默认安装路径也是 `%LOCALAPPDATA%\Programs\JuXi`。桌面快捷方式、开始菜单快捷方式、安装完成页的“立即运行”和卸载信息里的程序图标都会**自动导航**到 `JuXi\句析.exe`；不会出现 `juxi-grammar\JuXi` 双层目录。卸载时清掉程序文件、快捷方式和卸载信息（若留下空的 `JuXi` 文件夹可直接删除），学习数据保留。

---

## v1.1.0：整本书导入 · 书库 · 多玩法

<table>
<tr>
<td width="50%"><img src="docs/screenshots/import.jpg" alt="导入整本书" /><br/><sub><b>导入整本书</b>：选书或拖入电子书，实时预览自动拆出的单元</sub></td>
<td width="50%"><img src="docs/screenshots/library.jpg" alt="书库" /><br/><sub><b>书库</b>：所有导入的书一目了然，带整书进度</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/book.jpg" alt="书目详情" /><br/><sub><b>书目 · 按单元练</b>：目录逐单元展示进度、通关标签与评级</sub></td>
<td width="50%"><img src="docs/screenshots/unit.jpg" alt="单元页" /><br/><sub><b>单元页五个入口</b>：综合闯关 / 中译英 / 英译中 / 听写 / 混合挑战</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/en2zh.jpg" alt="英译中回译" /><br/><sub><b>英译中回译</b>：看英文写中文，意译按相似度判对</sub></td>
<td width="50%"><img src="docs/screenshots/dashboard.jpg" alt="今日学习" /><br/><sub><b>今日学习</b>：今日目标环、间隔复习提醒与 16 讲语法地图</sub></td>
</tr>
</table>

- 📖 **书库与书目**：书卡、渐变书封、整书进度条、「继续学」自动定位到第一个未通关单元；单元目录逐行显示句数、是否含中文、本单元进度与最佳评级。
- 🎮 **五种玩法按单元任选**：
  - **综合闯关**：句析四步法完整过一遍；
  - **中译英默写**：看中文写英文，逐词对照差异；
  - **英译中回译**：看英文写中文，多解（`/ ／ | ｜ ; ；`）任选其一，相似度 ≥ 80% 判对；
  - **听写训练**：播放发音、慢速 0.7×、提示首词；
  - **混合挑战**：每句确定性随机抽 3 种题型，换着花样练。
- 🧩 **长单元自动分段**：书摘与长课文每 10 句一段，学完一段结算页出现「继续下一段」，全部段落学完该单元才算已通关。
- 🌐 **纯英文书也能练**：没有中文的句子自动跳过中英互译题型，改为默写 / 听写，其余玩法照常。

---

## 🎯 内置内容与资源

| 模块 | 内容 |
|---|---|
| **内置课程** | 16 讲 × 6 句 = **96 句**、**484 个语块**：基础篇 A1（be 动词 / There be / 名词冠词所有格 / 一般现在 / 现在进行 / 一般过去）、进阶篇 A2（一般将来 / 情态动词 / 现在完成 / 比较最高级 / 被动语态）、提升篇 B1（宾语从句 / 定语从句 / 状语从句 / 非谓语动词 / 虚拟语气与倒装），每讲配 3 张语法讲堂卡 |
| **句析四步法** | 看（认语块）→ 猜（判成分）→ 拼块成句 / 挖空填空 → 中译英默写 / 听写；单句评级 S / SS / SSS / A / B / C，经验值 XP |
| **间隔复习** | 8 级记忆等级（新句 → 长驻），间隔 8h / 1d / 3d / 7d / 14d / 30d；答错降级 15 分钟后再来 |
| **语法库** | 句子成分九类卡片、8 大时态、6 大句型、6 类从句、16 讲讲堂手风琴，例句均可朗读 |
| **音标教室** | 英式国际音标 **44 音**（12 单元音 + 8 双元音 + 24 辅音），每音标配中文定位、口型提示与多个可点读例词 |
| **生词本** | 解析页点句中任意单词弹出单词卡（音标、英文释义、朗读、星标收藏），本地缓存，可随时复习 |
| **语法来源（内置 8 个）** | English Grammar in Use · Cambridge Dictionary Grammar · Oxford Practice Grammar · 旋元佑《文法俱乐部》· 张道真《实用英语语法》· British Council LearnEnglish Grammar · Purdue OWL · 义务教育英语课程标准 2022 |
| **发音来源（内置 8 个）** | **内置离线发音包（878 条，装完可断网听）** · 有道发音（真人单词 / 短语）· 百度翻译发音（清晰整句）· Windows 系统离线语音（兜底）· Free Dictionary API（查词）· Cambridge Dictionary · Merriam-Webster · Oxford Learner's Dictionaries · BBC The Sounds of English；支持美式 / 英式、语速 0.60×–1.40×，四级音源自动降级 |

---

## 🚀 快速开始

1. 点顶部 **「下载安装包」** 下载 **`JuXi-Setup.exe`**（始终为最新版安装程序）；或点 **「下载压缩包」** 下载 **`JuXi-Source.zip`**（始终为最新版完整源码）。
2. 安装包双击即可安装；在“选定安装位置”页点「浏览」选 `E:\`（或任意目录），路径框会自动补成 `E:\JuXi`，安装后桌面与开始菜单快捷方式自动指向 `JuXi\句析.exe`，无需手动找路径。
3. 打开即学：首页点「开始第一讲」，或到「导入书籍」点击或拖入你自己的第一本书，按原书单元练。

> **压缩包怎么用**：`JuXi-Source.zip` 内含完整工程源码、文档、图标与截图资源，不包含 `node_modules`、`.github` 与打包产物；解压后按下方「开发与构建」执行 `npm install` 即可运行或自行打包。

> **安装提示**：安装包暂未做代码签名，若 Windows SmartScreen 提示“已保护你的电脑”，点「更多信息 → 仍要运行」即可。  
> 支持 Windows 10 / 11 64 位；**内置课程的发音已随安装包自带（878 条），断网也能听**；扫描版 PDF 的离线识别同样**完全在本机完成、不联网**。需要联网的只有「在线发音人（有道真人 / 百度整句）」「导入书籍里新句子的在线音」与「在线查词」，拿不到时自动降级为离线包或系统语音。

### 导入一本书：支持哪些格式

| 格式 | 说明 |
|---|---|
| `TXT` / `MD` | 自动识别 UTF-8 / UTF-16 BOM / GB18030（兼容 GBK） |
| `EPUB` | 读取 `container.xml → OPF → spine`，按章节顺序拆单元，`dc:title` 作书名 |
| `DOCX` | 读 `word/document.xml`，Heading / Title 段落转单元标题，`core.xml` 取书名 |
| `PDF`（文字版） | 读文字层，识别 `Lesson / Unit / Chapter / 第 N 课` 等标题行 |
| `PDF`（扫描版 / 图片版） | **v1.4.0 新增**：无文字层时自动走本机离线 OCR（tesseract.js，英文与中文分通道识别）→ 按 `Lesson N` 拆课、按句拆行、把「参考译文」逐句配到英文上；看图课无译文标「仅英文」；可取消、可改页码范围、已识别页有缓存 |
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

- **学习**：今日学习首页（今日目标环、四格统计、复习提醒、16 讲语法地图）、语法课程、书库、间隔复习
- **练习**：猜一猜 · 句子成分、拼块成句、挖空填空、中译英默写、英译中回译、听写训练、混合挑战、综合闯关、单句评级与结算页；键盘 `1`–`4` / `空格` / `Enter` 全程可用
- **发音**：**9+ 个发音人可选可试听**（智能推荐 / 离线标准美音 / 离线标准英音 / 有道真人美·英 / 百度整句 / 本机系统语音逐个列出）；内置离线包 878 条（断网可听）→ 本机缓存 → 在线真人 → 系统语音；练习页工具条可切美音 / 英音 / 慢速
- **顺手度**：断点续学（首页一键回到上次那一步）、每日自动快照（可回滚）、界面音效（可关）、生词本搜索与全部连读
- **导入**：TXT / MD / EPUB / DOCX / PDF（文字版 + **扫描版离线 OCR**）/ HTML / FB2 / ODT / RTF 多格式电子书选书或拖入；扫描版 PDF 进度条 + 可取消 + 页码范围 + 缓存续跑；粘贴单讲课程；解析预览后导入书库
- **查阅**：语法库、音标教室、生词本、权威资源
- **数据**：本地持久化（`localStorage` 键 `juxi.state.v1`）、导出 / 导入 JSON 备份、两步确认重置
- **外观**：晨雾（默认）/ 夜航 / 羊皮纸三套主题；字号 14–22px；动效 完整 / 轻量 / 关闭
- **性能**：动画只动 `transform` / `opacity`，主进程开启 GPU 光栅化与零拷贝，适配 **60–165Hz** 高刷新率
- **快捷键**：`Alt + ←` 返回上一页；解析阶段 `Enter` 继续；输入框 `Enter` 提交、`Shift + Enter` 换行

---

## 📚 文档体系

仓库 `docs/` 下共 8 篇文档，**00 总操作文档只管文档联动、不管 UI**，升级时联动更新：

| 编号 | 文档 | 管什么 |
|---|---|---|
| 00 | [总操作文档](docs/00_总操作文档.md) | 文档地图、依赖关系、变更影响矩阵、升级联动流程、唯一事实来源（SSOT） |
| 01 | [UI 设计文档](docs/01_UI设计文档.md) | 主题色板、字体字号、空间与组件规范、动效与高帧率原则、文案语气 |
| 02 | [用户操作文档](docs/02_用户操作文档.md) | 安装、每个页面怎么用、五种玩法与混合挑战、书籍导入与按单元练、常见问题 |
| 03 | [技术架构文档](docs/03_技术架构文档.md) | 技术栈、目录结构、进程模型与 IPC、状态存储、核心算法、电子书多格式解析、构建与打包 |
| 04 | [功能规格文档](docs/04_功能规格文档.md) | 功能清单（FR 编号）、输入 / 行为 / 结果 / 验收标准、边界与异常 |
| 05 | [课程与资源文档](docs/05_课程与资源文档.md) | 16 讲课程清单、数据字段规范、单讲与多格式电子书导入格式、语法 / 发音来源 |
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

> 产物输出到 `release/`：`JuXi-Setup-<version>.exe` 与免安装目录 `release/win-unpacked/句析.exe`。  
> 本机若 `npm run dist` 长时间卡在下载 Electron，请直接用 `npm run dist:local`。

### 项目结构

```
英语语法/
├─ electron/              主进程与预加载（无边框窗口、IPC、CSP、GPU 开关）
├─ src/
│  ├─ components/         图标、侧栏、题目组件（Guess / Chunk / Cloze / Recall / Dictation / TransExercise）
│  ├─ pages/              Dashboard / Courses / Books / Book / Unit / Learn / Review / Library / Phonetics / Resources / Import / Words / Stats / Settings
│  ├─ lib/                check（判定）/ srs（间隔复习）/ exercises（出题）/ importer（单讲与整本书拆章配对 + OCR 拆章装配）/ bookFile（多格式电子书解析）/ bookOcr（扫描版 PDF 版面解析：拆课 / 拆句 / 中英对齐）/ ocrBook（OCR 驱动）/ books / tts（发音人 + 四级音源链）/ useSay / sfx（界面音效）/ dict
│  ├─ state/              store（本地状态、持久化、导入导出、断点续学、每日快照、发音人迁移）
│  ├─ data/               内置 16 讲课程、44 音标、语法库、权威资源、audio-manifest（离线发音清单）
│  └─ styles.css          三主题变量与全部组件样式
├─ public/audio/          内置离线发音包 us/（487）uk/（391），构建时整体拷入 dist
├─ public/ocr/lang/       离线 OCR 语言包 eng / chi_sim（tesseract.js），构建时拷入 dist/ocr/lang
├─ scripts/               check-data / build-audio / ocr-assets / smoke / e2e / smoke-packaged（另有 _e2e-ocr.mjs 扫描版 PDF 演练脚本）
├─ build/                 应用图标（ico / png 多尺寸）与安装脚本 installer.nsh
├─ docs/                  00–07 文档 + README 截图与按钮图
└─ .github/               发布工作流（自动生成 Release 附件）
```

---

## 📦 两个压缩包/安装包入口说明

| 平台 | 安装包固定入口 | 压缩包固定入口 | 内容 |
|---|---|---|---|
| **GitHub** | `releases/latest/download/JuXi-Setup.exe` | `releases/latest/download/JuXi-Source.zip` | 安装包约 98 MB（含离线发音包与离线 OCR 语言包；已剔除浏览器专用 wasm.js，控制在 100 MB 内以适配 Gitee 附件上限）；压缩包约 20 MB（完整源码、文档与资源） |
| **Gitee** | `releases/download/latest/JuXi-Setup.exe` | `releases/download/latest/JuXi-Source.zip` | 同上，Gitee 镜像下载 |

---

## 📜 版本历史

| 版本 | 日期 | 主题 | 下载 |
|---|---|---|---|
| **v1.4.0**（最新） | 2026-12-30 | 扫描版 PDF 离线 OCR 拆课拆句 + 逐句中英配对（进度条 / 取消 / 页码范围 / 缓存续跑）；发音人可选可试听（离线 / 有道真人 / 百度整句 / 系统语音逐个列出）；导入页简化 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Setup.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Source.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.4.0) |
| v1.3.0 | 2026-12-30 | 发音开箱可用：内置离线发音包 878 条（断网可听）+ 四级音源链 + 练习页发音工具条；新增断点续学、每日自动快照、界面音效、生词本搜索与连读 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Setup.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/latest/JuXi-Source.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.3.0) |
| v1.2.2 | 2026-12-30 | 空书库 + 多格式电子书导入：移除示例书与示例文本，支持 TXT / MD / EPUB / DOCX / PDF / HTML / FB2 / ODT / RTF 选书或拖入，按原书章节自动拆单元 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.2) |
| v1.2.1 | 2026-12-30 | 子路由自动导航补全：安装目录页点“浏览”后路径框立即显示 `<所选目录>\JuXi`，程序与卸载器直接落在单层 `JuXi` 内 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.1) |
| v1.2.0 | 2026-12-30 | 子路由自动导航初版：安装后创建 `JuXi` 子目录并自动改写快捷方式、启动入口与卸载图标 | [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.2.0) |
| v1.1.0 | 2026-12-30 | 整本书导入、书库按单元练、英译中回译、混合挑战、长单元分段 | [下载安装包](https://gitee.com/azs_A/juxi/releases/download/v1.1.0/JuXi-Setup-1.1.0.exe) · [下载压缩包](https://gitee.com/azs_A/juxi/releases/download/v1.1.0/JuXi-Source.zip) · [版本页](https://gitee.com/azs_A/juxi/releases/tag/v1.1.0) |
| v1.0.0 | 2026-12-30 | 首个正式版：句析四步法 + 16 讲 96 句 + 双发音引擎 + 完整文档体系 | 首发本地安装包 `JuXi-Setup-1.0.0.exe` |

> 顶部两个按钮永远指向**最新版**：安装包固定入口为 `JuXi-Setup.exe`，压缩包固定入口为 `JuXi-Source.zip`。每次发版都会覆盖更新这两个固定名附件（同时保留带版本号的 `JuXi-Setup-<版本>.exe`），因此按钮链接无需随版本变化，历史版本可在 Releases 页面查看。

---

## 📄 声明

- 本软件为个人学习工具，内置课程与语法 / 音标讲解为原创整理，内置的语法与发音来源仅提供名称与官方链接，不转载受版权保护的原文。
- 软件不附带任何内置书籍或教材原文；导入的书籍、课文请确保你拥有用于个人学习的合法权利，请勿传播或商用，导入内容只保存在本机。
- 扫描版 PDF 的文字识别由开源引擎 **tesseract.js**（Apache-2.0）在本机离线完成，识别模型为 `@tesseract.js-data/eng` 与 `@tesseract.js-data/chi_sim`（Apache-2.0）；识别结果只保存在本机，不上传任何内容。识别质量受扫描件清晰度影响，可能有少量识别误差，请导入后对照原书核对。
- 第三方免费接口（有道发音、百度翻译发音、Free Dictionary API）不保证长期可用；内置离线发音包是**构建期从这些公开接口缓存下来的音频**，定位为个人学习用发音缓存，随安装包分发、不作商业音库；任一接口失效时软件自动降级到下一级音源。
- 开源协议：MIT。

<div align="center">
<br/>
<b>拆开一句话，语法就懂了。</b><br/>
<sub>如果句析对你有帮助，欢迎点个 ⭐ Star</sub>
</div>
