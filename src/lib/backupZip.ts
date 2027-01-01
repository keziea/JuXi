import JSZip from 'jszip';
import { State, StudyRecord, Unit } from '../types';
import { BUILTIN_BOOKS, BUILTIN_UNITS, PACKS } from '../data/curriculum';
import { listBooks } from './books';
import { isDrillMode, modeName, modeBookStats, SESSION_MODES } from './modes';
import { exportState, summaryOfState } from '../state/store';
import { deckList, deckStats, formatWordDue, WORD_STAGE_NAMES } from './vocab';

function iso(at: number): string {
  if (!at) return '';
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function csvCell(v: any): string {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function csv(rows: any[][]): string {
  return '\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

function learnedIn(u: Unit, progress: State['progress']): number {
  return u.sentences.filter((s) => progress[s.id] && progress[s.id].lv > 0).length;
}

function unitLastRecord(state: State, unit: Unit): StudyRecord | undefined {
  return (state.records || []).find((r) => r.unitId === unit.id);
}

function buildStudyReport(state: State, appVersion: string): string {
  const s = summaryOfState(state);
  const lp = state.lastPos;
  const books = listBooks(state);
  const lines: string[] = [];
  lines.push('# 鹿鸣 · 学习报告', '');
  lines.push(`- 导出时间：${iso(Date.now())}`);
  lines.push(`- 软件版本：v${appVersion}`);
  lines.push(`- 书库书籍：${books.length} 本（含鹿鸣自编 ${BUILTIN_BOOKS.length} 册）；导入单元：${state.imported.length} 个；鹿鸣自编课程：${BUILTIN_UNITS.length} 课（${BUILTIN_UNITS.reduce((n, u) => n + u.sentences.length, 0)} 句）`);
  lines.push(`- 已学句子：${s.progress} 句；学过的课：${s.lessons} 节；生词本：${s.words} 条；学习记录：${s.records || 0} 条`);
  lines.push(`- 背单词：学过 ${s.wordProgress || 0} 个词，已掌握 ${s.wordMastered || 0} 个词`);
  lines.push(`- 累计 XP：${state.stats.xp || 0}；连续打卡：${state.stats.streak || 0} 天`, '');
  lines.push('## 背单词进度', '');
  const now = Date.now();
  for (const d of deckList(state)) {
    const st = deckStats(state, d.id, now);
    lines.push(`- ${d.name}：学过 ${st.learned} / ${st.total} 词，已掌握 ${st.mastered} 词，待复习 ${st.due} 词，未学 ${st.unseen} 词`);
  }
  lines.push('');
  lines.push('## 按闯关类型进度（每种类型独立记录）', '');
  const allUnits = [...BUILTIN_UNITS, ...state.imported];
  for (const m of SESSION_MODES) {
    if (!isDrillMode(m)) continue;
    const ms = modeBookStats(state, allUnits, m);
    lines.push(`- ${modeName(m)}：已练 ${ms.done} / ${ms.total} 句（${ms.pct}%），已通过 ${ms.passedUnits} / ${ms.totalUnits} 课`);
  }
  lines.push('');
  lines.push('## 上次学到', '');
  if (lp) {
    const book = lp.bookId ? books.find((b) => b.id === lp.bookId) : undefined;
    lines.push(`- 位置：${book ? `《${book.title}》` : lp.pack || '鹿鸣课程'} · ${lp.unitTitle}`);
    lines.push(`- 句子：第 ${lp.sentenceIndex} / ${lp.sentenceTotal} 句（${modeName(lp.mode)}）`);
    lines.push(`- 时间：${iso(lp.at)}`);
  } else {
    lines.push('- 还没有学习位置记录。');
  }
  lines.push('', '## 书库书籍一览', '');
  if (!books.length) lines.push('- 书库暂无书籍。');
  for (const b of books) {
    const total = b.units.reduce((n, u) => n + u.sentences.length, 0);
    const learned = b.units.reduce((n, u) => n + learnedIn(u, state.progress), 0);
    const pct = total ? Math.round((learned / total) * 100) : 0;
    const done = b.units.filter((u) => state.lessons[u.id]?.done).length;
    lines.push(`- 《${b.title}》：${b.units.length} 课 / ${total} 句，已学 ${learned} 句（${pct}%），已通关 ${done} 课`);
  }
  lines.push('', '## 鹿鸣自编课程一览', '');
  for (const pack of PACKS) {
    const list = pack.ids.map((id) => BUILTIN_UNITS.find((u) => u.id === id)).filter(Boolean) as Unit[];
    const total = list.reduce((n, u) => n + u.sentences.length, 0);
    const learned = list.reduce((n, u) => n + learnedIn(u, state.progress), 0);
    lines.push(`- ${pack.name}（${pack.desc}）：已学 ${learned}/${total} 句`);
  }
  lines.push('', '## 最近学习记录（最多 50 条）', '');
  if (!state.records?.length) lines.push('- 暂无学习记录。');
  for (const r of (state.records || []).slice(0, 50)) {
    lines.push(`- ${iso(r.at)} · ${r.unitTitle} · 第 ${r.sentenceIndex}/${r.sentenceTotal} 句 · ${modeName(r.mode)}${r.rank ? ` · 评级 ${r.rank}` : ''}`);
    lines.push(`  - ${r.en}`);
    if (r.zh) lines.push(`  - ${r.zh}`);
  }
  lines.push('');
  return lines.join('\n');
}

function buildBooksReport(state: State): string {
  const books = listBooks(state);
  const lines: string[] = ['# 鹿鸣 · 书库进度', ''];
  lines.push('每本书按课列出：已学句数、评级、通关状态、最近学习时间与上次学到的句子。全部单元与句子正文见 `data/books.json` 与 `state.json`。', '');
  if (!books.length) lines.push('书库暂无书籍。');
  for (const b of books) {
    const total = b.units.reduce((n, u) => n + u.sentences.length, 0);
    const learned = b.units.reduce((n, u) => n + learnedIn(u, state.progress), 0);
    const done = b.units.filter((u) => state.lessons[u.id]?.done).length;
    const pct = total ? Math.round((learned / total) * 100) : 0;
    lines.push(`## 《${b.title}》`, '');
    lines.push(`- 共 ${b.units.length} 课、${total} 句；已学 ${learned} 句（${pct}%）；已通关 ${done} 课`);
    if (state.lastPos?.bookId === b.id) lines.push(`- 上次学到：${state.lastPos.unitTitle} · 第 ${state.lastPos.sentenceIndex} / ${state.lastPos.sentenceTotal} 句（${iso(state.lastPos.at)}）`);
    lines.push('', '| 课 | 单元标题 | 句数 | 已学 | 评级 | 状态 | 最近学习 | 最近所在句 |', '|---|---|---:|---:|---|---|---|---|');
    b.units.forEach((u, i) => {
      const n = u.sentences.length;
      const got = learnedIn(u, state.progress);
      const l = state.lessons[u.id];
      const r = state.lastPos?.unitId === u.id ? state.lastPos : unitLastRecord(state, u);
      const status = l?.done ? '已通关' : got > 0 ? '学习中' : '未开始';
      lines.push(`| ${i + 1}${u.ord ? `（书序 ${u.ord}）` : ''} | ${u.title.replace(/\|/g, '\\|')} | ${n} | ${got} | ${l?.best || '—'} | ${status} | ${iso(l?.lastAt || 0) || '—'} | ${r ? `第 ${r.sentenceIndex}/${r.sentenceTotal} 句` : '—'} |`);
    });
    lines.push('');
  }
  return lines.join('\n');
}

function buildGrammarReport(state: State): string {
  const lines: string[] = ['# 鹿鸣 · 自编课程进度', ''];
  lines.push(`鹿鸣自编八阶阶梯课程（〇阶 A0- → 七阶 B1+）共 ${BUILTIN_BOOKS.length} 阶 ${BUILTIN_UNITS.length} 课 ${BUILTIN_UNITS.reduce((n, u) => n + u.sentences.length, 0)} 句，按课列出每句的学习状态。完整句子、语块与语法点见 \`data/grammar-lessons.json\`。`, '');
  for (const pack of PACKS) {
    const list = pack.ids.map((id) => BUILTIN_UNITS.find((u) => u.id === id)).filter(Boolean) as Unit[];
    const total = list.reduce((n, u) => n + u.sentences.length, 0);
    const learned = list.reduce((n, u) => n + learnedIn(u, state.progress), 0);
    lines.push(`## ${pack.name}（${pack.desc}）`, '');
    lines.push(`- 已学 ${learned}/${total} 句`, '');
    for (const u of list) {
      const n = u.sentences.length;
      const got = learnedIn(u, state.progress);
      const l = state.lessons[u.id];
      const r = state.lastPos?.unitId === u.id ? state.lastPos : unitLastRecord(state, u);
      lines.push(`### ${u.title}`, '');
      lines.push(`- ${n} 句；已学 ${got} 句；评级 ${l?.best || '—'}；${l?.done ? '已通关' : got ? '学习中' : '未开始'}；最近 ${iso(l?.lastAt || 0) || '—'}${r ? `；上次学到第 ${r.sentenceIndex}/${r.sentenceTotal} 句` : ''}`, '');
      u.sentences.forEach((s, i) => {
        const p = state.progress[s.id];
        const tag = p && p.lv > 0 ? `已学 · lv${p.lv}${p.best ? ` · ${p.best}` : ''}` : '未学';
        lines.push(`${i + 1}. [${tag}] ${s.en}${s.zh ? ` —— ${s.zh}` : ''}`);
      });
      lines.push('');
    }
  }
  return lines.join('\n');
}

function buildRecordsCsv(state: State): string {
  const rows: any[][] = [['时间', '所属', '单元标题', '书内课序', '第几句', '本课总句数', '玩法', '评级', '是否完成', '英文原句', '中文']];
  for (const r of state.records || []) {
    rows.push([iso(r.at), r.pack || '鹿鸣课程', r.unitTitle, r.lessonOrd || '', r.sentenceIndex, r.sentenceTotal, modeName(r.mode), r.rank || '', r.ok === false ? '否' : '是', r.en, r.zh || '']);
  }
  return csv(rows);
}

function buildWordsCsv(state: State): string {
  const rows: any[][] = [['单词', '音标', '释义', '加入时间', '记忆阶段', '下次复习', '会/对次数', '忘/错次数']];
  const list = Object.values(state.words || {});
  const seen = new Set<string>();
  for (const w of list) {
    const key = w.word.toLowerCase();
    seen.add(key);
    const p = state.wordProgress?.[key];
    rows.push([
      w.word,
      w.phonetic || '',
      w.def || '',
      iso(w.at),
      p ? WORD_STAGE_NAMES[Math.min(8, Math.max(0, p.stage || 0))] : '未学',
      p ? iso(p.due) : '',
      p ? p.correct || 0 : 0,
      p ? p.wrong || p.lapses || 0 : 0
    ]);
  }
  // 内置词库里背过、但没收藏进生词本的词也一起导出，保证换电脑后单词进度可核对
  for (const [word, p] of Object.entries(state.wordProgress || {})) {
    if (seen.has(word)) continue;
    const prog = p as { stage?: number; due?: number; correct?: number; wrong?: number; lapses?: number };
    rows.push([
      word,
      '',
      '',
      '',
      WORD_STAGE_NAMES[Math.min(8, Math.max(0, prog.stage || 0))],
      prog.due ? iso(prog.due) : '',
      prog.correct || 0,
      prog.wrong || prog.lapses || 0
    ]);
  }
  return csv(rows);
}

function buildBooksJson(state: State): string {
  const books = listBooks(state);
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      books: books.map((b) => ({
        id: b.id,
        title: b.title,
        createdAt: b.createdAt,
        unitCount: b.units.length,
        units: b.units.map((u) => ({
          id: u.id,
          ord: u.ord,
          pack: u.pack,
          title: u.title,
          subtitle: u.subtitle,
          pattern: u.pattern,
          guide: u.guide,
          sentences: u.sentences
        }))
      }))
    },
    null,
    2
  );
}

function buildGrammarJson(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      packs: PACKS,
      lessons: BUILTIN_UNITS
    },
    null,
    2
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)) as any);
  }
  return btoa(bin);
}

export interface BuiltArchive {
  base64: string;
  blob: Blob;
  bytes: number;
  defaultName: string;
  summary: ReturnType<typeof summaryOfState>;
}

/** 把整份学习数据（书库全部书与单元句子、进度、内置语法课程、生词本、统计、设置、学习记录）打成 ZIP 压缩包 */
export async function buildBackupZip(state: State, appVersion: string): Promise<BuiltArchive> {
  const zip = new JSZip();
  const now = new Date();
  const p2 = (n: number) => String(n).padStart(2, '0');
  const dateTag = `${now.getFullYear()}${p2(now.getMonth() + 1)}${p2(now.getDate())}`;
  const exportedAt = now.toISOString();
  const summary = summaryOfState(state);
  const stateWithVersion: State = { ...state, records: state.records || [], lastPos: state.lastPos };
  const stateJson = exportState(stateWithVersion, appVersion);

  const contents = [
    'manifest.json',
    'state.json',
    'data/books.json',
    'data/grammar-lessons.json',
    'data/words.csv',
    'data/records.csv',
    'report/学习报告.md',
    'report/书库进度.md',
    'report/鹿鸣课程进度.md'
  ];
  const manifest = {
    // v2.0.0：品牌升级为鹿鸣 / Luming（旧版 juxi-full-backup 备份仍可照常导入，读取端只认 state.json 内容）
    app: 'luming',
    kind: 'luming-full-backup',
    version: 6,
    appVersion,
    exportedAt,
    summary: { ...summary, books: summary.books, importedUnits: state.imported.length, grammarLessons: BUILTIN_UNITS.length, builtinBooks: BUILTIN_BOOKS.length },
    lastPos: state.lastPos || null,
    contents
  };

  zip.file('manifest.json', JSON.stringify(manifest, null, 2));
  zip.file('state.json', stateJson);
  zip.file('data/books.json', buildBooksJson(state));
  zip.file('data/grammar-lessons.json', buildGrammarJson());
  zip.file('data/words.csv', buildWordsCsv(state));
  zip.file('data/records.csv', buildRecordsCsv(state));
  zip.file('report/学习报告.md', buildStudyReport(state, appVersion));
  zip.file('report/书库进度.md', buildBooksReport(state));
  zip.file('report/鹿鸣课程进度.md', buildGrammarReport(state));

  const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  const blob = new Blob([buf], { type: 'application/zip' });
  return {
    base64: bytesToBase64(bytes),
    blob,
    bytes: bytes.length,
    defaultName: `Luming-Backup-v${appVersion}-${dateTag}.zip`,
    summary
  };
}

/** 从 ZIP 压缩包字节 / base64 中取出 state.json 文本 */
export async function readStateFromZip(input: Uint8Array | ArrayBuffer | string): Promise<string | null> {
  let zip: JSZip;
  if (typeof input === 'string') zip = await JSZip.loadAsync(input, { base64: true });
  else zip = await JSZip.loadAsync(input);
  const direct = zip.file('state.json');
  if (direct) {
    const text = await direct.async('string');
    if (text && text.trim()) return text;
  }
  // 兼容：状态文件被改名或放在子目录，扫描所有 json 找带 state 的那份
  const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir && /\.json$/i.test(n) && !/grammar-lessons|books\.json|manifest/i.test(n));
  for (const n of names) {
    try {
      const text = await zip.files[n].async('string');
      const j = JSON.parse(text);
      if (j && typeof j === 'object' && (j.state?.settings || j.settings)) return text;
    } catch {}
  }
  return null;
}

/** 浏览器降级：读取用户选择的本地文件（zip 或旧 json） */
export async function readStateFromFile(f: File): Promise<string | null> {
  const buf = await f.arrayBuffer();
  const u8 = new Uint8Array(buf);
  const isZip = u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4b;
  if (isZip) return readStateFromZip(u8);
  return new TextDecoder('utf-8').decode(u8);
}
