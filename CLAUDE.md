# Snipdex

> **이 저장소에서 Claude가 따를 규칙을 적는 문서다** — 무엇을 만드는지, 누가 무엇을 하는지, 문서가 어디 있는지.
> 진행 상황은 [개발 계획](docs/PLAN.md), 겪은 일은 [개발 일지](docs/DEVLOG.md), 왜 그렇게 정했는지는 [결정 기록](docs/decisions/README.md)에 있다.

## 무엇을 만드나

처음 본 함수 · 코드를 저장하고, 직접 찾아본 설명(검색이든 생성형 AI든)을 옆에 적어 두고, 필요할 때 꺼내 보는 **나만의 코드 도감**이다. PC에 설치하는 데스크톱 앱이고, 지금은 혼자 쓴다.

- 기본은 사용자가 설명을 찾아서 적는 것이다. 그게 학습이다. 막힐 때 묻는 어시스턴트 · 다른 개발자가 설명을 달아 주는 커뮤니티는 나중 방향이다(REQUIREMENTS "크게 보면").
- 2026-05에 손 놓은 C# WinForms 저장소 `sagming40/C-_CodeSnippetManager`(비공개)를 새 스택으로 다시 짓는 것이다. 옛 코드는 가져오지 않는다.
- **공개 저장소다.** 비밀값(비밀번호 · API 키 · 토큰)과 실제 개인 데이터는 어디에도 적지 않는다. 예시 데이터는 지어낸다.

## 스택

| 칸 | 선택 |
|---|---|
| 껍데기 | Tauri 2 |
| 화면 | Svelte 5 + TypeScript + Vite (SvelteKit 없이) |
| 뒤쪽 · DB | Rust 명령 + sqlx + SQLite |
| 코드 입력칸 | CodeMirror 6 |
| 코드 보기 색칠 | Shiki |

고른 이유는 [결정 기록](docs/decisions/README.md), 코드 편집기 실측은 [코드 편집기 실측](docs/research/editor-size/README.md)에 있다. 버전은 `package.json` · `Cargo.toml`이 원본이다(생기면).

## 작업 방식

기본은 전역 CLAUDE.md "작업 방식"이다. **전역 작업 방식과 다르게** 이 저장소는 코드 · 의존성에 대해 아래를 따른다 — Tauri · Svelte · SQLite · 데스크톱 배포를 손으로 익히는 게 목적이라서다(2026-12-19 사용자 결정).

- **코드는 기본이 타이핑 학습 모드다.** Claude는 코드 파일에 쓰지 않고, 짧은 주석을 단 코드를 보여 준다. 사용자가 치고 "코드 검수!"라고 하면 오타 · 버그를 리뷰한다. 수정 지시는 "파일 위치 + 지금 코드 + 바꿀 코드"로.
  - 코드에 해당하는 것: Svelte · TS · CSS · Rust · SQL 마이그레이션, 설정 파일(`.editorconfig` · `.gitattributes` · `.gitignore` · `package.json` · `vite.config.ts` · `tsconfig*.json` · `Cargo.toml` · `tauri.conf.json` · `capabilities/*.json`).
  - 주석은 한 줄, 왜 · 무엇인지만, 처음 나온 개념 · 헷갈리는 곳에만 단다. 비유 · 긴 설명은 코드 블록 앞 본문에 쓴다.
  - 생성기(`npm create` · `tauri init` 등)가 만드는 파일도 사용자가 명령을 친다. Claude는 명령과 무엇이 생기는지를 먼저 보여 준다.
- **문서는 Claude가 쓰고 바로 커밋 · push한다**(전역 기본 그대로). `docs/` · `README.md` · 이 파일이 해당한다. 첫 문서 세트(2026-12-19)만 사용자가 초안을 보고 확정했다.
- **의존성 · 도구 설치는 사용자가 직접 한다.** 큰 작업 전에 받을 목록 · 명령 · 왜 필요한지를 먼저 보여 준다. 전역의 "자동 작업 중에 미리 못 본 의존성은 Claude가 설치" 예외는 쓰지 않는다 — 멈추고 보여 준다.
- **코드 커밋**: 사용자가 친 코드는 검수를 통과한 뒤 Claude가 커밋한다. 커밋 본문에 검수에서 본 것(관찰값)을 적는다.
- 브랜치에서 작업하고, 확정되면 `main`에 합친다.
- 그 밖(사전 검증 · 검증 관찰값 · 마일스톤 닫기 전 점검)은 전역 설정 그대로.

## 설명할 때

- **이미 아는 것**은 개념 설명을 줄이고 이 스택에서 달라지는 점만 짚는다: React + TypeScript + Vite(주력), Rust · axum · sqlx · tokio(pc-buildcheck), PostgreSQL · SQL, pnpm · npm.
- **처음인 것**은 짧게, 일상 비유로, 이 앱 어디에 쓰는지까지 설명부터 한다: Tauri(IPC · 권한 · 설치 파일 · 업데이트), Svelte 5(rune), SQLite(FTS5), CodeMirror 6, Shiki.
- 아는 것에 빗대면 잘 통한다 — Svelte는 React와, SQLite는 PostgreSQL과, Tauri 명령은 axum 핸들러와 견준다.

## 시험 앱

라이브러리끼리 붙는지 · 크기 · 메모리처럼 문서로 확인할 수 없는 것은 작은 시험 앱으로 돌려 본다.

- 돌리기 전에 예상 무게(무엇을 확인하나 · 받을 것 · 띄울 것 · 다시 돌릴 정도)를 한 줄로 말한다. 여기서 할지 다른 기기 · Duet으로 넘길지는 사용자가 정한다.
- 저장소 밖 `D:\_tmp\` 아래 새 폴더에서 돌린다. 패키지 설치는 사용자가 한다.
- 끝나면 Claude가 띄운 프로세스만 끈다. 지울 목록 · 명령을 보여 주고 누가 지울지 묻는다. npm · cargo 공용 캐시와 `%LOCALAPPDATA%\tauri`(WiX · NSIS)는 지우지 않는다.
- 결과는 `docs/research/<주제>/`에 남긴다. 겪은 것은 "겪음"으로 적어 문서로 본 것과 구분한다.

## 문서 지도

| 문서 | 적는 것 |
|---|---|
| [개발 계획](docs/PLAN.md) | 목표, 단계와 완료 기준, 진행 현황 |
| [개발 일지](docs/DEVLOG.md) | 겪은 일 · 막힌 일 · 배운 것 (최신이 위) |
| [요구사항](docs/REQUIREMENTS.md) | 기능 번호 · 우선순위 M/S/L · 하지 않을 것 |
| [화면 디자인](docs/DESIGN.md) | 방향 · 화면 목록 · 색 · 글꼴 · 움직임 · 문구 (규격의 단일 출처) |
| [목업](docs/mockups/README.md) | 화면 시안 HTML. 채택은 B 탐험 도감 |
| [결정 기록](docs/decisions/README.md) | 결정 하나 = 파일 하나 |
| [코드 편집기 실측](docs/research/editor-size/README.md) | 코드 편집기 후보 실측 |

## 기기

| 기기 | 경로 |
|---|---|
| 집 PC | `D:\_dev\Snipdex` |
