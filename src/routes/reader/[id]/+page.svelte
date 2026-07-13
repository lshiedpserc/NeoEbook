<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import ePub from 'epubjs';

  let { data } = $props();
  let viewerElement: HTMLElement;
  let book: any;
  let rendition: any;
  let isLoading = $state(true);

  // Selection state
  let showPopup = $state(false);
  let popupStyle = $state("");
  let selectedCfi = $state("");
  let selectedText = $state("");

  // Stats
  let currentPercentage = $state(0);

  onMount(() => {
    book = ePub(`/api/epub/${data.book.id}`);

    rendition = book.renderTo(viewerElement, {
      width: "100%",
      height: "100%",
      spread: "none",
      manager: "continuous",
      flow: "paginated"
    });

    rendition.themes.default({
        body: { background: "#0a0a0a !important", color: "#e5e2e1 !important" },
        p: { "font-family": "Inter, sans-serif !important", "font-size": "17px !important", "line-height": "1.5 !important" },
        h1: { color: "#e5e2e1 !important" },
        h2: { color: "#e5e2e1 !important" },
        h3: { color: "#e5e2e1 !important" },
        a: { color: "#38bdf8 !important" }
    });

    rendition.display().then(() => {
        return book.ready;
    }).then(() => {
        return book.locations.generate(1600);
    }).then((locations: any) => {
        isLoading = false;
    });

    rendition.on('relocated', (location: any) => {
        if(book.locations.length > 0) {
            currentPercentage = Math.round(book.locations.percentageFromCfi(location.start.cfi) * 100);
        }
    });

    // Handle text selection
    rendition.on('selected', (cfiRange: string, contents: any) => {
        book.getRange(cfiRange).then((range: Range) => {
            selectedText = range.toString();
            selectedCfi = cfiRange;

            const rect = range.getBoundingClientRect();
            popupStyle = `top: 20%; left: 50%; transform: translateX(-50%);`;
            showPopup = true;
        });
    });

    // Close popup on click anywhere else
    rendition.on('click', () => {
        if(showPopup) {
            showPopup = false;
        }
    });
  });

  onDestroy(() => {
    if(book) {
        book.destroy();
    }
  });

  async function saveHighlight() {
      if(!selectedCfi || !selectedText) return;

      const res = await fetch('/api/highlights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
              bookId: data.book.id,
              cfiRange: selectedCfi,
              text: selectedText,
              note: ''
          })
      });

      if(res.ok) {
          rendition.annotations.highlight(selectedCfi, {}, (e: any) => {
              console.log("highlight clicked", e);
          });
      }
      showPopup = false;
  }

  async function togglePublic() {
      const res = await fetch(`/api/books/${data.book.id}/toggle-public`, {
          method: 'POST'
      });
      if(res.ok) {
          location.reload();
      }
  }
</script>

<!-- Top Navigation -->
<header class="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-gutter py-unit h-16 bg-surface/60 backdrop-blur-xl border-b border-white/5 opacity-20 hover:opacity-100 transition-opacity duration-300">
  <div class="flex items-center gap-4">
    <a href="/" class="p-2 text-on-surface-variant hover:text-secondary transition-colors duration-300">
      <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">arrow_back</span>
    </a>
    <div class="font-title-md text-primary tracking-tight">
        {data.book.title}
    </div>
  </div>
  <div class="flex items-center gap-4">
    {#if data.isOwner}
      <button onclick={togglePublic} class="text-sm font-label-caps border px-3 py-1 rounded-full {data.book.isPublic ? 'border-secondary text-secondary bg-secondary/10' : 'border-outline text-outline-variant'}">
          {data.book.isPublic ? 'Public' : 'Private'}
      </button>
    {/if}
    <button class="p-2 text-on-surface-variant hover:text-secondary transition-colors duration-300" onclick={() => rendition?.next()}>
      <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 0;">arrow_forward_ios</span>
    </button>
  </div>
</header>

<main class="w-full h-screen bg-background relative pt-16 pb-12">
    {#if isLoading}
        <div class="absolute inset-0 flex items-center justify-center text-primary">
            <span class="material-symbols-outlined animate-spin text-4xl">autorenew</span>
        </div>
    {/if}

    <div class="w-full h-full max-w-[720px] mx-auto px-4" bind:this={viewerElement}></div>

    <!-- Selection Popup -->
    {#if showPopup}
        <div class="glass-panel absolute z-[100] flex items-center rounded-xl overflow-hidden" style={popupStyle}>
            <button onclick={saveHighlight} class="px-4 py-3 hover:bg-white/10 transition-colors flex items-center gap-2 text-primary text-sm">
                <span class="material-symbols-outlined text-[18px]">format_ink_highlighter</span>
                Highlight
            </button>
            <div class="w-px h-6 bg-white/10"></div>
            <button class="px-4 py-3 hover:bg-white/10 transition-colors flex items-center gap-2 text-on-surface text-sm">
                <span class="material-symbols-outlined text-[18px]">edit_note</span>
                Note
            </button>
        </div>
    {/if}
</main>

<!-- Bottom Progress Bar -->
<div class="fixed bottom-0 left-0 w-full z-50">
  <div class="h-1 w-full bg-surface-variant/50 backdrop-blur-md">
    <div class="h-full bg-primary-container rounded-r-full shadow-[0_0_8px_rgba(56,189,248,0.6)]" style="width: {currentPercentage}%;"></div>
  </div>
</div>

<style>
    :global(.epub-container) {
        height: 100% !important;
        width: 100% !important;
    }
</style>
