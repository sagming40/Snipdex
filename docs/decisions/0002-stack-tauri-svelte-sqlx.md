# 0002. 스택은 Tauri 2 + Svelte 5 + Rust · sqlx · SQLite로 한다

- 상태: 채택
- 날짜: 2026-12-19

## 맥락

- **PC에서만 쓴다.** 폰은 화면이 작아 코드를 잘 안 본다(사용자). 그래서 서버 · 동기화가 필요 없다.
- **목적은 새 데스크톱 개념 배우기다.** 권한 · 설치 파일 · 업데이트 같은 것을 손으로 익히고 싶다.
- 화면은 React + TypeScript + Vite를 너무 많이 써 봐서 **변화를 주고 싶다.** 다만 데스크톱이 처음이라 도구 쪽은 공식 추천을 따른다.
- 고르는 순서는 stack-research(`D:\_dev\stack-research`)를 따랐다: QUICK_PICK 데스크톱 · DB 표 → `stacks/desktop.md` "고를 때" → `stacks/desktop/` 측정 문서.
- 버전 · 활동은 2026-12-19에 GitHub 릴리스 · npm · crates.io로 다시 확인했다.

## 결정

| 칸 | 선택 | 고른 이유 |
|---|---|---|
| 껍데기 | **Tauri 2** (2.13.1) | 권한 모델(capability · permission · scope)과 설치 파일 · 업데이트 · 서명이 한 CLI에 있고 문서로 이어져 있다. QUICK_PICK "데스크톱 개념을 배우기" 줄 |
| 화면 | **Svelte 5** (5.61.1) + TypeScript + **Vite** (8.4.4), SvelteKit 없이 | React와 가장 다르게 생겼다(컴파일러 · JSX 없음 · rune). Tauri 공식 문서가 SPA에는 Vite를 권하고, SSR은 기본 지원이 없다 |
| 뒤쪽 · DB | **Rust 명령 + sqlx** (0.9.1) + **SQLite** | 저장 · 검색 · 목록을 Rust 명령으로 두면 화면 ↔ Rust 경계(IPC)를 제대로 배운다. sqlx는 pc-buildcheck에서 써 봤고 마이그레이션이 들어 있다(sqlx-cli 0.9.0이 집 PC에 있다). 혼자 쓰는 앱이라 DB 서버 없는 파일 하나가 맞다 |

- 검색: sqlx · rusqlite가 쓰는 `libsqlite3-sys` 0.41.0의 묶음 빌드에 `SQLITE_ENABLE_FTS5`가 켜져 있다(`build.rs`로 확인). 전문 검색(FTS5)을 쓸 수 있다.
- 준비물(Rust 1.99 MSVC · Node 24 · VS 2022 C++)은 집 PC에 이미 있다.

## 검토한 대안

**껍데기**
- **Wails 3** (3.1.0): Go 메서드에서 TS 함수를 자동 생성해 경계가 타입으로 이어지고, 빌드가 빠르다(실측 45초, Tauri 첫 빌드 4분 15초 — stack-research). 하지만 Tauri 같은 권한 모델이 없고(v3 문서의 Permissions는 카메라 · 마이크 같은 웹 권한뿐), SO 질문이 26건이고 v3가 나온 지 7주라 막혔을 때 자료가 가장 적다.
- **Electron**: 자료가 가장 많다. 대신 설치 파일이 100MB대다(stack-research 실측 148MB).
- **WPF · Avalonia**(C# 이어 가기): 학교 과정과 맞지만 목적과 다르다. 집 PC .NET SDK가 9(지원 종료)라 10 LTS부터 깔아야 한다.
- **웹앱**: 폰에서 안 보니 서버를 둘 이유가 없다.
- 자체 그리기(Flutter · Avalonia 등) · OS 네이티브(WPF 등) 방식은 코드 입력칸에 웹 편집기(CodeMirror)를 못 쓰고, 웹 UI 재료를 그대로 못 가져온다 *(판단)*.

**화면**
- **React + Vite**: 익숙해서 변화가 없다.
- **Vue 3.5**: 오래 안정됐지만 API 스타일이 둘이라 자료가 갈린다.
- **Solid 2** (2.0.5): JSX는 같고 반응성이 다르다. 하지만 `vite-plugin-solid` 안정판(2.11.17)은 `solid-js ^1.7.2`용이라, 2.0을 쓰려면 프리릴리스 `3.0.0-next.27`을 써야 한다(npm dist-tags). 데스크톱이 처음인데 화면까지 프리릴리스를 안지 않는다.

**DB를 다루는 자리 · 라이브러리**
- **`tauri-plugin-sql`** (2.7.0): 화면 TS에서 SQL을 바로 친다. 빠르지만 Rust를 거의 안 만진다(속은 sqlx 0.9.1이다).
- **rusqlite** (0.44.0): 동기 방식이라 Tauri 상태(`State<Mutex<..>>`)를 더 직접 만진다. 새것이지만, 새로 배우는 게 Tauri · Svelte로 충분히 많아서 DB는 써 본 도구로 둔다.
- **MariaDB**(옛 저장소): 혼자 쓰는 앱에 DB 서버를 띄울 이유가 없다.

## 감수할 것

- Tauri `invoke('명령이름', {인자})`는 문자열 경계라 명령 이름 · 인자 키 오타가 실행 중에야 드러난다.
- 언어가 둘(TS + Rust)이다. 첫 빌드가 길고 `target` 폴더가 1GB를 넘는다(시험 앱에서 약 1.4GB 예상, 겪음은 1분 15초).
- Svelte는 React보다 부품 · 자료가 적다.
- sqlx `query!` 매크로는 빌드 때 DB(`DATABASE_URL`)나 `.sqlx/` 오프라인 데이터가 있어야 한다.
- Tauri 3이 alpha로 진행 중이다(2026-12-13 alpha.7). 안정판이 나오면 옮기는 작업이 생긴다.
