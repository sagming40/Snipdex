# 개발 일지

> 겪은 일 · 막힌 일 · 그때 배운 것을 적는다. **최신이 위.**
> 진행 상황은 [개발 계획](PLAN.md), 결정의 이유는 [결정 기록](decisions/README.md)에 있다.

## 현재 상태

| 항목 | 내용 |
|---|---|
| 단계 | M0 · 범위 · 화면 정하기 |
| 진행 중 | 첫 문서 세트(CLAUDE.md · decisions · PLAN · DEVLOG · README)를 `docs/initial-set` 브랜치에 썼다. 확정되면 `main`에 합친다 |
| 다음에 할 일 | REQUIREMENTS(기능 M/S/L) → 디자인 방향 · DESIGN · mockups |
| 기기별로 할 일 | 없음 (집 PC만 씀) |

---

## 2026-12-19 (1) · 옛 저장소 훑기 · 스택 · 코드 편집기 실측 · 문서 세트 시작 (집 PC)

### 한 일

- 옛 C# WinForms 저장소 `C-_CodeSnippetManager`를 훑었다. 커밋 5개(2026-05-23 하루)에 docs가 없고, 저장 말고는 기능이 거의 없었다. 목적을 사용자와 다시 맞췄다: 처음 본 코드 + **직접 찾은 설명**을 적어 두고 꺼내 보기.
- 새로 짓기로 하고(0001) stack-research 순서대로 스택을 골랐다(0002): Tauri 2 · Svelte 5 + TS + Vite · Rust + sqlx + SQLite.
- 코드 편집기는 판단 대신 두 차례 실측해서 CodeMirror 6 + Shiki로 정했다(0003). 1차는 Duet, 2차는 집 PC다([코드 편집기 실측](research/editor-size/README.md)).
- 이름을 Snipdex로 정했다. GitHub · npm · crates.io에서 겹치는 것을 찾아봤다. 같은 이름은 별 0개 저장소 둘뿐이었다. 후보 Marginalia는 검색 엔진 · 라이브러리 · 노트 앱이 많이 쓰고 있었다.
- 공개 저장소 `sagming40/Snipdex`를 만들었다(사용자). 설정 파일 세 개는 사용자가 쳤고 검수를 통과했다.

### [설계]

- 이 저장소는 **코드는 타이핑 학습 모드**다. 설정 파일 · 생성기 명령도 사용자가 친다. 의존성은 사용자가 설치하고, "못 본 의존성은 Claude가 설치" 예외도 쓰지 않는다(CLAUDE.md, 전역과 다르게).
- 문서는 Claude가 쓰고 바로 커밋 · push한다. 첫 문서 세트만 사용자가 초안을 확정했다.
- `.sqlx/`는 일부러 무시하지 않는다. sqlx 오프라인 빌드에 필요하다.

### 막힌 것 (실측 시험 앱에서)

- **Vite preview 두 개 동시 실행 실패**: 증상은 `vite:command-lock` 오류. 원인은 한 프로젝트에서 preview를 하나만 띄울 수 있어서다. 판마다 번갈아 띄웠다.
- **슬림 Monaco import 경로**: 증상은 패키지 이름으로 import하면 CSS 파일이 안 잡힌 것. 원인은 `monaco-editor`의 `exports`가 `./*` → `*.js`로 묶여 있어서다. `node_modules` 상대 경로로 import했다. 배운 것: 공식 가벼운 진입점이 없는 라이브러리를 줄이면 관리 부담이 생긴다.
- **`tauri init` 기본 식별자 거부**: 증상은 `com.tauri.dev`로는 빌드가 안 된 것. 식별자를 바꿔서 풀었다. M1에서 Snipdex 식별자를 처음부터 정한다.
- **시험 폴더 삭제 실패**: 증상은 `Remove-Item`이 실패한 것. 원인은 PowerShell 현재 위치가 그 폴더 안이어서다. 상위로 나와 다시 지웠다.
- 배운 것: JS 힙은 GC 전후로 크게 움직인다(6.8 → 10.4 MB). 비교는 Collect garbage 뒤 값으로 한다.

### 이번 세션 커밋

- `29d6699` chore: 줄 끝 · 편집기 · 무시 규칙 설정
- `f087012` docs: 코드 편집기 실측 기록을 docs/research/editor-size로
- `8b6c0c8` docs: CLAUDE.md — 프로젝트 규칙 · 스택 · 문서 지도
- `b55e2e9` docs: decisions 0001 ~ 0003 — 새로 짓기 · 스택 · 코드 편집기
- 이 블록과 PLAN · README 커밋

### 다음에 할 일

- `docs/initial-set`을 `main`에 합친다.
- REQUIREMENTS: 기능 번호 · M/S/L · 하지 않을 것. 금지어 검사를 살릴지 묻는다.
- 디자인 방향 한 문장 → DESIGN → mockups 시안 비교.
- stack-research에 이번에 새로 본 칸(데스크톱 화면 프레임워크 · Rust SQLite 라이브러리 · 코드 편집기 실측)을 넣는다.
