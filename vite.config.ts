import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [svelte()],
  // Rust Compile Error가 화면 지우기로 가려지지 않게
  clearScreen: false,
  server: {
    port: 5173,
    // Tauri는 devUrl port가 고정이라 다른 port 넘어가지 말고 실패시킨다
    strictPort: true,
    // Rust 쪽 파일이 바뀔 때 Vite가 새로 고치지 않게
    watch: { ignored: ['**/src-tauri/**'] },
  },
  // import.meta.env로 꺼낼 수 있는 환경 변수 이름 앞부분
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  build: {
    // Windows WebView2(크로뮴)가 받는 최소 문법 수준
    target: 'chrome105',
    // tauri build --debug일 때는 줄이지 않고 소스맵을 남긴다
    minify: !process.env.TAURI_ENV_DEBUG,
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
  },
})
