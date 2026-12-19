# 인계 — 코드 편집기 크기 시험 앱

> **코드 편집기 후보(CodeMirror 6 · Monaco)를 넣었을 때 앱이 얼마나 커지는지 재는 시험 앱 작업을 넘기는 문서다.** 2026-12-19 집 PC 대화에서 정했다. 이 문서만 보고 돌릴 수 있게 썼다.
> 결과는 맨 아래 "보고 형식"대로 돌려준다. 고를 결정은 사용자가 결과를 보고 내린다.
> 넘긴 그대로 보관한다. 돌려받은 결과는 [result-1.md](result-1.md), 모아 본 표는 [README.md](README.md).

## 배경

- 2026-05 손 놓았던 `sagming40/C-_CodeSnippetManager`(C# WinForms)를 새 스택으로 다시 만든다. 처음 본 함수 · 코드를 저장하고, 찾아본 설명을 같이 적어 두고, 필요할 때 꺼내 보는 개인 학습 노트 데스크톱 앱이다.
- 정한 스택: **Tauri 2 + Svelte 5 + TypeScript + Vite**, 뒤쪽은 **Rust + sqlx + SQLite**.
- 남은 칸은 코드 입력칸이다. Monaco는 npm 패키지가 76.4MB, CodeMirror 본체 넷은 약 2.2MB다(2026-12-19 `npm view dist.unpackedSize`). 하지만 Vite가 실제로 묶는 크기는 아직 모른다. 그 크기를 잰다.
- Tauri 빈 앱 설치 파일은 1.38MB였다(stack-research `stacks/desktop/installer_size.md` 실측). 편집기가 이 위에 얼마를 더하는지가 궁금한 점이다.

## 판 네 개

모두 **Svelte 5 + TypeScript + Vite 빈 앱**에서 시작한다(`npm create vite@latest`, 템플릿 `svelte-ts`). Tauri는 붙이지 않는다. Vite 빌드 결과(`dist/`)만 잰다.

| 판 | 넣을 것 | 화면 |
|---|---|---|
| A. 빈 판 | 없음 | 템플릿 그대로 |
| B. CodeMirror | `@codemirror/view` · `state` · `language` · `commands` + `@codemirror/lang-javascript` · `@codemirror/lang-python` | 편집기 하나. 줄 번호 · 기본 키맵 · JS 문법 색칠 |
| C. Monaco | `monaco-editor` | 편집기 하나. JS 언어. Vite에서 편집기 워커를 `?worker` import로 연결한다(Monaco 공식 ESM 안내를 따른다) |
| D. Monaco + Shiki | C + `@shikijs/monaco` + `shiki` | C에 `one-dark-pro` 테마를 Shiki로 입힌다. 테마 · 문법은 **로컬로 묶는다**(esm.sh 등에서 받아 오지 않게) |

- 화면에는 같은 예시 코드(아래)를 띄운다. 기능은 이 이상 넣지 않는다. 판끼리 견주는 게 목적이다.
  ```js
  function greet(name) {
    return `Hello, ${name}!`;
  }
  console.log(greet("snippet"));
  ```
- 버전은 2026-12-19 npm 기준이다: vite 8.4.4 · create-vite 9.4.1 · svelte 5.61.1 · @sveltejs/vite-plugin-svelte 7.3.3 · @codemirror/view 6.44.3 · @codemirror/lang-javascript 6.2.5 · @codemirror/lang-python 6.2.1 · monaco-editor 0.58.0 · shiki · @shikijs/monaco 4.6.1. 돌릴 때 받은 실제 버전을 적는다.

## 잴 것

1. **빌드 결과 크기**: 판마다 `npm run build` 뒤 `dist/` 전체 크기, JS 파일 합(원본 · gzip), 워커 파일 수 · 크기, 가장 큰 파일 하나.
2. **빌드 시간**: `npm run build` 두 번 돌려 둘 다 적는다.
3. **(되면) 첫 표시 시간**: `npm run preview`로 띄워 Chrome(또는 Edge) 개발자 도구 Performance에서 편집기가 보일 때까지 걸린 시간을 판마다 두 번 잰다. 못 재면 "못 잼"이라고 적는다.
4. **(되면) 메모리**: 같은 탭의 JS 힙 크기(개발자 도구 Memory)를 판마다 적는다. 웹뷰 전체 메모리가 아니라는 것을 같이 적는다.

## 규칙

- 사용자 stack-research `CLAUDE.md` "시험 앱 규칙"을 따른다. 요지는 이렇다.
  - **도구 · 의존성 설치는 사용자가 직접 한다.** 받을 패키지 목록 · 명령 · 왜 필요한지 · 대략 크기를 먼저 보여 주고, 사용자가 친 뒤 확인하고 빌드한다. 미리 못 본 패키지가 더 필요하면 멈추고 보여 준다.
  - 시험 코드는 저장소 밖 임시 폴더에서 돌린다.
  - 끝나면 띄운 프로세스는 내가 띄운 것만 끈다. 시험 폴더(`node_modules` 포함)는 지울 목록 · 명령을 보여 주고 누가 지울지 묻는다. **npm 공용 캐시는 비우지 않는다.**
- 겪은 것(오류 · 우회)은 "겪음"이라고 적어서 문서로 본 것과 구분한다. 공식 자료로 확인하지 못한 판단은 *(판단)*으로 표시한다.
- 같은 오류로 두세 번 막히면 멈추고 사용자에게 알린다.

## 보고 형식

```
## 결과 — 코드 편집기 크기 시험 (YYYY-MM-DD, 기기)

| 판 | dist 전체 | JS 합 (원본 / gzip) | 워커 수 · 크기 | 가장 큰 파일 | 빌드 시간 (1회 / 2회) | 첫 표시 | JS 힙 |
|---|---|---|---|---|---|---|---|
| A. 빈 판 | | | | | | | |
| B. CodeMirror | | | | | | | |
| C. Monaco | | | | | | | |
| D. Monaco + Shiki | | | | | | | |

- 실제 받은 버전:
- 겪은 것:
- 못 잰 것 · 이유:
- 지운 것 / 남긴 것:
```

결과는 사용자가 새 스니펫 앱 저장소의 `docs/decisions/`(코드 편집기 결정)와 stack-research 층 문서에 옮긴다.
