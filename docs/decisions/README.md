# decisions — 결정 기록

> "왜 이렇게 정했나"를 남긴다. 결정 하나 = 파일 하나.
> 진행 상황은 [PLAN.md](../PLAN.md), 결정의 근거가 된 실측은 [research/](../research/editor-size/README.md).

- 파일 이름: `NNNN-영문-slug.md` (4자리 번호, 순서대로)
- 형식: 상태 · 날짜 / 맥락 / 결정 / 검토한 대안 / 감수할 것
- 지난 결정은 고치지 않는다. 뒤집으면 새 파일을 만들고 옛 파일 상태만 `대체됨 → NNNN`으로 바꾼다.

| 번호 | 결정 | 상태 |
|---|---|---|
| [0001](0001-rebuild-from-csharp-repo.md) | 옛 C# 스니펫 저장소를 이어 가지 않고 Snipdex로 새로 짓는다 | 채택 |
| [0002](0002-stack-tauri-svelte-sqlx.md) | 스택은 Tauri 2 + Svelte 5 + Rust · sqlx · SQLite | 채택 |
| [0003](0003-code-editor-codemirror-shiki.md) | 코드 입력은 CodeMirror 6, 보기 색칠은 Shiki | 채택 |
| [0004](0004-design-direction-field-guide.md) | 화면 방향은 탐험 도감(시안 B) | 채택 |
| [0005](0005-single-snippet-table.md) | 설명은 스니펫과 같은 테이블에 두고, 채집 순번은 자동 증가 기본 키로 한다 | 채택 |
