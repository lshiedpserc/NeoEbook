<script lang="ts">
  import TopAppBar from '$lib/components/TopAppBar.svelte';
  import BottomNavBar from '$lib/components/BottomNavBar.svelte';
  import Heatmap from '$lib/components/Heatmap.svelte';
  import Dropzone from '$lib/components/Dropzone.svelte';
  import ePub from 'epubjs';

  let { data } = $props();
  // Using derived state to keep it reactive if data changes
  let userBooks = $state(data.userBooks);
  let publicBooks = $state(data.publicBooks);

  $effect(() => {
    userBooks = data.userBooks;
    publicBooks = data.publicBooks;
  });

  async function handleFileUpload(event: CustomEvent<File>) {
    const file = event.detail;

    try {
      // 1. Client-side extraction for fast UX
      const arrayBuffer = await file.arrayBuffer();
      const book = ePub(arrayBuffer);
      await book.ready;

      const meta = await book.loaded.metadata;
      const title = meta.title || "Unknown Title";
      const author = meta.creator || "Unknown Author";

      const coverUrl = await book.coverUrl();

      // Optimistic UI Update
      const tempId = crypto.randomUUID();
      userBooks = [{
        id: tempId,
        title,
        author,
        coverImage: null,
        epubPath: file.name,
        isPublic: false,
        userId: data.user?.id || '',
        createdAt: new Date()
      }, ...userBooks];

      // 2. Upload to Server
      const formData = new FormData();
      formData.append('epub', file);
      formData.append('title', title);
      formData.append('author', author);

      const res = await fetch('/api/books', {
        method: 'POST',
        body: formData
      });

      if(res.ok) {
        const savedBook = await res.json();
        // Replace optimistic book with real one
        userBooks = userBooks.map(b => b.id === tempId ? savedBook : b);
      } else {
        console.error("Upload failed");
        // Revert optimistic update
        userBooks = userBooks.filter(b => b.id !== tempId);
      }

    } catch (err) {
      console.error("Error parsing epub", err);
    }
  }
</script>

<TopAppBar user={data.user} />

<main class="flex-grow pt-8 md:pt-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full flex flex-col gap-8 md:gap-12 pb-[88px] md:pb-0">
  <Heatmap sessions={data.sessions} />

  <Dropzone on:filedropped={handleFileUpload} />

  <section class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
    <!-- Currently Reading / My Books -->
    <div class="flex flex-col gap-4">
      <h2 class="font-code-md text-on-surface uppercase tracking-widest border-b border-white/10 pb-2">My Library</h2>

      {#if userBooks.length === 0}
        <div class="text-on-surface-variant font-body-sm italic opacity-70 p-4">No books uploaded yet.</div>
      {:else}
        {#each userBooks as book}
          <a href="/reader/{book.id}" class="glass-card rounded-2xl p-4 flex gap-4 items-center group cursor-pointer hover:bg-surface-variant/40 transition-colors">
            <div class="w-16 h-24 bg-surface-container-highest rounded-lg border border-outline-variant/30 flex-shrink-0 overflow-hidden relative shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
              {#if book.coverImage}
                <img src={book.coverImage} alt={book.title} class="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
              {:else}
                <div class="w-full h-full flex items-center justify-center bg-surface-container text-outline-variant">
                    <span class="material-symbols-outlined text-3xl">menu_book</span>
                </div>
              {/if}
            </div>
            <div class="flex flex-col flex-grow justify-center gap-1">
              <span class="font-label-caps text-primary border border-primary/30 rounded px-2 py-[2px] w-max mb-1">LOCAL</span>
              <h4 class="font-body-md font-semibold text-on-surface line-clamp-1">{book.title}</h4>
              <p class="font-body-sm text-on-surface-variant line-clamp-1">{book.author}</p>
            </div>
          </a>
        {/each}
      {/if}
    </div>

    <!-- Public Knowledge Base (Books GitHub) -->
    <div class="flex flex-col gap-4">
      <h2 class="font-code-md text-on-surface uppercase tracking-widest border-b border-white/10 pb-2 flex justify-between items-center">
        Public Network
        <span class="material-symbols-outlined text-outline-variant text-sm cursor-pointer hover:text-on-surface">public</span>
      </h2>

      {#if publicBooks.length === 0}
        <div class="text-on-surface-variant font-body-sm italic opacity-70 p-4">No public books found on the network.</div>
      {:else}
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {#each publicBooks as book}
            <a href="/reader/{book.id}" class="flex flex-col gap-2 group cursor-pointer glass-card p-3 rounded-2xl">
              <div class="aspect-[2/3] w-full bg-surface-container-highest rounded-xl border border-outline-variant/20 overflow-hidden relative">
                {#if book.coverImage}
                    <img src={book.coverImage} alt={book.title} class="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                {:else}
                     <div class="w-full h-full flex items-center justify-center bg-surface-container text-outline-variant">
                        <span class="material-symbols-outlined text-3xl">menu_book</span>
                    </div>
                {/if}
                <div class="absolute inset-0 bg-black/40 group-hover:bg-transparent transition-colors duration-300 flex items-center justify-center">
                  <span class="material-symbols-outlined text-white/50 text-3xl group-hover:scale-125 transition-transform duration-300">play_circle</span>
                </div>
              </div>
              <h5 class="font-body-sm text-on-surface-variant line-clamp-1 group-hover:text-primary transition-colors mt-1">{book.title}</h5>
            </a>
          {/each}
        </div>
      {/if}
    </div>
  </section>
</main>

<BottomNavBar />
