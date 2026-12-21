# 개발 일지 · M1 뼈대

> **M1(2026-12-20 ~ 2026-12-21) 동안의 개발 일지 날짜 블록을 보관하는 문서다.** 고치지 않는다.
> 지금 일지는 [개발 일지](../DEVLOG.md), 진행 상황은 [개발 계획](../PLAN.md)에 있다.
> `feat/m1-skeleton`은 커밋 하나로 묶어(squash) `main`에 합쳤다. 그 브랜치의 커밋 해시는 `main` 기록에 없다.

## 2026-12-21 (3) · M1 닫기 전 점검 (회사 PC)

### 1. 문서 ↔ 코드 대조

| 문서 · 항목 | 결과 | 근거 |
|---|---|---|
| PLAN M1 Svelte · Tauri 뼈대 | 구현됨 | `src/` · `src-tauri/`, `tauri dev` 창 |
| PLAN M1 창 제목 · 식별자 · 아이콘 | 구현됨 | `tauri.conf.json`, 작업 표시줄 화면 |
| PLAN M1 IPC 첫 연습 | 구현됨 | `greet`, 성공 · 오류 화면 |
| PLAN M1 권한 · CSP | 구현됨 | `permissions: []`, `app.version not allowed` · CSP 차단 화면 |
| REQUIREMENTS F-30 설치 파일 | 구현됨(앞 절반) | `Snipdex_0.1.0_x64-setup.exe` 설치 · 실행. SQLite 파일은 M2 |
| 결정 0002 스택 | 구현됨(sqlx · SQLite 전까지) | `package.json` · `Cargo.toml` |
| DESIGN 4장 아이콘 | 구현됨 | `src-tauri/icons/` 17개가 원본 SVG에서 나온 것과 같음 |
| DESIGN 4장 색 | 일부러 미룸 | `--night` · `--text`만. 나머지는 M2 |
| DESIGN 5장 글꼴 | 일부러 미룸 | 지금은 `system-ui`. M2로 적음 |
| DESIGN 2 · 3 · 6 · 7 · 8장 화면 · 움직임 · 문구 | 일부러 미룸 | 스니펫이 생기는 M2 · M3로 적음 |
| README 상태 · 실행 | 다름 → 고침 | "실행할 수 있는 코드가 없다"가 남아 있었다 |
| `src-tauri/build.rs` 들여쓰기 | 다름 → 고침 | `cargo fmt --check` 1건. 생성기가 2칸으로 만들었다 |

요약: 구현됨 7 · 다름 2 · 빠짐 0 · 미룸 3

### 2. 전체 검증

| 검사 | 명령 | 관찰값 |
|---|---|---|
| 테스트 | `cargo test` | 0건(테스트가 없다. M2부터 쓴다) |
| 린트 · 타입 | `npm run check` · `cargo clippy -D warnings` | 92파일 오류 0 · 경고 0 |
| 서식 | `cargo fmt --check` | `build.rs` 1건 → 사용자가 `cargo fmt`, 다시 돌려 0건 |
| 빌드 | `npm run build` · `npx tauri build` | JS 37.36 kB · setup.exe 1,825KB |
| 주요 흐름 | 설치 → 실행 → "Rust 부르기" | 설치한 앱에서 "Rust가 받았어: <이름>"(사용자 화면) |
| 운영 | — | 서버 없음 |

### 3. 문서끼리 맞추기

- README 상태 · 실행 방법, CLAUDE.md "생기면"을 고쳤다. 문서 링크 75개, 깨진 것 0.
- 어느 단계에도 없던 것을 PLAN에 넣었다: F-02 · F-10 · F-11 · 저장 안 한 입력 묻기 · 글꼴 묶기 · 화면 틀(M2), F-20 · 발견 장면(M3).

### 4. 안전 점검

- 비밀값: 전체 커밋 기록에서 키 · 비밀번호 · 토큰 0건. 문서 · 코드에 서버 IP 0건.
- 의존성 경고: `npm audit` 0건, `cargo audit` 취약점 0건(387개).
- 남의 데이터 · 비로그인: 해당 없음. 혼자 쓰는 PC 앱이고 계정이 없다.

### 5. 확인하지 못한 것

- 앱 지우기(`uninstall.exe`)와 덮어 깔기. M4에서 본다.
- 다른 PC에 설치하기. 집 PC에서는 아직 설치 파일을 만들지 않았다.

---

## 2026-12-21 (2) · 아이콘 · 설치 파일 (회사 PC)

### 한 일

- **아이콘**: 시안 31개를 그려 22번 "내다보는 녀석"(`{ }` 안의 두 눈)을 골랐다([비교 보드](../mockups/Icon.html), 규격은 [DESIGN](../DESIGN.md) 4장).
  - `npx tauri icon`으로 `src-tauri/icons/`를 다시 만들고, 폰용 `android` · `ios` 폴더는 지웠다.
  - 창 · 작업 표시줄 · 설치 파일 · 바탕화면 바로가기에 22번이 나온다(사용자 화면).
- **설치 파일**: `bundle.targets`를 `nsis`로 줄이고, 설치 화면을 한국어로, 설치 파일 아이콘을 22번으로 했다.
  - `Snipdex_0.1.0_x64-setup.exe` 1,825KB. 설치하면 8.0MB다. 관리자 권한 없이 `%LOCALAPPDATA%\Snipdex`에 깔린다.
  - 설치 화면이 한국어로 나왔고, 설치한 앱이 켜졌다(사용자 화면). 시작 메뉴 바로가기도 생겼다.

### [설계]

- **아이콘은 16 · 24 · 32px에서 먼저 본다.** 처음 고른 20번(수첩 그림)은 크게는 좋았지만 작업 표시줄에서 조잡했다. 괄호와 두 눈만 남기고 다 뺐다.
- 별 · 일식 시안은 정한 방향이 아니라 Claude가 넓힌 것이었다. 정한 방향은 수첩과 지도다.
- 아이콘 그림만 바꾸면 전에 만든 실행 파일을 그대로 쓸 수 있어서, `cargo clean -p snipdex` 뒤에 띄웠다 *(판단)*.

### 막힌 것

- 막힌 것은 없다. `tauri build`가 처음에 NSIS와 보조 파일을 `%LOCALAPPDATA%\tauri`에 받는다.

### 이번 세션 커밋

- `9ae179a` feat: 앱 아이콘 "내다보는 녀석" · NSIS 설치 파일

### 다음에 할 일

- M1 닫기 점검 → `main`에 합치기.

---

## 2026-12-21 (1) · 권한 정리 · CSP (회사 PC)

### 한 일

- **권한 정리**: `capabilities/default.json`의 `core:default`를 빼고 `permissions`를 비웠다.
  - 사용자 화면: Console에서 `plugin:app|version`을 부르면 전에는 `'0.1.0'`, 뒤에는 `app.version not allowed`. `greet`는 성공 · 오류 둘 다 그대로다.
- **CSP**: `csp: null`을 `default-src 'self'` · `connect-src ipc: http://ipc.localhost`로 바꿨다.
  - `tauri build --debug --no-bundle`로 만든 앱에서 확인했다(사용자 화면). `fetch("https://example.com")`은 CSP로 막혔다. `greet` 응답이 나왔고 `IPC custom protocol failed` 경고는 없었다.
  - `npm run check` 92파일 오류 0.
- 회사 PC에서 처음 돌렸다. `npm ci` 뒤 `tauri dev` · 디버그 빌드가 된다.
- 다 합쳐진 원격 브랜치 `docs/*` 여섯 개를 지웠다.

### [설계]

- 권한 파일은 지우지 않고 빈 목록으로 둔다. 플러그인을 붙일 때 쓰는 권한만 한 줄씩 더한다.
- `invoke_handler`에 등록한 우리 명령은 빈 목록이어도 불린다. Tauri 2.13.1 소스에서 보고 화면으로 확인했다.
- CSP는 Tauri가 앱 안의 HTML을 내줄 때 붙는다. `tauri dev` 화면은 Vite가 내주므로 **CSP 확인은 빌드한 앱에서 한다.**
- `connect-src`가 틀려도 `invoke`는 다른 통로(postMessage)로 돌아가 성공한다. 응답만 보지 말고 Console 경고까지 본다.
- 작업 방식을 바꿨다: 커밋은 뭉터기로, M1 뒤로는 `main`에서 바로 작업한다(CLAUDE.md "작업 방식").

### 막힌 것

- 막힌 것은 없다. 개발자 도구를 열면 `com.chrome.devtools.json` · `.js.map`이 CSP에 막혔다는 빨간 줄이 나온다. 도구가 찾는 파일이라 앱 동작과 관계없다.

### 이번 세션 커밋

- `eab7733` docs: 작업 방식 — 브랜치 없이 main에서 바로
- `00bb26a` feat: 화면 권한 비우기 · CSP 정하기

### 다음에 할 일

- 아이콘 → `tauri build`(bundle targets `nsis`) → 설치해서 실행.

---

## 2026-12-20 (3) · 템플릿 정리 · invoke 첫 연습 (집 PC)

### 한 일

- **템플릿 화면 걷어 내기**(`1e5fa18`): `src/assets/` · `Counter.svelte` · `public/`을 지우고, `index.html`을 `lang="ko"`로 바꿨다. `app.css`는 296줄에서 `--night` · `--text` · `color-scheme: dark`만 남겼다.
  - `npm run check` 91파일 오류 0. `npm run build` JS 26.15 kB(37.62 kB에서 줄어듦). 창에 남색 바탕 · 제목 · 설명 한 줄(사용자 화면).
- **invoke 첫 연습**(`a3c486d`): `@tauri-apps/api` 2.13.0을 사용자가 설치했다(`dependencies`).
  - Rust `greet(name) -> Result<String, String>`: 앞뒤 공백을 자른 뒤 비면 `Err`. `invoke_handler`에 등록했다.
  - 화면은 `$state` · `bind:value` · `onclick`으로 입력 → `invoke` → 응답 / 오류를 보인다.
  - 사용자 화면: 빈칸 → 빨간 "이름이 비어 있어", 공백만 → 같은 오류, 이름 입력 → "Rust가 받았어: <이름>". `npm run check` 오류 0, `cargo check` 통과.
  - M1 완료 기준 앞 절반("버튼을 누르면 Rust 명령의 응답이 화면에 보인다")을 채웠다.

### [설계]

- 첫 IPC 연습은 성공 · 실패를 둘 다 겪게 짰다. Rust `Err(String)`이 JS에서 Promise reject로 오는 길을 먼저 보여 두면, M2의 저장 오류 처리를 같은 모양으로 쓸 수 있다.
- 앱이 등록한 명령은 capability 없이 모든 창에서 부를 수 있다. 플러그인 명령은 capability에 적어야 한다. 이 차이는 capability 정리 때 다시 본다.

### 막힌 것

- **검수에서 발견: `#[cfg_attr(mobile, tauri::moblie_entry_point)]` 오타.**
  - 원인: `cfg_attr(mobile, …)`은 모바일 빌드에서만 뒤 속성을 읽는다. 그래서 PC의 `cargo check` · `tauri dev`가 통과했다.
  - 해결: `mobile`로 고친 뒤 커밋했다.
  - 배운 것: 조건부 속성 안의 오타는 검사가 못 잡는다. 눈으로 본다.
- 편집기 포매터가 `lib.rs`를 4칸 들여쓰기로, `App.svelte`를 큰따옴표로 바꿨다. 동작은 같아서 두었다. 포매터 설정은 나중에 한쪽으로 맞춘다.

### 이번 세션 커밋

- `1e5fa18` chore: 템플릿 화면 걷어 내기
- `a3c486d` feat: Rust 명령 greet를 화면에서 invoke로 부르기

### 다음에 할 일

- capability를 필요한 권한만 남게 줄이고, `csp: null` 대신 값을 정한다.
- 아이콘 → `tauri build`(bundle targets `nsis`) → 설치해서 실행.

---

## 2026-12-20 (2) · M1 시작: Vite 뼈대 · Tauri 붙이기 (집 PC)

### 한 일

- 타이핑 학습 모드로 M1 첫 두 조각을 했다. 명령 · 설정은 사용자가 치고 Claude가 검수했다.
- **Vite 뼈대**(`b37eb4d`): `D:\_tmp`에서 create-vite 9.4.1 `svelte-ts`로 만든 뒤 필요한 파일만 저장소로 옮겼다.
  - 옮긴 파일은 템플릿과 바이트까지 같다(`package.json` `name`만 `snipdex`).
  - 받은 것: svelte 5.62.0 · vite 8.4.4 · typescript 6.0.3 · svelte-check 4.8.1. `npm install` 47개, 취약점 0.
  - `npm run check` 92파일 오류 0 · 경고 0. `npm run build` 91ms, JS 37.62 kB. 브라우저 `localhost:5173`에서 카운터 0 → 1, 콘솔 오류 0.
- **Tauri 붙이기**(`4a4786c`): `@tauri-apps/cli` ^2.13.1을 넣고 `tauri init`으로 `src-tauri/`를 만들었다.
  - 식별자 `com.sagming.snipdex`, 창 Snipdex 1280 × 800 · 최소 900 × 700.
  - Rust 패키지 이름을 기본값 `app` · `app_lib`에서 `snipdex` · `snipdex_lib`로 바꿨다. 실행 파일이 `snipdex.exe`로 나온다.
  - `vite.config.ts`는 Tauri 공식 Vite 안내대로 고쳤다(strictPort · `src-tauri` 감시 제외 · `chrome105` 등).
  - `cargo check` 통과(첫 검사 30.00s). `npx tauri dev`로 Snipdex 창이 뜨고 카운터가 올랐다(사용자 화면). 창을 가장 작게 줄여 보니 더 안 줄어들었다(사용자 화면).

### [설계]

- 생성기는 저장소 밖 `D:\_tmp`에서 돌리고 필요한 파일만 옮긴다. 저장소 안에서 돌리면 "비어 있지 않음" 질문에서 docs를 지우거나 README · `.gitignore`를 덮어쓸 수 있다.
- Vite DevTools(`@vitejs/devtools*` 0.9.x 셋)는 넣지 않는다. 1.0 전이고, Tauri 창에는 WebView2 개발자 도구가 따로 있다.
- Tauri Vite 설정에서 `TAURI_DEV_HOST` · `hmr`은 뺐다. iOS 실기기용이라 PC 전용 앱엔 필요 없다 *(판단)*.
- `bundle.targets "all"`은 설치 파일 단계에서 NSIS로, `csp: null`은 capability 정리 때 본다.

### 막힌 것

- **create-vite에 전체 경로를 주자 경로가 깨졌다.**
  - 증상: `D:\_tmp\snipdex-vite`를 줬더니 "D_tmpsnipdex-vite is not empty"가 떴다.
  - 원인: 역슬래시가 빠져 이름이 하나로 붙었다. 어느 폴더를 가리키는지 알 수 없었다.
  - 해결: Cancel하고, `cd D:\_tmp` 뒤 이름만 줬다.
  - 배운 것: 생성기에는 상대 이름만 준다. "not empty"에서 지우기를 고르지 않는다.
- **"Add Vite DevTools?"에 Yes를 눌러 받을 목록에 없던 의존성 3개가 붙었다.** 폴더를 지우고 두 질문 모두 No로 다시 만들었다. 미리 보여 줄 질문 목록에 이 질문이 빠져 있었다.
- **여러 줄 `Copy-Item`이 붙여 넣기에서 쪼개져 `Path[0]:` 입력을 기다렸다.** Ctrl + C 뒤 한 줄짜리 명령으로 나눠 쳤다.
- 검수에서 찾은 것: 식별자가 기본값 `com.tauri.dev`로 남아 있었고(`tauri build`가 거부한다), 주석 오타 2개가 있었다. 고친 뒤 커밋했다.

### 이번 세션 커밋

- `b5e60d3` docs: B 목업 점검 반영
- `d89b35d` docs: M0 닫기 전 점검 (브랜치 없이 main에 바로 올림)
- `50fed38` docs: M0 닫기
- `b37eb4d` feat: Svelte 5 + TS + Vite 뼈대 (`feat/m1-skeleton`)
- `4a4786c` feat: Tauri 2 붙이기 (`feat/m1-skeleton`)
- `6758567` docs: DEVLOG 2026-12-20 (2) M1 시작 · PLAN M1 진행
- `3b54834` chore: `.gitignore`에 `.claude/` 추가 (사용자가 침, 목업용 `launch.json`은 기기 전용으로 남김)

### 다음에 할 일

- 템플릿 예시 화면 · 그림 걷어 내기, 아이콘 Snipdex로.
- `@tauri-apps/api` 2.13.0 설치(사용자) → Rust 명령 하나를 `invoke`로 부르기.
