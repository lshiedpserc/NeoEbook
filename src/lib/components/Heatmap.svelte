<script lang="ts">
  import { onMount } from 'svelte';

  let { sessions = [] }: { sessions: any[] } = $props();

  let heatmapData: { level: number, pages: number }[][] = $state([]);
  const cols = 45; // ~1.5 months
  const rows = 7;

  onMount(() => {
    // Basic mock implementation for visuals.
    // In a real scenario, map `sessions` dates to grid.
    let data = [];
    for (let c = 0; c < cols; c++) {
      let col = [];
      for (let r = 0; r < rows; r++) {
        const rand = Math.random();
        let level = 0;
        if (rand > 0.9) level = 4;
        else if (rand > 0.8) level = 3;
        else if (rand > 0.65) level = 2;
        else if (rand > 0.5) level = 1;
        col.push({ level, pages: level > 0 ? Math.floor(Math.random() * 50) + 1 : 0 });
      }
      data.push(col);
    }
    heatmapData = data;
  });
</script>

<section class="glass-card rounded-2xl p-6 md:p-8 flex flex-col gap-4">
  <div class="flex justify-between items-center">
    <h2 class="font-code-md text-on-surface uppercase tracking-widest">Reading Activity</h2>
    <span class="font-label-caps text-secondary border border-secondary/50 rounded-full px-3 py-1 bg-secondary/10">342 Pages / 30 Days</span>
  </div>
  <div class="overflow-x-auto no-scrollbar py-2">
    <div class="flex gap-1" style="min-width: max-content;">
      {#each heatmapData as col}
        <div class="flex flex-col gap-1">
          {#each col as cell}
            <div
              class="heatmap-cell"
              data-level={cell.level > 0 ? cell.level : null}
              title={cell.pages > 0 ? `${cell.pages} pages read` : 'No reading activity'}
            ></div>
          {/each}
        </div>
      {/each}
    </div>
  </div>
  <div class="flex justify-end items-center gap-2 mt-2">
    <span class="font-label-caps text-[10px] text-outline-variant">Less</span>
    <div class="heatmap-cell"></div>
    <div class="heatmap-cell" data-level="1"></div>
    <div class="heatmap-cell" data-level="2"></div>
    <div class="heatmap-cell" data-level="3"></div>
    <div class="heatmap-cell" data-level="4"></div>
    <span class="font-label-caps text-[10px] text-outline-variant">More</span>
  </div>
</section>
