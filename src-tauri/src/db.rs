use std::path::Path;

use sqlx::SqlitePool;
use sqlx::sqlite::SqliteConnectOptions;

// 개발 빌드가 설치본의 도감을 건드리지 않게 나눈다
const DB_FILE: &str = if cfg!(debug_assertions) {
    "snipdex-dev.db"
} else {
    "snipdex.db"
};

pub async fn open(dir: &Path) -> Result<SqlitePool, sqlx::Error> {
    std::fs::create_dir_all(dir)?;

    // 기본값은 파일이 없으면 오류다
    let options = SqliteConnectOptions::new()
        .filename(dir.join(DB_FILE))
        .create_if_missing(true);

    let pool = SqlitePool::connect_with(options).await?;
    sqlx::migrate!().run(&pool).await?;
    Ok(pool)
}

#[cfg(test)]
mod tests {
    use super::*;

    async fn add_category(pool: &SqlitePool) {
        sqlx::query("INSERT INTO categories VALUES ('c1', 'SQL', 'shell', 0)")
            .execute(pool)
            .await
            .unwrap();
    }

    async fn add_snippet(pool: &SqlitePool, id: &str) -> i64 {
        sqlx::query(
            "INSERT INTO snippets (id, category_id, title, language, code, created_at, updated_at)
             VALUES (?, 'c1', 'title', 'text', 'code', 0, 0)",
        )
        .bind(id)
        .execute(pool)
        .await
        .unwrap()
        .last_insert_rowid()
    }

    // 테스트마다 새 DB를 만들고 migrations를 돌려 준다
    #[sqlx::test]
    async fn deleted_number_is_not_reused(pool: SqlitePool) {
        add_category(&pool).await;
        assert_eq!(add_snippet(&pool, "s1").await, 1);
        assert_eq!(add_snippet(&pool, "s2").await, 2);

        sqlx::query("DELETE FROM snippets WHERE id = 's2'")
            .execute(&pool)
            .await
            .unwrap();

        assert_eq!(add_snippet(&pool, "s3").await, 3);
    }

    #[test]
    fn data_survives_reopen() {
        let dir = std::env::temp_dir().join(format!("snipdex-{}", uuid::Uuid::new_v4()));

        tauri::async_runtime::block_on(async {
            let pool = open(&dir).await.unwrap();
            add_category(&pool).await;
            pool.close().await;

            let pool = open(&dir).await.unwrap();
            let count: i64 = sqlx::query_scalar("SELECT count(*) FROM categories")
                .fetch_one(&pool)
                .await
                .unwrap();
            assert_eq!(count, 1);
            pool.close().await;
        });

        std::fs::remove_dir_all(&dir).unwrap();
    }
}
