<!-- Login Page -->
<script lang="ts">
  import { goto } from '$app/navigation';
  import { authApi, saveSession } from '$lib/api';

  let email = '';
  let password = '';
  let loading = false;
  let error = '';

  async function handleLogin() {
    loading = true; error = '';
    try {
      const res = await authApi.login(email, password);
      saveSession(res.access_token, res.user);
      goto(res.user.role === 'officer' ? '/officer' : '/student');
    } catch (e: any) {
      error = e.message;
    } finally { loading = false; }
  }
</script>

<svelte:head><title>Login · Placement Portal</title></svelte:head>

<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100">
  <div class="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
    <div class="text-center mb-8">
      <div class="text-4xl mb-2">🎓</div>
      <h1 class="text-2xl font-bold text-indigo-700">Placement Portal</h1>
      <p class="text-slate-500 text-sm mt-1">AI-Powered Resume Tagger</p>
    </div>

    <form on:submit|preventDefault={handleLogin} class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input bind:value={email} type="email" required placeholder="you@example.com"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Password</label>
        <input bind:value={password} type="password" required placeholder="••••••••"
          class="w-full border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      {#if error}
        <p class="text-red-500 text-sm bg-red-50 rounded-lg p-2">{error}</p>
      {/if}

      <button type="submit" disabled={loading}
        class="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>

    <p class="text-center text-sm text-slate-500 mt-6">
      No account?
      <a href="/register" class="text-indigo-600 font-medium hover:underline">Register</a>
    </p>

    <!-- Demo credentials -->
    <div class="mt-6 bg-slate-50 rounded-lg p-3 text-xs text-slate-500 space-y-1">
      <p class="font-semibold text-slate-600 mb-1">Demo credentials (seeded):</p>
      <p>🎓 Student: <code>aisha@student.com</code> / <code>password123</code></p>
      <p>🛡️ Officer: <code>officer@portal.com</code> / <code>password123</code></p>
    </div>
  </div>
</div>
