<!-- Student Dashboard: Profile + Resume Upload + AI Tag Display -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { getUser, profileApi } from '$lib/api';

  let user = getUser();
  let profile: any = null;
  let loading = true;
  let saving = false;
  let uploading = false;
  let error = '';
  let success = '';

  // Profile form
  let branch = ''; let graduationYear = ''; let cgpa = ''; let phone = '';

  // Resume
  let resumeText = '';
  let fileInput: HTMLInputElement;
  let selectedFile: File | null = null;
  let activeTab: 'paste' | 'upload' = 'paste';

  const confidenceColors: Record<string, string> = {
    High: 'bg-green-100 text-green-700 border-green-300',
    Med:  'bg-yellow-100 text-yellow-700 border-yellow-300',
    Low:  'bg-red-100 text-red-600 border-red-300',
  };

  onMount(async () => {
    if (!user) { goto('/'); return; }
    if (user.role !== 'student') { goto('/officer'); return; }
    await loadProfile();
  });

  async function loadProfile() {
    loading = true;
    try {
      profile = await profileApi.getMe();
      if (profile) {
        branch = profile.branch || '';
        graduationYear = profile.graduationYear?.toString() || '';
        cgpa = profile.cgpa || '';
        phone = profile.phone || '';
        resumeText = profile.resumeText || '';
      }
    } catch { /* no profile yet */ }
    finally { loading = false; }
  }

  async function saveProfile() {
    saving = true; error = ''; success = '';
    try {
      profile = await profileApi.updateMe({ branch, graduationYear: Number(graduationYear), cgpa, phone });
      success = 'Profile saved!';
      setTimeout(() => success = '', 3000);
    } catch (e: any) { error = e.message; }
    finally { saving = false; }
  }

  async function submitResume() {
    uploading = true; error = ''; success = '';
    try {
      const fd = new FormData();
      if (activeTab === 'upload' && selectedFile) {
        fd.append('file', selectedFile);
      } else {
        fd.append('resumeText', resumeText);
      }
      profile = await profileApi.uploadResume(fd);
      success = `✅ Tags extracted! (${profile.tagConfidence} confidence)`;
      setTimeout(() => success = '', 4000);
    } catch (e: any) { error = e.message; }
    finally { uploading = false; }
  }

  function completionColor(pct: number) {
    if (pct >= 80) return 'bg-green-500';
    if (pct >= 50) return 'bg-yellow-400';
    return 'bg-red-400';
  }
</script>

<svelte:head><title>Student Dashboard · Placement Portal</title></svelte:head>

{#if loading}
  <div class="flex items-center justify-center h-64">
    <div class="animate-spin rounded-full h-10 w-10 border-4 border-indigo-500 border-t-transparent"></div>
  </div>
{:else}
<div class="max-w-5xl mx-auto px-4 py-8 space-y-6">

  <!-- Welcome + Completion -->
  <div class="bg-white rounded-2xl shadow-sm border p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
    <div class="flex-1">
      <h1 class="text-xl font-bold text-slate-800">Welcome, {user?.name} 👋</h1>
      <p class="text-slate-500 text-sm mt-0.5">Complete your profile to improve visibility to recruiters.</p>
    </div>
    <div class="text-center min-w-[100px]">
      <div class="text-3xl font-extrabold text-indigo-600">{profile?.completionPct ?? 0}%</div>
      <div class="text-xs text-slate-400 mt-0.5">Profile Complete</div>
      <div class="mt-2 w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div class="{completionColor(profile?.completionPct ?? 0)} h-2 rounded-full transition-all"
          style="width: {profile?.completionPct ?? 0}%"></div>
      </div>
    </div>
  </div>

  <!-- Skill Tags Display -->
  {#if profile?.skillTags?.length}
  <div class="bg-white rounded-2xl shadow-sm border p-6">
    <div class="flex items-center justify-between mb-3">
      <h2 class="font-semibold text-slate-700">🏷️ Extracted Skill Tags</h2>
      <span class="text-xs px-2 py-1 rounded-full border font-medium {confidenceColors[profile.tagConfidence] ?? 'bg-slate-100 text-slate-600'}">
        {profile.tagConfidence} Confidence · {profile.skillTags.length} tags
      </span>
    </div>
    <div class="flex flex-wrap gap-2">
      {#each profile.skillTags as tag}
        <span class="bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm px-3 py-1 rounded-full font-medium">
          {tag}
        </span>
      {/each}
    </div>
    <p class="text-xs text-slate-400 mt-3">
      Source: {profile.tagConfidence === 'High' ? '🤖 LLM (Ollama llama3.2:1b)' : '⚡ Regex fallback'}
    </p>
  </div>
  {/if}

  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Profile Form -->
    <div class="bg-white rounded-2xl shadow-sm border p-6">
      <h2 class="font-semibold text-slate-700 mb-4">📋 Profile Details</h2>
      <form on:submit|preventDefault={saveProfile} class="space-y-3">
        <div>
          <label class="block text-sm font-medium mb-1">Branch / Department</label>
          <input bind:value={branch} placeholder="e.g. Computer Science"
            class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium mb-1">Graduation Year</label>
            <input bind:value={graduationYear} type="number" placeholder="2025"
              class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">CGPA</label>
            <input bind:value={cgpa} placeholder="8.5"
              class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Phone</label>
          <input bind:value={phone} placeholder="9876543210"
            class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
        <button type="submit" disabled={saving}
          class="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>

    <!-- Resume Upload -->
    <div class="bg-white rounded-2xl shadow-sm border p-6">
      <h2 class="font-semibold text-slate-700 mb-4">📄 Resume Upload &amp; AI Tagging</h2>

      <!-- Tabs -->
      <div class="flex rounded-lg border overflow-hidden mb-4 text-sm font-medium">
        <button class="flex-1 py-2 transition {activeTab === 'paste' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}"
          on:click={() => activeTab = 'paste'}>Paste Text</button>
        <button class="flex-1 py-2 transition {activeTab === 'upload' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}"
          on:click={() => activeTab = 'upload'}>Upload File</button>
      </div>

      {#if activeTab === 'paste'}
        <textarea bind:value={resumeText} rows="7"
          placeholder="Paste your resume text here…&#10;&#10;Skills: Python, React, Docker, PostgreSQL, AWS…"
          class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none" />
      {:else}
        <div class="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-indigo-400 transition cursor-pointer"
          on:click={() => fileInput?.click()} on:keypress={() => fileInput?.click()} role="button" tabindex="0">
          {#if selectedFile}
            <p class="text-indigo-600 font-medium text-sm">📎 {selectedFile.name}</p>
            <p class="text-slate-400 text-xs mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
          {:else}
            <p class="text-slate-400 text-sm">Click to select PDF or TXT</p>
            <p class="text-slate-300 text-xs mt-1">Max 5 MB</p>
          {/if}
        </div>
        <input bind:this={fileInput} type="file" accept=".pdf,.txt" class="hidden"
          on:change={(e) => selectedFile = e.currentTarget.files?.[0] ?? null} />
      {/if}

      {#if error}
        <p class="text-red-500 text-sm bg-red-50 rounded p-2 mt-3">{error}</p>
      {/if}
      {#if success}
        <p class="text-green-600 text-sm bg-green-50 rounded p-2 mt-3">{success}</p>
      {/if}

      <button on:click={submitResume} disabled={uploading || (activeTab === 'paste' && !resumeText) || (activeTab === 'upload' && !selectedFile)}
        class="mt-3 w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition disabled:opacity-50">
        {uploading ? '🤖 Analyzing with AI…' : '🚀 Extract Skill Tags'}
      </button>
    </div>
  </div>
</div>
{/if}
