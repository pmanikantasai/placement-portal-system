<script lang="ts">
  import '../app.css';
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { getUser, clearSession } from '$lib/api';

  $: user = browser ? getUser() : null;
  $: isAuthPage = $page.url.pathname === '/' || $page.url.pathname === '/register';

  function logout() {
    clearSession();
    goto('/');
  }
</script>

<div class="min-h-screen flex flex-col">
  {#if !isAuthPage && user}
    <nav class="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <span class="font-bold text-lg tracking-wide">🎓 Placement Portal</span>
      <div class="flex items-center gap-4 text-sm">
        <span class="opacity-80">{user.name} · <span class="capitalize">{user.role}</span></span>
        <button on:click={logout}
          class="bg-white text-indigo-700 px-3 py-1 rounded font-medium hover:bg-indigo-50 transition">
          Logout
        </button>
      </div>
    </nav>
  {/if}
  <main class="flex-1">
    <slot />
  </main>
</div>
