---
name: oname-len2
description: >-
  Formats two-character Korean personal names with oname-len2 markup so they
  align to three-character name width across 호남노회 pages. Use when adding or
  editing person names in HTML, especially two-letter names like 장실 or 최영,
  or when the user mentions oname-len2, 두 글자 이름, or name width alignment.
---

# 두 글자 성명 (oname-len2)

## 규칙

성명이 **한글 2글자**이면 공백 패딩(`장  실`) 대신 `oname-len2` 마크업을 쓴다. HTML 공백은 하나로 축약되므로 패딩용 공백은 동작하지 않는다.

## 마크업

**강조(기본) — `oname-n`**

```html
<span class="oname-n oname-len2" aria-label="장실"><span class="oname-ch">장</span><span class="oname-ch">실</span></span> <span class="oname-t">목사</span>
```

**보조(교회별·2번째 이후) — `oname-plain`**

```html
<span class="oname-plain oname-len2" aria-label="장실"><span class="oname-ch">장</span><span class="oname-ch">실</span></span> <span class="oname-t">목사</span>
```

- `aria-label`에 붙여 쓴 전체 이름(공백 없음)
- 직분은 기존처럼 `<span class="oname-t">목사</span>` 등 분리
- 3글자 이상 이름은 기존 `<span class="oname-n">홍길동</span>` 패턴 유지

## CSS (sub.css)

`.oname-len2`는 `3em` 너비 flex로 두 글자를 양끝 정렬한다. 별도 수정 불필요.

## 작업 절차

1. 성명 입력 시 글자 수 확인 — **정확히 2글자**면 `oname-len2` 적용
2. `장  실`, `최  영`처럼 공백 패딩된 기존 데이터는 위 마크업으로 교체
3. `src/sub/churches.html` 회원·교회 데이터 변경 후:
   ```bash
   node scripts/rebuild-church-view-html.js
   ```
4. 여러 HTML 일괄 변환:
   ```bash
   node scripts/format-oname-len2.js
   ```
   (인자 없으면 대표 서브 페이지 + churches.html)

## 총대 명부 컴마 목록

`representatives.html` 등 컴마 나열은 `.dept-comma-list` + `.dept-comma-item` 사용. 이름마다 한 줄씩 줄바꿈된다.

```html
<div class="dept-cell-body dept-comma-list">
  <span class="dept-comma-item">최사채</span>
  <span class="dept-comma-item"><span class="oname-n oname-len2" aria-label="장실"><span class="oname-ch">장</span><span class="oname-ch">실</span></span></span>
</div>
```

부총대 등 괄호 안 목록은 `small.dept-comma-sub.dept-comma-list` 사용.

## 원로·은퇴목사 우선 순서

전체 탭 `원로, 은퇴목사` 섹션 상단 우선 호명:

1. 박종원 2. 임병규 3. 김권배 4. 이경일 5. 김해산 6. 신길우 7. 지윤상

정렬 스크립트:

```bash
node scripts/reorder-retired-pastors.js
node scripts/rebuild-church-view-html.js
```

## 체크리스트

- [ ] 2글자 이름에 `oname-len2` + `oname-ch` 2개 + `aria-label`
- [ ] 공백 패딩(`X  Y`) 미사용
- [ ] churches.html 변경 시 rebuild 실행
- [ ] 컴마 나열은 `.dept-comma-list` 사용
