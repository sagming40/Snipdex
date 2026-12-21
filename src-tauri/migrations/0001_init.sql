CREATE TABLE categories (
  id         TEXT PRIMARY KEY NOT NULL,
  -- NOCASE: 'SQL'과 'sql'을 같은 이름으로 본다 (영문만)
  name       TEXT NOT NULL COLLATE NOCASE UNIQUE,
  creature   TEXT NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE snippets (
  -- AUTOINCREMENT: 지운 번호를 다시 쓰지 않는다
  no          INTEGER PRIMARY KEY AUTOINCREMENT,
  id          TEXT NOT NULL UNIQUE,
  category_id TEXT NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  title       TEXT NOT NULL,
  language    TEXT NOT NULL,
  code        TEXT NOT NULL,
  -- 빈 문자열 = 정체 불명
  description TEXT NOT NULL DEFAULT '',
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
) STRICT;

CREATE INDEX idx_snippets_category ON snippets (category_id);
CREATE INDEX idx_snippets_updated ON snippets (updated_at DESC);
