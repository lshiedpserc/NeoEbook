<script lang="ts">
  import { page } from '$app/stores';
  let { user } = $props();
</script>

<header class="hidden md:flex fixed top-0 left-0 w-full z-50 items-center justify-between px-gutter py-unit h-16 bg-surface/60 backdrop-blur-xl border-b border-white/10 shadow-[0_0_15px_rgba(142,213,255,0.1)]">
  <div class="flex items-center gap-4">
    <span class="material-symbols-outlined text-primary text-2xl">menu_book</span>
    <span class="font-headline-lg text-primary tracking-tight">EbookService</span>
  </div>
  <div class="flex items-center gap-6">
    <nav class="flex gap-6">
      <a class="font-label-caps text-primary hover:text-secondary transition-colors duration-300" href="/">Dashboard</a>
      <a class="font-label-caps text-on-surface-variant hover:text-secondary transition-colors duration-300" href="/knowledge">Knowledge</a>
    </nav>
    <div class="flex items-center gap-3">
        <span class="text-sm font-label-caps text-on-surface-variant">{user?.username}</span>
        <form method="POST" action="/logout">
            <button type="submit" class="text-on-surface-variant hover:text-error transition-colors">
                <span class="material-symbols-outlined text-xl">logout</span>
            </button>
        </form>
    </div>
  </div>
</header>
