-- 鹿鸣 v3.0.0 框架化架构 · 数据库结构
-- 单位：框架(patterns) + 槽位(pattern_slots) + 三维度变体(variants)
-- 所有时间字段统一 'YYYY-MM-DD HH:MM:SS'（本地时间，由 JS 写入，不用 sqlite 的 UTC now）

CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schema_migrations (
  version    INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL,
  note       TEXT
);

-- ── 阶段路径 ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stages (
  id              TEXT PRIMARY KEY,          -- st0 … st9
  seq             INTEGER NOT NULL UNIQUE,   -- 0 起
  code            TEXT NOT NULL,             -- S1 / S2 …
  name            TEXT NOT NULL,             -- 阶段名（中文）
  title           TEXT,                      -- 一句话能力目标
  goal            TEXT,                      -- 能做什么（可验收）
  cefr            TEXT,
  target_patterns INTEGER NOT NULL DEFAULT 0,
  target_variants INTEGER NOT NULL DEFAULT 0,
  unlocked        INTEGER NOT NULL DEFAULT 1
);

-- ── 框架（句型骨架） ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS patterns (
  id         TEXT PRIMARY KEY,               -- st1-01 / aw_sy1l1_3 / nce_l1
  stage_id   TEXT NOT NULL REFERENCES stages(id),
  seq        INTEGER NOT NULL DEFAULT 0,
  en         TEXT NOT NULL,                  -- My name is {name}.
  zh         TEXT NOT NULL,                  -- 我叫{name}。
  scene      TEXT,                           -- 使用场景
  tip        TEXT,                           -- 讲解点
  chunk_note TEXT,                           -- 语块/成分说明（旧数据带过来）
  source     TEXT NOT NULL DEFAULT 'builtin' CHECK(source IN ('authored','auto','nce','user')),
  legacy_id  TEXT,                           -- 迁移来源，便于回溯
  status     TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_patterns_stage ON patterns(stage_id, seq);

CREATE TABLE IF NOT EXISTS pattern_slots (
  id           TEXT PRIMARY KEY,
  pattern_id   TEXT NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  key          TEXT NOT NULL,                -- name / place / food
  seq          INTEGER NOT NULL DEFAULT 1,
  type         TEXT NOT NULL,                -- person_name / place / food / time / number / feeling / thing / verb_phrase / custom
  zh           TEXT,                         -- 槽位中文名：人名 / 地点
  en_label     TEXT,
  example      TEXT,                         -- 一个正确示例
  alternatives TEXT,                         -- 可替换词，逗号分隔
  note         TEXT,
  UNIQUE(pattern_id, key)
);

-- ── 变体（三维度） ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS variants (
  id         TEXT PRIMARY KEY,
  pattern_id TEXT NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  seq        INTEGER NOT NULL DEFAULT 0,
  dimension  TEXT NOT NULL CHECK(dimension IN ('slot','person','scene')),
  en         TEXT NOT NULL,
  zh         TEXT NOT NULL,
  slot_values TEXT,                          -- {"name":"Li Ming"}
  tag        TEXT,                           -- 维度标签：换填词 / 换人称 / 换场景
  UNIQUE(pattern_id, en)
);
CREATE INDEX IF NOT EXISTS ix_variants_pattern ON variants(pattern_id, seq);

-- ── 独立句（无法归入框架的句子、名著原文） ───────────────
CREATE TABLE IF NOT EXISTS standalone_sentences (
  id       TEXT PRIMARY KEY,
  en       TEXT NOT NULL,
  zh       TEXT NOT NULL,
  note     TEXT,
  stage_id TEXT,
  source   TEXT,                             -- auto / nce / user
  book_id  TEXT,
  unit_id  TEXT,
  seq      INTEGER NOT NULL DEFAULT 0
);

-- ── 词 ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS words (
  id       TEXT PRIMARY KEY,
  en       TEXT NOT NULL UNIQUE,
  zh       TEXT NOT NULL,
  pos      TEXT,
  phonetic TEXT,
  example  TEXT,
  level    TEXT,
  kind     TEXT NOT NULL DEFAULT 'general' CHECK(kind IN ('slot','general'))
);

CREATE TABLE IF NOT EXISTS word_patterns (
  word_id    TEXT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  pattern_id TEXT NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  slot_key   TEXT NOT NULL DEFAULT '',
  times      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(word_id, pattern_id, slot_key)
);

-- ── 记忆曲线（SM-2） ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS srs_cards (
  item_type     TEXT NOT NULL CHECK(item_type IN ('pattern','variant','word','sentence')),
  item_id       TEXT NOT NULL,
  ease          REAL NOT NULL DEFAULT 2.5,
  interval_days REAL NOT NULL DEFAULT 0,
  reps          INTEGER NOT NULL DEFAULT 0,
  lapses        INTEGER NOT NULL DEFAULT 0,
  due_at        TEXT,
  last_at       TEXT,
  state         TEXT NOT NULL DEFAULT 'new' CHECK(state IN ('new','learning','review','relearning')),
  PRIMARY KEY(item_type, item_id)
);
CREATE INDEX IF NOT EXISTS ix_srs_due ON srs_cards(due_at);

-- ── 进度 ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pattern_progress (
  pattern_id        TEXT PRIMARY KEY REFERENCES patterns(id) ON DELETE CASCADE,
  variant_flow      REAL NOT NULL DEFAULT 0,   -- 0–1 变体流
  reverse_understand REAL NOT NULL DEFAULT 0,  -- 0–1 反向理解
  transfer          REAL NOT NULL DEFAULT 0,   -- 0–1 迁移测试
  mastery           REAL GENERATED ALWAYS AS (0.25 * variant_flow + 0.25 * reverse_understand + 0.50 * transfer) STORED,
  mastered          INTEGER NOT NULL DEFAULT 0,
  unlocked          INTEGER NOT NULL DEFAULT 0,
  attempts          INTEGER NOT NULL DEFAULT 0,
  correct           INTEGER NOT NULL DEFAULT 0,
  last_at           TEXT
);

CREATE TABLE IF NOT EXISTS variant_progress (
  variant_id  TEXT PRIMARY KEY,
  pattern_id  TEXT NOT NULL,
  flow_done   INTEGER NOT NULL DEFAULT 0,
  attempts    INTEGER NOT NULL DEFAULT 0,
  correct     INTEGER NOT NULL DEFAULT 0,
  last_at     TEXT
);

CREATE TABLE IF NOT EXISTS word_mastery (
  word_id TEXT PRIMARY KEY,
  level   INTEGER NOT NULL DEFAULT 0 CHECK(level BETWEEN 0 AND 4),
  seen    INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  last_at TEXT
);

-- ── 行为日志 ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS review_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_type TEXT NOT NULL, item_id TEXT NOT NULL,
  grade INTEGER, at TEXT NOT NULL, due_at TEXT,
  interval_days REAL, ease REAL
);

CREATE TABLE IF NOT EXISTS answer_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at        TEXT NOT NULL,
  kind      TEXT NOT NULL,     -- framework / reverse / transfer / recall / dictation / copy / trans / listen / word / dialog
  pattern_id TEXT, variant_id TEXT, word_id TEXT,
  answer    TEXT, expected TEXT,
  correct   INTEGER NOT NULL DEFAULT 0,
  ms        INTEGER, hint_used INTEGER NOT NULL DEFAULT 0,
  wrong_type TEXT                -- 槽位类型填错等
);
CREATE INDEX IF NOT EXISTS ix_answer_at ON answer_log(at);

CREATE TABLE IF NOT EXISTS mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL, kind TEXT,
  pattern_id TEXT, variant_id TEXT, slot_key TEXT,
  my_answer TEXT, expected TEXT,
  wrong_type TEXT, note TEXT,
  resolved INTEGER NOT NULL DEFAULT 0,
  resolve_count INTEGER NOT NULL DEFAULT 0,
  last_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_mistakes_open ON mistakes(resolved, at);

-- ── 情景对话 ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dialogues (
  id       TEXT PRIMARY KEY,
  stage_id TEXT,
  title    TEXT NOT NULL,
  scene    TEXT,
  level    TEXT,
  goal     TEXT,              -- 这段对话要练成的能力目标
  lines    TEXT NOT NULL,     -- JSON 行数组
  note     TEXT
);

CREATE TABLE IF NOT EXISTS dialogue_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dialogue_id TEXT NOT NULL,
  at TEXT NOT NULL,
  score REAL, turns INTEGER, detail TEXT
);

CREATE TABLE IF NOT EXISTS recordings (
  id TEXT PRIMARY KEY,
  item_type TEXT, item_id TEXT,
  file TEXT NOT NULL, ms INTEGER,
  at TEXT NOT NULL, keep INTEGER NOT NULL DEFAULT 1
);

-- ── 计划 / 统计 ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS daily_plan (
  date TEXT PRIMARY KEY,
  target INTEGER NOT NULL DEFAULT 60,
  pattern_target INTEGER, review_target INTEGER,
  done INTEGER NOT NULL DEFAULT 0,
  note TEXT
);

CREATE TABLE IF NOT EXISTS daily_stats (
  date        TEXT PRIMARY KEY,
  answers     INTEGER NOT NULL DEFAULT 0,
  correct     INTEGER NOT NULL DEFAULT 0,
  new_patterns INTEGER NOT NULL DEFAULT 0,
  new_variants INTEGER NOT NULL DEFAULT 0,
  reviews     INTEGER NOT NULL DEFAULT 0,
  minutes     REAL NOT NULL DEFAULT 0,
  kind_json   TEXT
);

CREATE TABLE IF NOT EXISTS streak (
  id INTEGER PRIMARY KEY CHECK(id = 1),
  current INTEGER NOT NULL DEFAULT 0,
  best    INTEGER NOT NULL DEFAULT 0,
  last_date TEXT
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL, target_type TEXT, target_id TEXT, body TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  target_type TEXT NOT NULL, target_id TEXT NOT NULL,
  at TEXT NOT NULL,
  PRIMARY KEY(target_type, target_id)
);

CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cond TEXT,
  got_at TEXT,
  progress INTEGER NOT NULL DEFAULT 0
);

-- ── 迁移 / 备份 ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS migration_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  from_version TEXT, to_version TEXT,
  source TEXT, counts TEXT, report TEXT,
  ok INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS backup_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL, path TEXT NOT NULL, bytes INTEGER, sha256 TEXT, reason TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
