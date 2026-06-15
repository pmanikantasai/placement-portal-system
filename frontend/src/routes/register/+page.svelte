<script lang="ts">
  import { goto } from '$app/navigation';
  import { authApi, saveSession } from '$lib/api';

  let name = ''; let email = ''; let password = ''; let role = 'student';
  let loading = false; let error = '';

  async function handleRegister() {
    loading = true; error = '';
    try {
      const res = await authApi.register(name, email, password, role);
      saveSession(res.access_token, res.user);
      goto(res.user.role === 'officer' ? '/officer' : '/student');
    } catch (e: any) { error = e.message; }
    finally { loading = false; }
  }
</script>

<svelte:head><title>Register · Placement Portal</title></svelte:head>

<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100">
  <div class="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md">
    <h1 class="text-2xl font-bold text-indigo-700 mb-6 text-center">Create Account</h1>

    <form on:submit|preventDefault={handleRegister} class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Full Name</label>
        <input bind:value={name} required placeholder="Your name"
          class="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Email</label>
        <input bind:value={email} type="email" required
          class="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Password</label>
        <input bind:value={password} type="password" required minlength="6"
          class="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>
      <div>
        <label class="block text-sm font-medium mb-1">Role</label>
        <select bind:value={role}
          class="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400">
          <option value="student">Student</option>
          <option value="officer">Placement Officer</option>
        </select>
      </div>

      {#if error}
        <p class="text-red-500 text-sm bg-red-50 rounded-lg p-2">{error}</p>
      {/if}

      <button type="submit" disabled={loading}
        class="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
        {loading ? 'Creating account…' : 'Register'}
      </button>
    </form>

    <p class="text-center text-sm text-slate-500 mt-4">
      Already have an account? <a href="/" class="text-indigo-600 font-medium hover:underline">Sign in</a>
    </p>
  </div>
</div>
