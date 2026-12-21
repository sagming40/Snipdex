fn main() {
    // migrations 폴더가 바뀌면 다시 빌드한다
    println!("cargo:rerun-if-changed=migrations");
    tauri_build::build()
}
