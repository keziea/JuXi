/**
 * 扫描版 PDF 的 OCR 驱动（渲染层）
 * ------------------------------------------------------------------
 * 流程：pdfjs 把每页画成 PNG → 主进程 tesseract.js（纯本机、离线）识别 →
 *       英文通道 eng（2.4 倍渲染）读正文；需要时再跑中文通道 chi_sim（3.0 倍）读参考译文 →
 *       全部页面收齐后交给 bookOcr.parseOcrPages 按「课 / 篇」拆章、按「句」拆行并中英配对。
 * 结果按「文件指纹 + 页码 + 语言」在主进程缓存，同一本书第二次导入秒出。
 */
import { parseOcrPages, pageNeedsChinese, OcrBookResult, OcrLine, OcrPageData } from './bookOcr';

export interface OcrProgress {
  page: number;
  total: number;
  /** 第几遍：英文正文 / 中文译文 */
  pass: 'eng' | 'chi';
  donePages: number;
  etaMs: number;
}

export interface OcrOptions {
  from?: number;
  to?: number;
  onProgress?: (p: OcrProgress) => void;
  isCancelled?: () => boolean;
}

export interface OcrRunResult extends OcrBookResult {
  pages: number;
  cancelled: boolean;
  ms: number;
  scanned: number;
}

const ENG_SCALE = 2.4;
const CHI_SCALE = 3.0;

/** 稳定的文件指纹：同名同大小同修改时间视为同一本书 */
export function fileKey(file: File): string {
  const s = `${file.name}|${file.size}|${file.lastModified}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${(h >>> 0).toString(16)}-${file.size.toString(16)}`;
}

function ocrApi(): { page: (p: any) => Promise<any>; cache?: (p: any) => Promise<any> } | null {
  const j = (window as any).juxi;
  return j && j.ocr && typeof j.ocr.page === 'function' ? j.ocr : null;
}

/** 渲染层并发页数：跟主进程 worker 池同一口径（逻辑核数一半，2–6），可被 window.JUXI_OCR_CONCURRENCY 覆盖 */
function ocrConcurrency(): number {
  try {
    const env = Math.floor(Number((window as any).JUXI_OCR_CONCURRENCY || 0));
    if (env >= 1) return Math.min(8, env);
    const n = Number(navigator.hardwareConcurrency || 4);
    return Math.max(2, Math.min(6, Math.floor(n / 2)));
  } catch {
    return 2;
  }
}

async function renderPagePng(doc: any, pageNo: number, scale: number): Promise<{ url: string; w: number; h: number }> {
  const page = await doc.getPage(pageNo);
  try {
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, background: '#ffffff' }).promise;
    const url = canvas.toDataURL('image/png');
    const w = canvas.width;
    const h = canvas.height;
    canvas.width = 1;
    canvas.height = 1;
    return { url, w, h };
  } finally {
    try {
      page.cleanup();
    } catch {}
  }
}

export interface OcrPagePreview {
  page: number;
  w: number;
  h: number;
  eng: number;
  chi: number;
}

/** 只打开 PDF 读页数（扫描版判定用） */
export async function pdfPageCount(file: File): Promise<number> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const n = doc.numPages;
  await doc.destroy();
  return n;
}

export async function ocrPdfBook(file: File, opts: OcrOptions = {}): Promise<OcrRunResult> {
  const t0 = Date.now();
  const api = ocrApi();
  if (!api) throw new Error('当前环境不支持离线文字识别（请在词句桌面端里导入扫描版 PDF）');

  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), useSystemFonts: true }).promise;
  const numPages = doc.numPages;
  const from = Math.max(1, Math.min(numPages, opts.from || 1));
  const to = Math.max(from, Math.min(numPages, opts.to || numPages));
  const total = to - from + 1;
  const key = fileKey(file);

  const pages: OcrPageData[] = [];
  let cancelled = false;
  let scanned = 0;
  let done = 0;
  let fatal: Error | null = null;
  let nextPage = from;

  /** 先查主进程缓存：命中就不必再渲染 PNG（二次导入同一本书几秒出结果） */
  const cachedPage = async (n: number, lang: 'eng' | 'chi_sim') => {
    if (!api.cache) return null;
    try {
      const r = await api.cache({ key, page: n, lang });
      if (r && r.ok && r.hit) return r;
    } catch {}
    return null;
  };

  const processPage = async (n: number): Promise<OcrPageData> => {
    // 英文正文
    let engRes: any = await cachedPage(n, 'eng');
    if (!engRes) {
      const engPng = await renderPagePng(doc, n, ENG_SCALE);
      engRes = await api.page({ key, page: n, lang: 'eng', png: engPng.url });
      if (!engRes || !engRes.ok) throw new Error(`第 ${n} 页文字识别失败：${engRes?.error || '未知错误'}`);
      if (!engRes.w) engRes.w = engPng.w;
      if (!engRes.h) engRes.h = engPng.h;
    }
    const pageData: OcrPageData = { page: n, w: engRes.w || 0, h: engRes.h || 0, eng: (engRes.lines || []) as OcrLine[] };

    // 中文译文（只对需要译文的页再跑一遍中文通道）
    if (pageNeedsChinese(pageData)) {
      let chiRes: any = await cachedPage(n, 'chi_sim');
      if (!chiRes) {
        const chiPng = await renderPagePng(doc, n, CHI_SCALE);
        chiRes = await api.page({ key, page: n, lang: 'chi_sim', png: chiPng.url });
        if (chiRes && chiRes.ok) {
          if (!chiRes.w) chiRes.w = chiPng.w;
          if (!chiRes.h) chiRes.h = chiPng.h;
        }
      }
      if (chiRes && chiRes.ok) {
        pageData.chi = (chiRes.lines || []) as OcrLine[];
        pageData.w = chiRes.w || pageData.w;
        pageData.h = chiRes.h || pageData.h;
        scanned++;
      }
    }
    return pageData;
  };

  const slots: (OcrPageData | null)[] = new Array(total).fill(null);
  const worker = async () => {
    while (true) {
      if (cancelled || fatal) return;
      if (opts.isCancelled && opts.isCancelled()) {
        cancelled = true;
        return;
      }
      const n = nextPage++;
      if (n > to) return;
      try {
        const pageData = await processPage(n);
        slots[n - from] = pageData;
        done++;
        const avg = (Date.now() - t0) / done;
        if (opts.onProgress) {
          opts.onProgress({ page: n, total, pass: 'eng', donePages: done, etaMs: Math.max(0, Math.round(avg * (total - done))) });
        }
      } catch (e: any) {
        if (!fatal) fatal = e instanceof Error ? e : new Error(String(e?.message || e));
        return;
      }
    }
  };

  const workers = Math.max(1, Math.min(ocrConcurrency(), total));
  await Promise.all(Array.from({ length: workers }, () => worker()));

  for (const p of slots) if (p) pages.push(p);

  try {
    await doc.destroy();
  } catch {}

  if (fatal && !pages.length) throw fatal;
  if (fatal && !cancelled) throw fatal;

  const parsed: OcrBookResult = cancelled && !pages.length
    ? { chapters: [], lessonPages: [], sentenceCount: 0, zhCount: 0 }
    : parseOcrPages(pages);

  return { ...parsed, pages: pages.length, cancelled, ms: Date.now() - t0, scanned };
}
