/**
 * 원로·은퇴목사 우선 호명 순서 정렬
 * 사용: node scripts/reorder-retired-pastors.js
 */
const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '../src/sub/churches.html');
const RETIRED_PRIORITY = ['박종원', '임병규', '김권배', '이경일', '김해산', '신길우', '지윤상'];

function stripName(row) {
  const m = row.match(/<span class="oname-n(?:\s+oname-len2)?"[^>]*>([\s\S]*?)<\/span>/);
  if (!m) return '';
  return m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, '');
}

let html = fs.readFileSync(htmlPath, 'utf8');

const sectionRe = /(<h3 class="member-section-title">원로, 은퇴목사[\s\S]*?<\/h3>\s*<div class="table-scroll"><table class="church-table member-table">[\s\S]*?<tbody>)([\s\S]*?)(<\/tbody><\/table><\/div>)/g;

html = html.replace(sectionRe, (full, head, body, tail) => {
  const rowRe = /<tr>[\s\S]*?<\/tr>/g;
  const rows = [...body.matchAll(rowRe)].map((m) => m[0]);
  if (!rows.length) return full;

  const byName = new Map();
  const rest = [];
  for (const row of rows) {
    const name = stripName(row);
    if (RETIRED_PRIORITY.includes(name)) byName.set(name, row);
    else rest.push(row);
  }

  const ordered = [];
  for (const name of RETIRED_PRIORITY) {
    if (byName.has(name)) ordered.push(byName.get(name));
  }
  ordered.push(...rest);

  return head + '\n' + ordered.join('\n') + '\n' + tail;
});

fs.writeFileSync(htmlPath, html);
console.log('✅ 원로·은퇴목사 순서 정렬 완료');
