# 결과 2 — 코드 편집기 크기 시험: 슬림 Monaco · CodeMirror + Shiki · Tauri 설치 파일 (2026-12-19, 집 PC · Node 24.15.0 · npm 11.12.1 · Rust 1.99.1)

> **[result-1.md](result-1.md)를 읽고 *(판단)*으로 남긴 세 가지를 측정으로 바꾼 보고다.** 한눈에 볼 표는 [README.md](README.md).
> 한 프로젝트(`D:\_tmp\editor-size2`)에 패키지를 다 깔고 판마다 `VARIANT=X vite build`로 따로 묶었다.

## Vite 빌드 크기

| 판 | dist 전체 | JS 원본 / gzip | 워커 | 가장 큰 파일 | 빌드 |
|---|---|---|---|---|---|
| A. 빈 판 | 77,925 B | 37,041 / 14,627 | 0 | index 37,041 | 87ms |
| B. CodeMirror | 495,869 B | 476,751 / 163,865 | 0 | index 476,751 | 132ms |
| C. Monaco 전체 | 14,592,714 B | 14,228,328 / 3,369,388 | 6 · 9,664,099 | ts.worker 6,956,764 | 1.70s |
| D. Monaco + Shiki | 15,040,035 B | 14,675,649 / 3,461,595 | 6 · 9,664,099 | ts.worker 6,956,764 | 1.75s |
| E. Monaco 슬림 | 4,769,859 B | 4,405,473 / 1,125,814 | 1 · 341,081 (editor.worker) | index 4,059,132 | 720ms |
| F. CodeMirror + Shiki | 891,827 B | 872,709 / 245,526 | 0 | index 872,709 | 157ms |

- gzip: Python `gzip` 레벨 9. 1차(.NET Optimal)와 몇 % 다를 수 있다. B · C · D는 1차와 수백 B 안쪽으로 같았다.

## Tauri 설치 파일 (같은 Tauri 앱, `frontendDist`만 바꿔 빌드)

| 판 | NSIS setup.exe | MSI | app.exe | A 대비 setup 증가 | setup 중 편집기 몫 |
|---|---|---|---|---|---|
| A | 1,933,882 B | 2,887,680 B | 8,666,624 B | — | — |
| F | 2,129,864 B | 3,084,288 B | 8,864,256 B | +195,982 B | 9% |
| E | 2,980,722 B | 3,923,968 B | 9,704,960 B | +1,046,840 B | 35% |
| C | 4,818,339 B | 5,758,976 B | 11,542,016 B | +2,884,457 B | 60% |

- tauri 2.13.1 · `tauri init --ci` 기본(`tauri-plugin-log` 포함). 빌드: 첫 빌드 1분 15초(Rust 컴파일), 그 뒤 판마다 25 ~ 29초.

## 첫 표시 · JS 힙 (Chrome 시크릿 창, DevTools, 사용자가 잼)

| 판 | LCP | JS 힙 |
|---|---|---|
| F | 0.13s / 0.12s (div.cm-line) | Main 6.8 MB |
| E | 0.25s / 0.20s / 0.20s (span) | Main 25.5 MB + editor.worker 1.2 MB = 26.7 MB |
| (1차) B · C | 0.07 · 0.06s / 0.24 · 0.22s | 5.8 MB / 70.6 MB |

## 판단 → 측정

| 판단 | 측정 |
|---|---|
| TS 워커를 빼면 Monaco가 꽤 준다 | **맞음.** dist 14.6 → 4.8 MB(33%), 워커 6 → 1, 힙 70.6 → 26.7 MB. 그래도 CodeMirror(B)의 dist 약 10배, 힙 약 4배 |
| Shiki를 CodeMirror에 붙여도 약 447 KB | **조금 작음.** F − B = 395,958 B (gzip 81,661 B) |
| Monaco를 넣으면 앱 대부분이 편집기 | **전체판만 맞음.** 설치 파일 중 C 60% · E 35% · F 9%. dist 증가가 설치 파일에 그대로 붙지 않는다(C: dist +14.5 MB → setup +2.9 MB) |

## 겪은 것

- 겪음: Vite는 한 프로젝트에서 `vite preview`를 둘 동시에 못 띄운다(`vite:command-lock`). 판마다 번갈아 띄웠다.
- 겪음: 첫 `tauri build`가 WiX 3.14 · NSIS 3.13 · nsis_tauri_utils 0.6.1을 GitHub에서 받아 `%LOCALAPPDATA%\tauri`(125 MB)에 넣었다.
- 겪음: `tauri init` 기본 식별자 `com.tauri.dev`는 빌드가 거부해서 `local.editorsize.test`로 바꿨다.
- 겪음: `npm audit`이 `monaco-editor` 0.58.0 → `dompurify`에 high 1 · moderate 1을 알렸다. 고치지 않았다.
- 겪음: JS 힙은 GC 전후로 크게 움직였다(F: 6.8 → 10.4 MB). F 6.8 MB는 GC 뒤 값, E 26.7 MB는 화면에 증가 중(↑245 kB/s) 표시가 있어 GC 직후인지 확실하지 않다.
- 슬림 Monaco 구성: `editor.main.js`에서 lsp · 언어 서비스(ts · css · html · json) · JS 밖의 언어 정의를 뺐다. 찾기 · 접기 · 괄호 짝 등 편집기 기능은 남겼다.
- 화면 확인: E · F 모두 떴고 콘솔 오류가 없었다. F의 Shiki 판은 `shiki one-dark-pro`, 배경 rgb(40,44,52). 줄 배치가 어긋난 것은 Vite 템플릿 CSS 탓이다.

## 못 잰 것

- 설치 뒤 디스크 사용량, Tauri 앱 실행 시 WebView2 전체 메모리.
- Tauri가 화면 파일을 어떻게 압축해 넣는지(방식은 확인 안 함).
