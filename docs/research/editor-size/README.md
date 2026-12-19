# 코드 편집기 실측 총정리 (2026-12-19, 집 PC)

> **Snipdex 코드 입력칸 후보를 실측한 두 차례 결과를 한 장에 모은 문서다.** 1차는 Duet이 [handoff.md](handoff.md)대로 돌린 [result-1.md](result-1.md), 2차는 Claude가 돌린 [result-2.md](result-2.md)다. 측정 방법 · 겪은 것은 두 파일에 있다.
> 이 결과로 고른 것은 decisions/에 남긴다.
> 공통: Svelte 5 + TS + Vite 8.4.4 빈 앱 위에 편집기만 바꿈. 예시 코드는 JS 5줄. Node 24.15.0 · npm 11.12.1.

## 판

| 판 | 구성 |
|---|---|
| A | 빈 판(템플릿) |
| B | CodeMirror 6 (view · state · language · commands + lang-javascript · lang-python) |
| C | Monaco 0.58.0 전체 진입점 + editor · ts 워커 |
| D | C + Shiki 4.6.1(`@shikijs/monaco`, one-dark-pro) |
| E | Monaco 슬림: 언어 서비스 · JS 밖 언어 정의 제외, editor 워커 하나 |
| F | B + Shiki 보기 화면(`shiki/core` + JS 정규식 엔진 + one-dark-pro + javascript) |

## 한 표

| 판 | dist 전체 | JS gzip | 워커 | Tauri setup.exe | JS 힙 | LCP |
|---|---|---|---|---|---|---|
| A | 77.9 KB | 14.6 KB | 0 | 1.93 MB | 2.3 MB | 0.04s |
| B | 495.9 KB | 164 KB | 0 | — | 5.8 MB | 0.06 ~ 0.07s |
| C | 14.59 MB | 3.37 ~ 3.38 MB | 6 · 9.66 MB | 4.82 MB | 70.6 MB (ts.worker 45.5) | 0.22 ~ 0.24s |
| D | 15.04 MB | 3.46 ~ 3.48 MB | 6 · 9.66 MB | — | 71.3 MB | 0.24 ~ 0.26s |
| E | 4.77 MB | 1.13 MB | 1 · 0.34 MB | 2.98 MB | 26.7 MB * | 0.20 ~ 0.25s |
| F | 891.8 KB | 246 KB | 0 | 2.13 MB | 6.8 MB | 0.12 ~ 0.13s |

- 출처: A · B · C · D의 dist는 두 차례 값이 수백 B 안으로 같았다. 힙 · LCP는 A · B · C · D가 1차, E · F가 2차. Tauri setup.exe는 2차(tauri 2.13.1, `tauri init` 기본 + `tauri-plugin-log`).
- \* E 힙은 측정 화면에 증가 중(↑245 kB/s) 표시가 있어 GC 직후 값인지 확실하지 않다. 나머지 힙은 GC 뒤 값이다.
- gzip: 1차 .NET GZipStream Optimal, 2차 Python gzip 레벨 9.

## 읽은 것

- **Tauri 설치 파일에서 편집기 몫**: C 60% · E 35% · F 9%. dist 증가가 설치 파일에 그대로 붙지 않는다(C: dist +14.5 MB → setup +2.9 MB).
- **Monaco 크기 · 힙의 대부분은 TS 언어 서비스다**: 빼면 dist 33%, 힙 38%로 준다(C → E). 그래도 CodeMirror(B)의 dist 약 10배, 힙 약 4배다.
- **Shiki 보기 화면 비용**: CodeMirror에 붙이면 +396 KB(gzip +82 KB), Monaco에 붙이면 +447 KB(gzip +93 KB).
- **첫 표시**: 전부 0.3초 안이다.
- **보안 경고**: `monaco-editor` 0.58.0 → `dompurify`에 npm audit high 1 · moderate 1(2차에서 겪음).

## 못 잰 것

- 설치 뒤 디스크 사용량, Tauri 앱 실행 시 WebView2 전체 메모리.
- Tauri가 화면 파일을 넣을 때의 압축 방식.
- B · C의 Tauri 설치 파일(D는 C와 거의 같을 것, B는 F보다 작을 것 *(판단)*).

## 흔적 정리

- `D:\_tmp\editor-size`(1차) · `D:\_tmp\editor-size2`(2차): 사용자가 지움, `Test-Path` False 확인.
- 남김: `%LOCALAPPDATA%\tauri`(WiX 3.14 · NSIS 3.13, 125 MB — 실제 앱 빌드에 다시 씀), npm · cargo 공용 캐시.
