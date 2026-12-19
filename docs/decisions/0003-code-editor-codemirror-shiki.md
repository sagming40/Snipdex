# 0003. 코드 입력은 CodeMirror 6, 코드 보기 색칠은 Shiki로 한다

- 상태: 채택
- 날짜: 2026-12-19

## 맥락

- 앱에는 코드를 **적는 칸**과 저장한 코드를 **다시 보는 화면**이 있다.
- 사용자는 One Dark Pro · GitHub 테마처럼 **VS Code 테마**로 보고 싶어 한다.
- 이 앱은 코드를 "적어 두고 다시 보는" 노트다. 자동 완성 · 타입 검사 같은 언어 서비스는 필요 없다.
- 후보가 무거운지를 판단으로 넘기지 않고 두 차례 실측했다: [research/editor-size/](../research/editor-size/README.md).

## 결정

- **입력 칸: CodeMirror 6** (`@codemirror/view` 6.44.3 등). 줄 번호 · 기본 키맵 · 문법 색칠을 필요한 것만 골라 끼운다. Svelte 감싸개 없이 직접 붙인다.
- **보기 화면: Shiki** (4.6.1). `shiki/core` + JS 정규식 엔진 + 쓰는 테마 · 언어만 import한다. 전부 로컬로 묶고 외부 주소에서 받아 오지 않는다.

실측(Svelte 5 + Vite 빈 앱 위, 예시 JS 5줄):

| 판 | Tauri setup.exe | JS 힙 | LCP |
|---|---|---|---|
| 빈 판 | 1.93 MB | 2.3 MB | 0.04s |
| **CodeMirror + Shiki** | **2.13 MB** (+196 KB) | **6.8 MB** | 0.12 ~ 0.13s |
| Monaco 슬림 | 2.98 MB (+1.05 MB) | 26.7 MB | 0.20 ~ 0.25s |
| Monaco 전체 | 4.82 MB (+2.88 MB) | 70.6 MB | 0.22 ~ 0.24s |

## 검토한 대안

- **Monaco 전체** (0.58.0): VS Code 편집기 그대로다. 크기 · 힙 대부분이 TS 언어 서비스 워커다(ts.worker 7 MB · 힙 45.5 MB). 쓰지 않을 기능에 가장 큰 값을 낸다.
- **Monaco 슬림**(언어 서비스 · 다른 언어 정의를 뺀 판): 많이 줄지만 여전히 CodeMirror + Shiki보다 힙 약 4배다. 공식 가벼운 진입점이 없어 import 목록을 직접 만들어 관리해야 한다(겪음: 패키지 이름으로 경로가 안 잡혀 `node_modules` 상대 경로를 썼다). VS Code 테마를 쓰려면 어차피 Shiki(`@shikijs/monaco`)를 또 붙여야 한다(+447 KB). `npm audit`이 `dompurify`에 high 1 · moderate 1을 알린다. 입력 칸 조작감이 VS Code와 **똑같아야** 할 때만 고를 이유가 있다.
- **Ace** (1.45.2): 통째로 들어오는 오래된 편집기다. 테마 문제는 Monaco와 같다.
- **CodeJar** (5.0.0) · **prism-code-editor** (5.4.0): 아주 가볍지만 편집 기능이 적다. 줄 번호 · 키맵 · 괄호 짝 등을 따로 채워야 한다.
- **svelte-codemirror-editor** (2.1.0): 마지막 릴리스가 2025-10이라 직접 붙이는 쪽을 택했다.

## 감수할 것

- 색칠 엔진이 둘이다. 입력 칸(CodeMirror)과 보기 화면(Shiki)의 색이 완전히 같지 않다. 입력 칸 테마는 비슷하게 맞춘다.
- 두 라이브러리를 Svelte 부품에 직접 맞물려야 한다.
- Shiki는 언어 · 테마를 더할 때마다 묶음이 커진다. 실측은 JS 하나 · 테마 하나 기준이다.
- 측정한 힙은 페이지 JS 힙이고, Tauri 앱 실행 시 WebView2 전체 메모리는 재지 않았다.
