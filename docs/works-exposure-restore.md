# Works 노출 중단 기록 및 복원 방법 (2026-12-09)

## 배경
사업 방향이 제조업 우선으로 변경되면서, 자체 프로젝트(Works)의 **메인·헤더·푸터 노출을 중단**했다.
**자료 폐기가 아니다** — 아래 항목은 전부 보존되어 있고 URL도 그대로 살아 있다.

## 보존된 것 (삭제 금지)
- `/works.html` — 작업 그리드 (계속 빌드됨, 링크만 안 됨)
- `/work/<slug>/` 상세 11건 — dude, edithplastic, edithplasticcom, brandchecker, edithnaming, sonsujor, godnyotti, bondi, palmancy, dreamancy, harusuhang
- `data/projects.js` — 프로젝트 데이터 원본
- `assets/work/<slug>/` — poster.webp · scroll.mp4 · full.webp · mobile.webp · feat*.webp
- `tools/build.js`의 `buildWorks()` / `buildWork()` 함수 — 그대로 실행됨

## 제거된 노출 위치 (3곳)
1. 메인 `buildHome()`의 **Selected Works 섹션** (두드·브랜드체커·손수저·갓뇨띠 카드)
2. `nav()` 캡슐 헤더·모바일 메뉴의 **Works 링크**
3. `foot()` 푸터 메뉴의 **Works 링크**

## 복원 방법
마지막으로 Works가 노출되던 커밋: **`6269a83`** (2026-12-09, "메인 전면 개편 — Artaud 참고 다크 바이올렛 테마")

```bash
# 해당 시점의 buildHome Selected Works 블록과 nav/foot 확인
git show 6269a83:tools/build.js
```

1. 위 커밋의 `tools/build.js`에서 `Selected works` 섹션 블록(`<span class="lbl">Selected works</span>` ~ `</section>`)을 복사해 현재 `buildHome()`에 삽입
2. `nav()` 캡슐과 `.m-nav`, `foot()` 메뉴에 `<a href="/works.html">Works</a>` 복원
3. `node tools/build.js` → commit → push

## 주의
- 콘셉트 시안(Concept Lab)은 **가상 브랜드**다. 복원하더라도 실제 납품 사례와 섞어 표기하지 말 것.
- Selected Works 카드의 상태 배지는 "자체 제작 · 운영"이었다 (고객 납품 아님).
