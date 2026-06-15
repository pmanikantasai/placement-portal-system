<!-- Officer Dashboard: Candidate Search by Skill Tags -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { getUser, profileApi } from '$lib/api';

  let user = getUser();
  let candidates: any[] = [];
  let filtered: any[] = [];
  let loading = true;
  let searchInput = '';
  let activeTags: string[] = [];
  let tagInput = '';

  const confidenceBadge: Record<string, string> = {
    High: 'bg-green-100 text-green-700',
    Med:  'bg-yellow-100 text-yellow-700',
    Low:  'bg-red-100 text-red-600',
  };

  onMount(async () => {
    if (!user) { goto('/'); return; }
    if (user.role !== 'officer') { goto('/student'); return; }
    loading = true;
    try {
      candidates = await profileApi.getCandidates();
      filtered = candidates;
    } catch (e) { console.error(e); }
    finally { loading = false; }
  });

  function addTag() {
    const t = tagInput.trim().toLowerCase();
    if (t && !activeTags.includes(t)) activeTags = [...activeTags, t];
    tagInput = '';
    applyFilters();
  }

  function removeTag(tag: string) {
    activeTags = activeTags.filter(t => t !== tag);
    applyFilters();
  }

  function applyFilters() {
    const nameQuery = searchInput.trim().toLowerCase();
    filtered = candidates.filter(c => {
      const nameMatch = !nameQuery || c.user?.name?.toLowerCase().includes(nameQuery);
      const tagMatch  = activeTags.length === 0 || activeTags.some(at =>
        c.skillTags?.some((st: string) => st.toLowerCase() === at)
      );
      return nameMatch && tagMatch;
    });
  }

  $: { searchInput; applyFilters(); }

  function completionBar(pct: number) {
    if (pct >= 80) return 'bg-green-400';
    if (pct >= 50) return 'bg-yellow-400';
    return 'bg-red-400';
  }
</script>

<svelte:head><title>Officer Dashboard · Placement Portal</title></svelte:head>

<div class="max-w-7xl mx-auto px-4 py-8 space-y-6">
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h1 class="text-xl font-bold text-slate-800">🛡️ Officer Dashboard</h1>
      <p class="text-slate-500 text-sm">Search &amp; filter {candidates.length} candidates by skill tags</p>
    </div>
    <div class="text-sm bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-medium">
      Showing {filtered.length} of {candidates.length}
    </div>
  </div>

  <!-- Filters -->
  <div class="bg-white rounded-2xl shadow-sm border p-5 space-y-4">
    <div class="flex flex-col sm:flex-row gap-3">
      <!-- Name search -->
      <input bind:value={searchInput} placeholder="🔍 Search by candidate name…"
        class="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />

      <!-- Tag input -->
      <div class="flex gap-2">
        <input bind:value={tagInput} placeholder="Add skill tag…"
          class="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-40"
          on:keydown={(e) => e.key === 'Enter' && addTag()} />
        <button on:click={addTag}
          class="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition">
          + Add
        </button>
      </div>
    </div>

    <!-- Active tag pills -->
    {#if activeTags.length > 0}
    <div class="flex flex-wrap gap-2 items-center">
      <span class="text-xs text-slate-500 font-medium">Filtering by:</span>
      {#each activeTags as tag}
        <button on:click={() => removeTag(tag)}
          class="bg-indigo-600 text-white text-xs px-3 py-1 rounded-full flex items-center gap-1.5 hover:bg-indigo-700 transition">
          {tag} <span class="font-bold">×</span>
        </button>
      {/each}
      <button on:click={() => { activeTags = []; applyFilters(); }}
        class="text-xs text-red-500 hover:underline">Clear all</button>
    </div>
    {/if}
  </div>

  <!-- Candidate Table -->
  {#if loading}
    <div class="flex justify-center py-16">
      <div class="animate-spin h-10 w-10 rounded-full border-4 border-indigo-500 border-t-transparent"></div>
    </div>
  {:else if filtered.length === 0}
    <div class="text-center text-slate-400 py-16 bg-white rounded-2xl border">
      <div class="text-4xl mb-2">🔎</div>
      <p class="font-medium">No candidates match your filters</p>
    </div>
  {:else}
    <div class="bg-white rounded-2xl shadow-sm border overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 border-b text-slate-500 uppercase text-xs tracking-wide">
            <tr>
              <th class="px-4 py-3 text-left">Candidate</th>
              <th class="px-4 py-3 text-left">Branch</th>
              <th class="px-4 py-3 text-left">CGPA</th>
              <th class="px-4 py-3 text-left">Grad. Year</th>
              <th class="px-4 py-3 text-left">Completion</th>
              <th class="px-4 py-3 text-left">Confidence</th>
              <th class="px-4 py-3 text-left">Skill Tags</th>
            </tr>
          </thead>
          <tbody>
            {#each filtered as c, i}
              <tr class="border-b last:border-0 hover:bg-slate-50 transition {i % 2 === 0 ? '' : 'bg-slate-50/50'}">
                <td class="px-4 py-3">
                  <div class="font-semibold text-slate-800">{c.user?.name ?? '—'}</div>
                  <div class="text-slate-400 text-xs">{c.user?.email ?? ''}</div>
                </td>
                <td class="px-4 py-3 text-slate-600">{c.branch ?? '—'}</td>
                <td class="px-4 py-3 text-slate-600">{c.cgpa ?? '—'}</td>
                <td class="px-4 py-3 text-slate-600">{c.graduationYear ?? '—'}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div class="{completionBar(c.completionPct)} h-1.5 rounded-full" style="width:{c.completionPct}%"></div>
                    </div>
                    <span class="text-xs text-slate-500">{c.completionPct}%</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  {#if c.tagConfidence}
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium {confidenceBadge[c.tagConfidence] ?? 'bg-slate-100 text-slate-500'}">
                      {c.tagConfidence}
                    </span>
                  {:else}—{/if}
                </td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1 max-w-xs">
                    {#each (c.skillTags ?? []).slice(0, 6) as tag}
                      <span class="bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded-full border border-indigo-100">
                        {tag}
                      </span>
                    {/each}
                    {#if (c.skillTags?.length ?? 0) > 6}
                      <span class="text-slate-400 text-xs">+{c.skillTags.length - 6}</span>
                    {/if}
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  {/if}
</div>
