/**
 * 두 글자 성명 → oname-len2 마크업 변환
 * 사용: node scripts/format-oname-len2.js [파일...]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function onameLen2Html(name, baseClass) {
  const a = name[0];
  const b = name[1];
  return `<span class="${baseClass} oname-len2" aria-label="${name}"><span class="oname-ch">${a}</span><span class="oname-ch">${b}</span></span>`;
}

function isTwoCharName(text) {
  const clean = text.replace(/\s+/g, '');
  return /^[가-힣]{2}$/.test(clean);
}

function patchContent(content) {
  let out = content;

  // <span class="oname-n">장  실</span> 또는 oname-plain
  out = out.replace(
    /<span class="(oname-n|oname-plain)">([^<]+)<\/span>/g,
    (full, cls, raw) => {
      const clean = raw.replace(/\s+/g, '');
      if (!isTwoCharName(clean)) return full;
      return onameLen2Html(clean, cls);
    }
  );

  // alt="장  실 목사" 등
  out = out.replace(/alt="([가-힣])\s+([가-힣])\s+(목사|장로|선교사)"/g, 'alt="$1$2 $3"');

  return out;
}

const defaultFiles = [
  'src/sub/representatives.html',
  'src/sub/district.html',
  'src/sub/departments.html',
  'src/sub/officers-past.html',
  'src/sub/officers-presidents.html',
  'src/sub/churches.html',
];

const files = process.argv.length > 2
  ? process.argv.slice(2).map((f) => path.resolve(f))
  : defaultFiles.map((f) => path.join(ROOT, f));

for (const file of files) {
  if (!fs.existsSync(file)) {
    console.warn('skip (없음):', file);
    continue;
  }
  const before = fs.readFileSync(file, 'utf8');
  const after = patchContent(before);
  if (before !== after) {
    fs.writeFileSync(file, after);
    console.log('✅', path.relative(ROOT, file));
  }
}
