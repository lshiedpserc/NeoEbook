<script lang="ts">
  import TopAppBar from '$lib/components/TopAppBar.svelte';
  import BottomNavBar from '$lib/components/BottomNavBar.svelte';

  let { data } = $props();

  function copyToClipboard(book: any, highlights: any[]) {
      let md = `# ${book.title}\n`;
      if(book.author) md += `By ${book.author}\n\n`;

      for(const h of highlights) {
          md += `> ${h.text}\n\n`;
          if(h.note) md += `**Note**: ${h.note}\n\n`;
      }

      navigator.clipboard.writeText(md).then(() => {
          alert('Copied to clipboard as Markdown!');
      });
  }

  function downloadMd(book: any, highlights: any[]) {
      let md = `# ${book.title}\n`;
      if(book.author) md += `By ${book.author}\n\n`;

      for(const h of highlights) {
          md += `> ${h.text}\n\n`;
          if(h.note) md += `**Note**: ${h.note}\n\n`;
      }

      const blob = new Blob([md], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${book.title.replace(/\s+/g, '_')}_Knowledge.md`;
      a.click();
      URL.revokeObjectURL(url);
  }
</script>

<TopAppBar user={data.user} />

<main class="flex-grow w-full max-w-[720px] mx-auto px-margin-mobile md:px-0 pt-16 md:pt-24 pb-24 md:pb-0">
  <div class="mb-8 pt-4">
    <h1 class="font-display-lg text-white mb-2 font-bold">Knowledge Base</h1>
    <p class="font-body-lg text-gray-300 mb-6">Your aggregated highlights and annotations, ready for export.</p>

    <div class="relative w-full">
      <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">search</span>
      <input
        type="text"
        placeholder="Search insights across all books..."
        class="w-full pl-12 pr-4 py-3 font-body-lg text-white placeholder:text-gray-400 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl focus:outline-none focus:border-primary focus:bg-white/10 transition-all shadow-inner"
      />
    </div>
  </div>

  <div class="pb-12 space-y-12">
      {#if data.knowledgeGroups.length === 0}
        <div class="text-on-surface-variant italic opacity-70">No highlights found. Start reading and highlighting!</div>
      {/if}

      {#each data.knowledgeGroups as group}
        <section class="glass-panel rounded-3xl p-6">
          <div class="flex items-start justify-between mb-6 border-b border-white/10 pb-4">
            <div>
              <h2 class="font-headline-lg-mobile text-white font-bold">{group.book.title}</h2>
            </div>
            <div class="flex gap-2">
              <button onclick={() => copyToClipboard(group.book, group.highlights)} class="p-2 rounded-full bg-white/5 border border-white/10 text-secondary hover:bg-secondary/20 transition-all flex items-center justify-center group" title="Copy as Markdown">
                <span class="material-symbols-outlined text-sm">content_copy</span>
              </button>
              <button onclick={() => downloadMd(group.book, group.highlights)} class="p-2 rounded-full bg-white/5 border border-white/10 text-primary hover:bg-primary/20 transition-all flex items-center justify-center group" title="Download .md">
                <span class="material-symbols-outlined text-sm">download</span>
              </button>
            </div>
          </div>

          <div class="space-y-4">
            {#each group.highlights as hl, i}
                <div class="pl-4 border-l-2 relative mt-6 border-l-4 bg-white/5 py-3 rounded-r-lg {i % 2 === 0 ? 'border-secondary/50' : 'border-primary/50'}">
                    <div class="absolute -left-[5px] top-3 w-2 h-2 rounded-full shadow-[0_0_12px_rgba(78,222,163,0.8)] {i % 2 === 0 ? 'bg-secondary' : 'bg-primary'}"></div>
                    <p class="font-body-lg text-gray-200 italic mb-2">"{hl.text}"</p>

                    {#if hl.note}
                        <div class="mt-2 bg-black/40 p-4 rounded-2xl border border-white/10 mt-4">
                            <p class="font-body-sm text-gray-300"><strong class="text-white">Note:</strong> {hl.note}</p>
                        </div>
                    {/if}

                    <div class="flex items-center gap-2 mt-3">
                        <span class="font-body-sm text-gray-400">{new Date(hl.createdAt).toLocaleDateString()}</span>
                        <span class="text-gray-500 text-xs">•</span>
                        <span class="font-body-sm font-medium {i % 2 === 0 ? 'text-secondary' : 'text-primary'}">{hl.note ? 'Note' : 'Highlight'}</span>
                    </div>
                </div>
            {/each}
          </div>
        </section>
      {/each}
  </div>
</main>

<BottomNavBar />
