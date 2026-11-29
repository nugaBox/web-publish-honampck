/**
 * churches.html 회원별 테이블 데이터 일괄 패치
 * 사용: node scripts/patch-church-members.js && node scripts/rebuild-church-view-html.js
 */
const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '../src/sub/churches.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const RETIRED_PRIORITY = ['박종원', '임병규', '김권배', '이경일', '김해산', '신길우', '지윤상'];

function stripName(row) {
  const m = row.match(/<span class="oname-n(?:\s+oname-len2)?"[^>]*>([\s\S]*?)<\/span>/);
  if (!m) return '';
  return m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, '');
}

function removeMemberRows(content, names) {
  let out = content;
  for (const name of names) {
    const re = new RegExp(`\\n<tr>[^\\n]*${name}[^\\n]*</tr>`, 'g');
    out = out.replace(re, '');
  }
  return out;
}

function reorderRetiredSection(content) {
  const sectionRe = /(<h3 class="member-section-title">원로, 은퇴목사[\s\S]*?<\/h3>\s*<div class="table-scroll"><table class="church-table member-table">[\s\S]*?<tbody>)([\s\S]*?)(<\/tbody><\/table><\/div>)/g;

  return content.replace(sectionRe, (full, head, body, tail) => {
    const rowRe = /<tr>[\s\S]*?<\/tr>/g;
    const rows = [...body.matchAll(rowRe)].map((m) => m[0]);
    if (!rows.length) return full;

    const byName = new Map();
    const rest = [];
    for (const row of rows) {
      const name = stripName(row);
      if (RETIRED_PRIORITY.includes(name)) {
        byName.set(name, row);
      } else {
        rest.push(row);
      }
    }

    const ordered = [];
    for (const name of RETIRED_PRIORITY) {
      if (byName.has(name)) ordered.push(byName.get(name));
    }
    ordered.push(...rest);

    return head + '\n' + ordered.join('\n') + '\n' + tail;
  });
}

function insertAfterLastMatch(content, pattern, insertLine) {
  let lastIdx = -1;
  let m;
  const re = new RegExp(pattern, 'g');
  while ((m = re.exec(content)) !== null) lastIdx = m.index + m[0].length;
  if (lastIdx < 0) return content;
  return content.slice(0, lastIdx) + '\n' + insertLine + content.slice(lastIdx);
}

function patchSimuPastorSection(content, panelMarker, addRow, removeNames = []) {
  const panelStart = content.indexOf(panelMarker);
  if (panelStart < 0) return content;

  const simuTitle = '시무 목사회원';
  const simuIdx = content.indexOf(`<h3 class="member-section-title">${simuTitle}`, panelStart);
  if (simuIdx < 0) return content;

  const nextSection = content.indexOf('<div class="member-section">', simuIdx + 1);
  const slice = content.slice(simuIdx, nextSection > 0 ? nextSection : undefined);

  let tbodyMatch = slice.match(/<tbody>([\s\S]*?)<\/tbody>/);
  if (!tbodyMatch) return content;

  let tbody = tbodyMatch[1];
  for (const name of removeNames) {
    tbody = tbody.replace(new RegExp(`\\n<tr>[^\\n]*${name}[^\\n]*</tr>`, 'g'), '');
  }
  if (addRow && !tbody.includes('박병철')) {
    tbody = tbody.trimEnd() + '\n' + addRow;
  }

  const newSlice = slice.replace(tbodyMatch[0], `<tbody>${tbody}\n</tbody>`);
  return content.slice(0, simuIdx) + newSlice + content.slice(simuIdx + slice.length);
}

function patchNonStipendSection(content, panelMarker, addRow, removeNames = []) {
  const panelStart = content.indexOf(panelMarker);
  if (panelStart < 0) return content;

  const title = '무임목사';
  const idx = content.indexOf(`<h3 class="member-section-title">${title}`, panelStart);
  if (idx < 0) return content;

  const nextSection = content.indexOf('<div class="member-section">', idx + 1);
  const slice = content.slice(idx, nextSection > 0 ? nextSection : undefined);

  if (slice.includes('member-empty')) {
    const emptyBlock = /<p class="member-empty">해당 회원이 없습니다.<\/p>/;
    const table = `<div class="table-scroll"><table class="church-table member-table"><thead><tr><th>시찰</th><th>성명</th><th>출석교회</th><th>연락처</th><th>비고</th></tr></thead><tbody>\n${addRow}\n</tbody></table></div>`;
    const newSlice = slice.replace(emptyBlock, table);
    return content.slice(0, idx) + newSlice + content.slice(idx + slice.length);
  }

  let tbodyMatch = slice.match(/<tbody>([\s\S]*?)<\/tbody>/);
  if (!tbodyMatch) return content;

  let tbody = tbodyMatch[1];
  for (const name of removeNames) {
    tbody = tbody.replace(new RegExp(`\\n<tr>[^\\n]*${name}[^\\n]*</tr>`, 'g'), '');
  }
  if (addRow && !tbody.includes(stripName(addRow))) {
    tbody = tbody.trimEnd() + '\n' + addRow;
  }

  const newSlice = slice.replace(tbodyMatch[0], `<tbody>${tbody}\n</tbody>`);
  return content.slice(0, idx) + newSlice + content.slice(idx + slice.length);
}

// 3. 김옥현 → 김옥헌
html = html.replace(/김옥현/g, '김옥헌');

// 4. 여성화 제거
html = removeMemberRows(html, ['여성화']);

// 6. 김요셉 제거 (회원 테이블)
html = removeMemberRows(html, ['김요셉']);

// 7. 권오배 시무목사 → 무임목사
html = removeMemberRows(html, ['권오배']);

const gwonRow =
  '<tr><td><span class="cat r">나주</span></td><td><span class="oname-n">권오배</span> <span class="oname-t">목사</span></td><td>공산교회</td><td class="col-phone">010-5929-2372</td><td>2025.10.14 안수</td></tr>';

const parkRow =
  '<tr><td><span class="cat r">나주</span></td><td><span class="oname-n">박병철</span> <span class="oname-t">목사</span></td><td>나주한사랑교회</td><td class="col-phone">010-4935-2127</td><td>2026.05.21 전입</td></tr>';

const panels = [
  '<div class="tab-panel on" data-panel="all">',
  '<div class="tab-panel" data-panel="gwangju">',
  '<div class="tab-panel" data-panel="naju">',
  '<div class="tab-panel" data-panel="mudeung">',
];

for (const panel of panels) {
  if (panel.includes('all') || panel.includes('naju')) {
    html = patchSimuPastorSection(html, panel, parkRow);
    html = patchNonStipendSection(html, panel, gwonRow);
  }
}

// 5. 원로·은퇴목사 우선 순서
html = reorderRetiredSection(html);

fs.writeFileSync(htmlPath, html);
console.log('✅ churches.html 회원 데이터 패치 완료');
