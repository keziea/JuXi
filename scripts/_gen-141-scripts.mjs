// 以 v1.4.0 发布脚本为骨架生成 v1.4.1 发布脚本
import fs from 'node:fs';
const dir = 'E:/VibeCoding/英语语法/test-out/';

// ---------- gh_push_141 ----------
{
  let s = fs.readFileSync(dir + 'gh_push_140.ps1', 'utf8');
  s = s.replace(/CredReaderGH140/g, 'CredReaderGH141');
  s = s.replace("'release: 句析 v1.4.0 扫描版 PDF 离线 OCR + 发音人可选 + 导入页简化'", "'release: 句析 v1.4.1 整书扫描版 PDF 拆课拆句补强 + 在线发音全链路修复'");
  const oldList = s.slice(s.indexOf('$files = @('), s.indexOf(')\nfunction Encode-Path'));
  const newList = `$files = @(
  'README.md','README.gitee.md',
  '.github/release-notes-v1.4.1.md',
  'package.json','package-lock.json',
  'electron/main.cjs',
  'src/lib/bookOcr.ts','src/lib/tts.ts','src/lib/useSay.ts',
  'src/pages/SettingsPage.tsx',
  'docs/00_总操作文档.md','docs/01_UI设计文档.md','docs/02_用户操作文档.md','docs/03_技术架构文档.md','docs/04_功能规格文档.md','docs/05_课程与资源文档.md','docs/06_测试验收文档.md','docs/07_更新日志.md'
`;
  s = s.replace(oldList, newList);
  fs.writeFileSync(dir + 'gh_push_141.ps1', s, 'utf8');
}

// ---------- gh_release_141 ----------
{
  let s = fs.readFileSync(dir + 'gh_release_140.ps1', 'utf8');
  s = s.replace(/CG140rel/g, 'CG141rel');
  s = s.replace(/v1\.4\.0/g, 'v1.4.1');
  s = s.replace('句析 v1.4.1 · 扫描版 PDF 离线 OCR 拆课 + 发音人可选可试听 + 导入页更简约', '句析 v1.4.1 · 整书扫描版 PDF 拆课拆句补强 + 在线发音全链路修复');
  s = s.replace('JuXi-Setup-1.4.1.exe','JuXi-Setup-1.4.1.exe');
  fs.writeFileSync(dir + 'gh_release_141.ps1', s, 'utf8');
}

// ---------- gitee_push_141 ----------
{
  let s = fs.readFileSync(dir + 'gitee_push_140.ps1', 'utf8');
  s = s.replace(/CredReaderGitee140/g, 'CredReaderGitee141');
  s = s.replace("'release: 句析 v1.4.0 扫描版 PDF 离线 OCR + 发音人可选 + 导入页简化'", "'release: 句析 v1.4.1 整书扫描版 PDF 拆课拆句补强 + 在线发音全链路修复'");
  const oldList = s.slice(s.indexOf('$files = @('), s.indexOf(')\nfunction Encode-Path'));
  const newList = `$files = @(
  @{ local='README.gitee.md'; remote='README.md' },
  @{ local='README.gitee.md'; remote='README.gitee.md' },
  'package.json','package-lock.json',
  'electron/main.cjs',
  'src/lib/bookOcr.ts','src/lib/tts.ts','src/lib/useSay.ts',
  'src/pages/SettingsPage.tsx',
  'docs/00_总操作文档.md','docs/01_UI设计文档.md','docs/02_用户操作文档.md','docs/03_技术架构文档.md','docs/04_功能规格文档.md','docs/05_课程与资源文档.md','docs/06_测试验收文档.md','docs/07_更新日志.md'
`;
  s = s.replace(oldList, newList);
  fs.writeFileSync(dir + 'gitee_push_141.ps1', s, 'utf8');
}

// ---------- gitee_release_141 ----------
{
  let s = fs.readFileSync(dir + 'gitee_release_140.ps1', 'utf8');
  s = s.replace(/CredReaderGitee141/g, 'CredReaderGitee141b');
  s = s.replace(/v1\.4\.0/g, 'v1.4.1');
  s = s.replace('句析 v1.4.1 · 扫描版 PDF 离线 OCR 拆课 + 发音人可选可试听 + 导入页更简约', '句析 v1.4.1 · 整书扫描版 PDF 拆课拆句补强 + 在线发音全链路修复');
  // 内容类型要显式 utf-8，避免中文乱码
  s = s.replace("-H 'Content-Type: application/json' --data-binary \"@$bodyFile\"", "-H 'Content-Type: application/json; charset=utf-8' --data-binary \"@$bodyFile\"");
  fs.writeFileSync(dir + 'gitee_release_141.ps1', s, 'utf8');
}
console.log('scripts generated');
