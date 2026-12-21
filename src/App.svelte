<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";

  // $state: 값을 바꾸면 화면이 다시 그려진다 (useState, setter 없이 대입)
  let name = $state("");
  let reply = $state("");
  let error = $state("");

  async function ask() {
    reply = "";
    error = "";
    try {
      // 제네릭으로 Rust 쪽 Ok 타입을 알려 준다
      reply = await invoke<string>("greet", { name });
    } catch (e) {
      // Rust Err(String)가 그대로 여기로 온다
      error = String(e);
    }
  }
</script>

<main>
  <h1>Snipdex</h1>

  <!-- bind:value = 입력칸과 변수를 양방향으로 묶는다 -->
  <input bind:value={name} placeholder="이름" />
  <button onclick={ask}>Rust 부르기</button>

  {#if reply}<p>{reply}</p>{/if}
  {#if error}<p class="error">{error}</p>{/if}
</main>

<style>
  main {
    padding: 2rem;
  }
  .error {
    color: #ff8a8a;
  }
</style>
