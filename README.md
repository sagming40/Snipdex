# Snipdex

나만의 코드 도감. 처음 본 함수 · 코드를 저장하고, 직접 찾아본 설명을 옆에 적어 두고, 필요할 때 꺼내 보는 데스크톱 앱이다.

- 설명은 앱이 만들어 주지 않는다. 검색하든 생성형 AI에 묻든, 내가 찾아서 적는다. 적는 것이 공부다.
- PC(Windows)에 설치해서 혼자 쓴다. 서버 · 계정 · 동기화는 없다.

## 상태

**설계 중이다.** 아직 실행할 수 있는 코드가 없다. 진행 상황은 [개발 계획](docs/PLAN.md)에 있다.

## 스택

| 칸 | 선택 |
|---|---|
| 껍데기 | Tauri 2 |
| 화면 | Svelte 5 + TypeScript + Vite |
| 뒤쪽 · DB | Rust + sqlx + SQLite |
| 코드 입력 · 보기 | CodeMirror 6 · Shiki |

왜 이렇게 골랐는지는 [결정 기록](docs/decisions/README.md)에 있다.

## 실행

M1(뼈대)에서 채운다.

## 문서

| 문서 | 내용 |
|---|---|
| [개발 계획](docs/PLAN.md) | 무엇을 어디까지 만드는지, 단계와 완료 기준, 진행 상황 |
| [개발 일지](docs/DEVLOG.md) | 만들면서 겪은 일 · 막힌 일 · 배운 것 |
| [결정 기록](docs/decisions/README.md) | 왜 이 스택 · 이 방식으로 정했는지 |
| [코드 편집기 실측](docs/research/editor-size/README.md) | 편집기 후보별 앱 크기 · 메모리를 잰 결과 |
