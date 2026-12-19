# 결과 1 — 코드 편집기 크기 시험 (2026-12-19, 집 PC · Windows · Node 24.15.0 · npm 11.12.1)

> **[handoff.md](handoff.md)의 판 A ~ D를 Duet이 재고 돌려준 원본 보고다.** 한눈에 볼 표는 [README.md](README.md), 이어서 잰 것은 [result-2.md](result-2.md).
> 받은 그대로 두었다. 기기 이름만 뺐다.

| 판 | dist 전체 | JS 합 (원본 / gzip) | 워커 수 · 크기 | 가장 큰 파일 | 빌드 시간 (1회 / 2회) | 첫 표시 (LCP) | JS 힙 |
|---|---|---|---|---|---|---|---|
| A. 빈 판 | 77,920 B (7개) | 37,041 B / 14,627 B | 0 | index.js 37,041 B | 79ms / 80ms | 0.04s / 0.04s (img.base) | 2.3 MB |
| B. CodeMirror | 495,947 B (5개) | 476,829 B / 164,215 B | 0 | index.js 476,829 B | 123ms / 127ms | 0.07s / 0.06s (div.cm-line) | 5.8 MB |
| C. Monaco | 14,592,783 B (98개) | 14,228,401 B / 3,384,074 B | 5개 + 연결 조각 1개 · 9,664,099 B | ts.worker 6,956,764 B | 1.57s / 1.45s | 0.24s / 0.22s (span) | 70.6 MB (메인 23.9 + ts.worker 45.5 + editor.worker 1.2) |
| D. Monaco + Shiki | 15,040,120 B (98개) | 14,675,739 B / 3,477,141 B | 5개 + 연결 조각 1개 · 9,664,099 B | ts.worker 6,956,764 B | 1.46s / 1.72s | 0.26s / 0.24s (span) | 71.3 MB (메인 24.6 + ts.worker 45.5 + editor.worker 1.2) |

- 실제 받은 버전: create-vite 9.4.1 · vite 8.4.4 (빌드 출력) · monaco-editor 0.58.0 · shiki 4.6.1 · @shikijs/monaco 4.6.1 (설치 명령에 버전 고정). CodeMirror 6개는 버전 없이 설치 → 설치 시점 최신 *(판단: npm view 기준 view 6.44.3 · state 6.7.6 · language 6.13.1 · commands 6.11.2 · lang-javascript 6.2.5 · lang-python 6.2.1, package-lock으로 확인 필요)*. svelte · vite-plugin-svelte · typescript는 템플릿이 정한 버전(미확인).
- 측정 방법:
  - 크기: `measure.ps1` (dist 파일 합, JS gzip은 .NET GZipStream Optimal → Vite가 찍는 gzip과 몇 % 다를 수 있음). 빌드 시간은 Vite의 "built in".
  - 첫 표시: Chrome 시크릿 창, DevTools Disable cache, Performance Live metrics의 LCP (0.01초 단위). CPU · 네트워크 제한 없음.
  - JS 힙: Memory 탭 VM instance 합계, 새로고침 → 5초 → Collect garbage 후. 웹뷰(Tauri) 전체 메모리가 아니라 페이지의 JS 힙만이다.
- 판 구성 메모:
  - B: `location.hash === '#py'`로 Python/JS를 고르게 해서 lang-python이 번들에서 빠지지 않게 함.
  - C: 워커는 `monaco-editor/editor/editor.worker?worker`, `monaco-editor/language/typescript/ts.worker?worker` 두 개만 연결.
  - D: `shiki` 기본 묶음 대신 `shiki/core` + JS 정규식 엔진 + `@shikijs/themes/one-dark-pro` + `@shikijs/langs/javascript`만 import. 전부 node_modules에서 묶음, 외부 주소 없음.
- 겪은 것:
  - 겪음: C · D에서 연결 안 한 css · html · json 워커까지 dist에 들어감. `import * as monaco from 'monaco-editor'`(전체 진입점)가 끌고 오는 것으로 보임 *(판단)*. JS만 쓰면 약 2.4MB가 불필요.
  - 겪음: C · D 실행 시 실제로 뜬 워커는 ts.worker · editor.worker 둘뿐. ts.worker 혼자 힙 45.5 MB.
  - 겪음: C · D 빌드에 "chunk가 500 kB보다 크다" 경고 (실패 아님). 메인 JS 4.1~4.6 MB.
  - 겪음: B 첫 빌드 때 App.svelte가 안 바뀌어 A와 같은 결과가 나옴 → 파일 덮어쓴 뒤 재빌드.
  - 겪음: PowerShell 함수 Measure-Dist가 창이 바뀌면 사라짐 → measure.ps1 파일로 바꿔 `-ExecutionPolicy Bypass -File`로 실행 (그 실행에만 적용).
  - 겪음: 힙 숫자는 실시간으로 변함 (A 7.1 MB → GC 후 2.3 MB). GC 후 값으로 통일.
  - Shiki가 C 위에 더한 것: 메인 JS 약 447 kB (gzip 약 93 kB), 워커 변화 없음.
- 못 잰 것 · 이유: 없음. B 힙은 처음 4.0 / 6.1 MB로 GC 시점이 불분명해서 다시 잼 (5.8 MB, LCP 0.07s / 0.06s로 같게 나옴).
- 지운 것 / 남긴 것: 집 PC `D:\_tmp\editor-size` 전체(판 4개 · node_modules 4벌 · measure.ps1) 사용자가 삭제, `Test-Path` False 확인 (2026-12-19 21:15). preview 프로세스는 사용자가 Ctrl+C로 종료. npm 공용 캐시 · `D:\_tmp` 폴더는 그대로. 클라우드 쪽 시험 폴더도 삭제. 남긴 것: 이 RESULT.md와 판별 App.svelte · measure.ps1 사본(Duet 채널 파일).
