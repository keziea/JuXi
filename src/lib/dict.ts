/** 单词查询：本地缓存 + Free Dictionary API（词典数据来自 Wiktionary/Free Dictionary） */
export interface DictEntry {
  word: string;
  phonetic: string;
  defs: { pos: string; def: string }[];
  audio?: string;
  from: 'cache' | 'online' | 'none';
}

const KEY = 'juxi.dict.v1';
let mem: Record<string, DictEntry> | null = null;

function load(): Record<string, DictEntry> {
  if (mem) return mem;
  try {
    mem = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    mem = {};
  }
  return mem!;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(mem || {}));
  } catch {}
}

export function getCachedWord(word: string): DictEntry | null {
  const w = word.toLowerCase();
  return load()[w] || null;
}

export async function lookupWord(word: string): Promise<DictEntry> {
  const w = word.toLowerCase().replace(/[^a-z'-]/g, '');
  if (!w) return { word, phonetic: '', defs: [], from: 'none' };
  const cached = getCachedWord(w);
  if (cached) return { ...cached, from: 'cache' };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error('not found');
    const json = await res.json();
    const entry = Array.isArray(json) ? json[0] : null;
    if (!entry) throw new Error('empty');
    let phonetic = '';
    if (entry.phonetic) phonetic = entry.phonetic;
    else if (Array.isArray(entry.phonetics)) {
      const hit = entry.phonetics.find((p: any) => p.text);
      if (hit) phonetic = hit.text;
    }
    const defs: { pos: string; def: string }[] = [];
    for (const m of entry.meanings || []) {
      for (const d of (m.definitions || []).slice(0, 2)) {
        if (defs.length < 4) defs.push({ pos: m.partOfSpeech || '', def: d.definition || '' });
      }
    }
    const result: DictEntry = { word: w, phonetic, defs, from: 'online' };
    load()[w] = result;
    save();
    return result;
  } catch {
    return { word: w, phonetic: '', defs: [], from: 'none' };
  }
}