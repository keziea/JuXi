/**
 * 把 build/icon-16/24/32/48/64/128/256.png 打包成一个多尺寸 build/icon.ico
 * ------------------------------------------------------------------
 * 为什么要有这一步：Windows 只认 .ico 里的多尺寸条目。只给 electron-builder
 * 一张 png 时，小尺寸（16/24/32）是从大图硬缩出来的，任务栏和开始菜单里就会
 * 只剩一团糊，或者干脆落回 Electron 的默认图标（用户看到的就是「四个方格」）。
 *
 * ICO 允许每个条目直接塞 PNG 数据（Vista 以后），所以这里不需要转 BMP。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), 'build');
const SIZES = [16, 24, 32, 48, 64, 128, 256];

const entries = [];
for (const s of SIZES) {
  const p = path.join(ROOT, `icon-${s}.png`);
  if (!existsSync(p)) {
    console.error(`缺少 ${p}，先跑图标生成脚本`);
    process.exit(1);
  }
  entries.push({ size: s, buf: readFileSync(p) });
}

const count = entries.length;
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type = icon
header.writeUInt16LE(count, 4);

const dir = Buffer.alloc(16 * count);
let offset = 6 + 16 * count;
entries.forEach((e, i) => {
  const o = i * 16;
  dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 0); // width（256 记 0）
  dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1); // height
  dir.writeUInt8(0, o + 2); // 调色板
  dir.writeUInt8(0, o + 3); // reserved
  dir.writeUInt16LE(1, o + 4); // planes
  dir.writeUInt16LE(32, o + 6); // bpp
  dir.writeUInt32LE(e.buf.length, o + 8); // 数据长度
  dir.writeUInt32LE(offset, o + 12); // 数据偏移
  offset += e.buf.length;
});

const out = Buffer.concat([header, dir, ...entries.map((e) => e.buf)]);
const dest = path.join(ROOT, 'icon.ico');
writeFileSync(dest, out);
console.log(`built ${dest}  ${count} sizes  ${out.length} bytes`);
