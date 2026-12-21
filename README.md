# Snipdex

나만의 코드 도감. 처음 본 함수 · 코드를 저장하고, 직접 찾아본 설명을 옆에 적어 두고, 필요할 때 꺼내 보는 데스크톱 앱이다.

- 검색하든 생성형 AI에 묻든, 설명은 내가 찾아서 적는다. 적는 것이 공부다.
- 지금은 PC(Windows)에 설치해서 혼자 쓴다.
- 크게 보면, 개발자들이 코드를 공유하고 시니어가 비어 있는 설명을 쉬운 말로 달아 주는 곳을 그린다. 막힐 때 물어볼 어시스턴트도 그 방향에 있다.

## 상태

**뼈대까지 됐다.** 창이 뜨고, 화면에서 Rust 명령을 부르고, 설치 파일이 나온다. 스니펫 저장은 다음 단계다. 진행 상황은 [개발 계획](docs/PLAN.md)에 있다.

## 스택

| 칸 | 선택 |
|---|---|
| 껍데기 | Tauri 2 |
| 화면 | Svelte 5 + TypeScript + Vite |
| 뒤쪽 · DB | Rust + sqlx + SQLite |
| 코드 입력 · 보기 | CodeMirror 6 · Shiki |

왜 이렇게 골랐는지는 [결정 기록](docs/decisions/README.md)에 있다.

## 실행

준비물: Windows, Node 24, Rust(MSVC) + Visual Studio C++ 빌드 도구.

```powershell
npm ci
npx tauri dev
```

설치 파일은 `npx tauri build`로 만든다. `src-tauri/target/release/bundle/nsis/`에 `setup.exe`가 나온다.

## 문서

| 문서 | 내용 |
|---|---|
| [개발 계획](docs/PLAN.md) | 무엇을 어디까지 만드는지, 단계와 완료 기준, 진행 상황 |
| [요구사항](docs/REQUIREMENTS.md) | 만들 기능과 만들지 않을 것 |
| [화면 디자인](docs/DESIGN.md) | 탐험 도감 방향 · 색 · 글꼴 · 움직임 |
| [개발 일지](docs/DEVLOG.md) | 만들면서 겪은 일 · 막힌 일 · 배운 것 |
| [결정 기록](docs/decisions/README.md) | 왜 이 스택 · 이 방식으로 정했는지 |
| [코드 편집기 실측](docs/research/editor-size/README.md) | 편집기 후보별 앱 크기 · 메모리를 잰 결과 |
