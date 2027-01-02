/**
 * 鹿鸣 v3.0.0 · 主进程数据库层
 * 技术选型：sql.js（SQLite 官方 C 源码编译成 WebAssembly）
 *   —— 免原生编译，打包即用，断网可用；数据落在 %APPDATA%\luming-study\data\luming.db
 * 事务 + 写盘：每次写入后 db.export() 落临时文件再 rename，保证不半截写坏。
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

let SQL = null;
let db = null;
let dbFile = '';
let ready = false;
let bootError = null;
let lastSaveAt = 0;
let saveCounter = 0;

const SCHEMA_VERSION = 1;

function nowStr(d) {
  const t = d || new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}:${p(t.getSeconds())}`;
}
function dateStr(d) {
  return nowStr(d).slice(0, 10);
}

function dataDir(app) {
  return path.join(app.getPath('userData'), 'data');
}
function defaultBackupDir() {
  return path.join(os.homedir(), 'Documents', 'Luming', 'backups');
}

/* ── WASM 定位 ─────────────────────────────────────────── */
function wasmCandidates() {
  return [
    path.join(__dirname, 'db', 'sql-wasm.wasm'),
    path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    path.join(process.resourcesPath || '', 'app', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
  ];
}
function resolveWasm() {
  for (const p of wasmCandidates()) {
    try { if (p && fs.existsSync(p)) return p; } catch {}
  }
  return null;
}

/* ── 基础封装 ─────────────────────────────────────────── */
function all(sql, params) {
  const st = db.prepare(sql);
  try {
    if (params && params.length) st.bind(params);
    const out = [];
    while (st.step()) out.push(st.getAsObject());
    return out;
  } finally { st.free(); }
}
function one(sql, params) {
  const rows = all(sql, params);
  return rows[0] || null;
}
function run(sql, params) {
  const st = db.prepare(sql);
  try {
    if (params && params.length) st.bind(params);
    st.step();
  } finally { st.free(); }
  return { changes: db.getRowsModified() };
}
function scalar(sql, params) {
  const r = one(sql, params);
  if (!r) return null;
  const k = Object.keys(r)[0];
  return r[k];
}

function atomicWrite(file, buf) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, buf);
  try {
    fs.renameSync(tmp, file);
  } catch {
    try { fs.unlinkSync(file); } catch {}
    fs.renameSync(tmp, file);
  }
}

function save() {
  if (!db) return false;
  const data = Buffer.from(db.export());
  atomicWrite(dbFile, data);
  lastSaveAt = Date.now();
  saveCounter++;
  return true;
}

function withTx(fn) {
  db.run('BEGIN');
  try {
    const r = fn();
    db.run('COMMIT');
    save();
    return r;
  } catch (e) {
    try { db.run('ROLLBACK'); } catch {}
    throw e;
  }
}

function counts() {
  const tables = ['stages', 'patterns', 'pattern_slots', 'variants', 'standalone_sentences', 'words', 'srs_cards', 'answer_log', 'mistakes', 'dialogues'];
  const out = {};
  for (const t of tables) {
    try { out[t] = scalar(`SELECT COUNT(*) AS c FROM ${t}`) || 0; } catch { out[t] = -1; }
  }
  return out;
}

/* ── 备份 ─────────────────────────────────────────────── */
function backup(reason) {
  if (!db) return null;
  const dir = defaultBackupDir();
  fs.mkdirSync(dir, { recursive: true });
  const stamp = nowStr().replace(/[-: ]/g, '').replace(/^(\d{8})/, '$1-');
  const file = path.join(dir, `Luming-Backup_v3_${stamp}_${(reason || 'manual').replace(/[^\w-]/g, '')}.zip`);
  const buf = Buffer.from(db.export());
  // 先写 .db 真身（zip 打包是 M4 的事，这里给的是可回填的库文件 + 同名 manifest）
  const dbPath = file.replace(/\.zip$/, '.db');
  atomicWrite(dbPath, buf);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  const meta = { at: nowStr(), reason: reason || 'manual', bytes: buf.length, sha256: sha, db: path.basename(dbPath), schema: SCHEMA_VERSION, counts: counts() };
  atomicWrite(file.replace(/\.zip$/, '.json'), Buffer.from(JSON.stringify(meta, null, 2), 'utf8'));
  try {
    run('INSERT INTO backup_log(at,path,bytes,sha256,reason) VALUES(?,?,?,?,?)', [meta.at, dbPath, buf.length, sha, meta.reason]);
    save();
  } catch {}
  return { path: dbPath, bytes: buf.length, sha256: sha, meta: file.replace(/\.zip$/, '.json') };
}

/* ── 内容种子 ─────────────────────────────────────────── */
function readSeed() {
  const cands = [
    path.join(__dirname, 'seed', 'content.json'),
    path.join(__dirname, '..', 'electron', 'seed', 'content.json')
  ];
  for (const p of cands) {
    try { if (fs.existsSync(p)) return { file: p, data: JSON.parse(fs.readFileSync(p, 'utf8')) }; } catch (e) { bootError = 'seed read: ' + e.message; }
  }
  return null;
}

function ensureStage(id, def) {
  run(
    `INSERT OR REPLACE INTO stages(id,seq,code,name,title,goal,cefr,target_patterns,target_variants,unlocked)
     VALUES(?,?,?,?,?,?,?,?,?,?)`,
    [id, def.seq, def.code, def.name, def.title || '', def.goal || '', def.cefr || '', def.targetPatterns || 0, def.targetVariants || 0, def.unlocked === false ? 0 : 1]
  );
}

function seedContent(force) {
  const seed = readSeed();
  if (!seed) return { ok: false, error: '缺少 electron/seed/content.json，先跑 npm run content:build' };
  const d = seed.data;
  const seededVersion = scalar("SELECT value FROM meta WHERE key='seed_version'");
  if (!force && seededVersion && seededVersion === String(d.version)) {
    return { ok: true, skipped: true, version: d.version };
  }
  const t0 = Date.now();
  const res = withTx(() => {
    // 阶段
    for (const s of d.stages || []) ensureStage(s.id, s);
    // 框架 + 槽位 + 变体
    let pN = 0, sN = 0, vN = 0;
    for (const p of d.patterns || []) {
      run(
        `INSERT INTO patterns(id,stage_id,seq,en,zh,scene,tip,chunk_note,source,legacy_id,status,created_at)
         VALUES(?,?,?,?,?,?,?,?,?,?,'active',?)
         ON CONFLICT(id) DO UPDATE SET stage_id=excluded.stage_id,seq=excluded.seq,en=excluded.en,zh=excluded.zh,
           scene=excluded.scene,tip=excluded.tip,chunk_note=excluded.chunk_note,source=excluded.source,legacy_id=excluded.legacy_id`,
        [p.id, p.stageId, p.seq || 0, p.en, p.zh, p.scene || '', p.tip || '', p.chunkNote || '', p.source || 'authored', p.legacyId || null, nowStr()]
      );
      pN++;
      (p.slots || []).forEach((s, i) => {
        run(
          `INSERT INTO pattern_slots(id,pattern_id,key,seq,type,zh,en_label,example,alternatives,note)
           VALUES(?,?,?,?,?,?,?,?,?,?)
           ON CONFLICT(id) DO UPDATE SET type=excluded.type,zh=excluded.zh,en_label=excluded.en_label,
             example=excluded.example,alternatives=excluded.alternatives,note=excluded.note`,
          [`${p.id}__${s.key}`, p.id, s.key, i + 1, s.type || 'custom', s.zh || '', s.enLabel || '', s.example || '', s.alternatives || '', s.note || '']
        );
        sN++;
      });
      (p.variants || []).forEach((v, i) => {
        run(
          `INSERT INTO variants(id,pattern_id,seq,dimension,en,zh,slot_values,tag)
           VALUES(?,?,?,?,?,?,?,?)
           ON CONFLICT(pattern_id,en) DO UPDATE SET zh=excluded.zh,dimension=excluded.dimension,slot_values=excluded.slot_values,tag=excluded.tag`,
          [`${p.id}__v${i + 1}`, p.id, i + 1, v.dimension || 'slot', v.en, v.zh, JSON.stringify(v.slotValues || {}), v.tag || '']
        );
        vN++;
      });
    }
    // 独立句：旧课程逐句每次重种整批换新（id 规则改过，避免新旧两套编号并存）
    run("DELETE FROM standalone_sentences WHERE source='auto'");
    for (const s of d.standalone || []) {
      run(
        `INSERT INTO standalone_sentences(id,en,zh,note,stage_id,source,book_id,unit_id,seq) VALUES(?,?,?,?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET en=excluded.en,zh=excluded.zh,note=excluded.note,stage_id=excluded.stage_id`,
        [s.id, s.en, s.zh, s.note || '', s.stageId || null, s.source || 'auto', s.bookId || '', s.unitId || '', s.seq || 0]
      );
    }
    // 词
    for (const w of d.words || []) {
      run(
        `INSERT INTO words(id,en,zh,pos,phonetic,example,level,kind) VALUES(?,?,?,?,?,?,?,?)
         ON CONFLICT(en) DO UPDATE SET zh=excluded.zh,pos=excluded.pos,phonetic=excluded.phonetic,example=excluded.example`,
        [w.id, w.en, w.zh, w.pos || '', w.phonetic || '', w.example || '', w.level || '', w.kind || 'general']
      );
    }
    // 对话
    for (const g of d.dialogues || []) {
      run(
        `INSERT INTO dialogues(id,stage_id,title,scene,level,goal,lines,note) VALUES(?,?,?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET stage_id=excluded.stage_id,title=excluded.title,scene=excluded.scene,level=excluded.level,goal=excluded.goal,lines=excluded.lines,note=excluded.note`,
        [g.id, g.stageId || null, g.title, g.scene || '', g.level || '', g.goal || '', JSON.stringify(g.lines || []), g.note || '']
      );
    }
    run("INSERT INTO meta(key,value) VALUES('seed_version',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [String(d.version)]);
    run("INSERT INTO meta(key,value) VALUES('seed_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [nowStr()]);
    return { patterns: pN, slots: sN, variants: vN, standalone: (d.standalone || []).length, words: (d.words || []).length, stages: (d.stages || []).length, dialogues: (d.dialogues || []).length };
  });
  return { ok: true, version: d.version, ms: Date.now() - t0, ...res };
}

/* ── 旧数据迁移 ───────────────────────────────────────── */
function legacyPath(app) {
  return path.join(app.getPath('userData'), 'juxi-state.json');
}

function migrateLegacy(app, force) {
  const done = scalar("SELECT value FROM meta WHERE key='legacy_migrated_at'");
  if (done && !force) return { ok: true, skipped: true, at: done };
  const src = legacyPath(app);
  if (!fs.existsSync(src)) {
    run("INSERT INTO meta(key,value) VALUES('legacy_migrated_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [nowStr() + ' (无旧数据)']);
    save();
    return { ok: true, skipped: true, reason: '旧版状态文件不存在' };
  }
  const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
  const rep = { source: src, at: nowStr(), settings: 0, sentences: 0, records: 0, daily: 0, srs: 0, notes: [], warn: [] };

  withTx(() => {
    // settings
    const st = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    for (const k of Object.keys(st)) {
      let v = st[k];
      run('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [k, typeof v === 'string' ? v : JSON.stringify(v)]);
      rep.settings++;
    }
    // 断网/主题等新键补默认
    const defaults = { dailyTarget: 60, backupDir: defaultBackupDir(), stageMode: 'auto', showZhFirst: 0 };
    for (const k of Object.keys(defaults)) {
      const e = one('SELECT value FROM settings WHERE key=?', [k]);
      if (!e) { run('INSERT INTO settings(key,value) VALUES(?,?)', [k, JSON.stringify(defaults[k])]); rep.settings++; }
    }

    // 旧导入书（新概念等）→ 独立句
    const imported = Array.isArray(raw.imported) ? raw.imported : [];
    for (const u of imported) {
      const sents = Array.isArray(u.sentences) ? u.sentences : [];
      sents.forEach((s, i) => {
        if (!s || !s.en) return;
        run(
          `INSERT INTO standalone_sentences(id,en,zh,note,stage_id,source,book_id,unit_id,seq)
           VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET zh=excluded.zh,note=excluded.note`,
          [s.id || `${u.id}-s${i + 1}`, String(s.en).trim(), String(s.zh || '').trim(), String(s.tip || '').slice(0, 200), null, 'nce', u.bookId || '', u.id || '', i + 1]
        );
        rep.sentences++;
      });
    }

    // 学习记录 → answer_log
    const recs = Array.isArray(raw.records) ? raw.records : [];
    for (const r of recs) {
      const at = r.at ? nowStr(new Date(r.at)) : nowStr();
      const kindMap = { recall: 'recall', dictation: 'dictation', copy: 'copy', trans: 'trans', listen: 'listen', mixed: 'recall' };
      run(
        `INSERT INTO answer_log(at,kind,pattern_id,variant_id,word_id,answer,expected,correct,ms,hint_used,wrong_type)
         VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
        [at, kindMap[r.mode] || 'recall', null, null, null, null, String(r.en || ''), r.ok ? 1 : 0, 0, 0, null]
      );
      rep.records++;
    }

    // 日统计
    const daily = (raw.stats && raw.stats.daily) || {};
    for (const d of Object.keys(daily)) {
      const v = daily[d] || {};
      run(
        `INSERT INTO daily_stats(date,answers,correct,new_patterns,new_variants,reviews,minutes,kind_json)
         VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(date) DO UPDATE SET answers=excluded.answers,correct=excluded.correct`,
        [d, v.steps || 0, v.correct || 0, 0, v.sentences || 0, 0, Math.round((v.ms || 0) / 600) / 100, JSON.stringify({ xp: v.xp || 0, legacy: 1 })]
      );
      rep.daily++;
    }
    if (raw.stats) {
      if (raw.stats.streak != null) run("INSERT INTO meta(key,value) VALUES('legacy_streak',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [String(raw.stats.streak)]);
      if (raw.stats.xp != null) run("INSERT INTO meta(key,value) VALUES('legacy_xp',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [String(raw.stats.xp)]);
      if (raw.stats.lastDay) run("INSERT INTO meta(key,value) VALUES('legacy_lastday',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [String(raw.stats.lastDay)]);
      run('INSERT INTO streak(id,current,best,last_date) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET current=excluded.current,best=excluded.best,last_date=excluded.last_date',
        [raw.stats.streak || 0, raw.stats.streak || 0, raw.stats.lastDay || null]);
    }

    // 旧句级 SRS → srs_cards(sentence)
    const prog = raw.progress || {};
    for (const id of Object.keys(prog)) {
      const p = prog[id] || {};
      const due = p.due ? nowStr(new Date(p.due)) : null;
      const last = p.lastAt ? nowStr(new Date(p.lastAt)) : null;
      run(
        `INSERT INTO srs_cards(item_type,item_id,ease,interval_days,reps,lapses,due_at,last_at,state)
         VALUES('sentence',?,?,?,?,?,?,?,?)
         ON CONFLICT(item_type,item_id) DO UPDATE SET due_at=excluded.due_at,reps=excluded.reps`,
        [id, 2.5, p.lv != null ? Math.pow(2, p.lv) : 0, p.reps || 0, p.wrong || 0, due, last, (p.reps || 0) > 0 ? 'review' : 'new']
      );
      rep.srs++;
    }

    // 其它杂项整包留档，供旧页面/回溯读取
    const stash = { lessons: raw.lessons, course: raw.course, modeProgress: raw.modeProgress, books: raw.books, lastSession: raw.lastSession, lastPos: raw.lastPos, wordProgress: raw.wordProgress };
    run("INSERT INTO meta(key,value) VALUES('legacy_misc',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [JSON.stringify(stash)]);

    run("INSERT INTO meta(key,value) VALUES('legacy_migrated_at',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [rep.at]);
    run("INSERT INTO meta(key,value) VALUES('legacy_source',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [src]);
    run('INSERT INTO migration_log(at,from_version,to_version,source,counts,report,ok) VALUES(?,?,?,?,?,?,1)',
      [rep.at, 'v2.6.0', 'v3.0.0', src, JSON.stringify({ settings: rep.settings, sentences: rep.sentences, records: rep.records, daily: rep.daily, srs: rep.srs }), JSON.stringify({ warn: rep.warn })]);
  });
  return { ok: true, report: rep };
}

/* ── 初始化 ───────────────────────────────────────────── */
async function init(app) {
  if (ready) return { ok: true, path: dbFile };
  const wasm = resolveWasm();
  if (!wasm) { bootError = 'sql-wasm.wasm 未找到'; return { ok: false, error: bootError }; }
  const initSqlJs = require('sql.js');
  SQL = await initSqlJs({ locateFile: () => wasm });
  const dir = dataDir(app);
  fs.mkdirSync(dir, { recursive: true });
  dbFile = path.join(dir, 'luming.db');

  if (fs.existsSync(dbFile)) {
    const buf = fs.readFileSync(dbFile);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }
  // 结构
  const schema = fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8');
  db.exec(schema);
  // 老库补列（CREATE TABLE IF NOT EXISTS 不会给已有表加列）
  try {
    const cols = all('PRAGMA table_info(dialogues)').map((c) => c.name);
    if (!cols.includes('goal')) run('ALTER TABLE dialogues ADD COLUMN goal TEXT');
  } catch {}
  const cur = scalar('SELECT MAX(version) AS v FROM schema_migrations') || 0;
  if (!cur) {
    run('INSERT INTO schema_migrations(version,applied_at,note) VALUES(?,?,?)', [SCHEMA_VERSION, nowStr(), 'v3.0.0 初版框架化结构']);
  }
  run("INSERT INTO meta(key,value) VALUES('app_version',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", [app.getVersion()]);

  // 有旧库但没种子时先种内容；有种子版本变更时自动升级
  const seedRes = seedContent(false);
  const mig = migrateLegacy(app, false);
  save();
  ready = true;
  return { ok: true, path: dbFile, size: fs.existsSync(dbFile) ? fs.statSync(dbFile).size : 0, seed: seedRes, migrate: mig, counts: counts() };
}

/* ── IPC ──────────────────────────────────────────────── */
function guard(sql) {
  if (typeof sql !== 'string' || !sql.trim()) throw new Error('SQL 为空');
  return sql;
}

function registerIpc(ipcMain, app) {
  ipcMain.handle('db:info', () => {
    if (!ready) return { ok: false, error: bootError || '数据库未就绪' };
    let size = 0;
    try { size = fs.statSync(dbFile).size; } catch {}
    return {
      ok: true, path: dbFile, size, ready, schema: SCHEMA_VERSION,
      counts: counts(),
      seedVersion: scalar("SELECT value FROM meta WHERE key='seed_version'"),
      seedAt: scalar("SELECT value FROM meta WHERE key='seed_at'"),
      migratedAt: scalar("SELECT value FROM meta WHERE key='legacy_migrated_at'"),
      legacySource: scalar("SELECT value FROM meta WHERE key='legacy_source'"),
      saves: saveCounter, lastSaveAt
    };
  });
  ipcMain.handle('db:all', (_e, sql, params) => all(guard(sql), params || []));
  ipcMain.handle('db:one', (_e, sql, params) => one(guard(sql), params || []));
  ipcMain.handle('db:run', (_e, sql, params) => {
    const r = withTx(() => run(guard(sql), params || []));
    return r;
  });
  ipcMain.handle('db:tx', (_e, ops) => {
    if (!Array.isArray(ops)) throw new Error('ops 必须是数组');
    return withTx(() => {
      const out = [];
      for (const op of ops) out.push(run(guard(op.sql), op.params || []));
      return out;
    });
  });
  ipcMain.handle('db:backup', (_e, reason) => backup(reason));
  ipcMain.handle('db:reseed', (_e, force) => { const r = seedContent(!!force); return r; });
  ipcMain.handle('db:migrate-legacy', (_e, force) => migrateLegacy(app, !!force));
  ipcMain.handle('db:report', () => all("SELECT * FROM migration_log ORDER BY id DESC LIMIT 5"));
  ipcMain.handle('db:save', () => { save(); return { ok: true, saves: saveCounter }; });
}

module.exports = { init, registerIpc, save, backup, counts, SCHEMA_VERSION, get ready() { return ready; }, get error() { return bootError; } };
