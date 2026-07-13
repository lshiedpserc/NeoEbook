<script lang="ts">
  import { enhance } from '$app/forms';
  let { form } = $props();
</script>

<div class="min-h-screen flex items-center justify-center bg-background px-4">
  <div class="glass-card w-full max-w-md p-8 rounded-2xl relative overflow-hidden">
    <div class="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-50"></div>
    <div class="relative z-10">
      <div class="flex items-center justify-center gap-2 mb-8">
        <span class="material-symbols-outlined text-primary text-3xl">menu_book</span>
        <h1 class="font-headline-lg text-primary text-2xl tracking-tight">EbookService</h1>
      </div>

      <h2 class="text-on-surface text-xl mb-6 font-semibold">Login to your workspace</h2>

      <form method="POST" use:enhance class="flex flex-col gap-4">
        {#if form?.message}
          <div class="bg-error-container/50 border border-error/50 text-error px-4 py-2 rounded">
            {form.message}
          </div>
        {/if}

        <div class="flex flex-col gap-1">
          <label for="username" class="text-on-surface-variant text-sm font-label-caps uppercase tracking-wider">Username</label>
          <input type="text" id="username" name="username" required
            class="bg-surface-container-highest border border-white/10 rounded-lg px-4 py-2 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="password" class="text-on-surface-variant text-sm font-label-caps uppercase tracking-wider">Password</label>
          <input type="password" id="password" name="password" required
            class="bg-surface-container-highest border border-white/10 rounded-lg px-4 py-2 text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        <button type="submit" class="btn-neon w-full py-3 rounded-lg text-primary font-semibold mt-4 transition-all hover:scale-[1.02]">
          Enter Workspace
        </button>

        <p class="text-center text-sm text-on-surface-variant mt-4">
          Don't have an account? <a href="/register" class="text-primary hover:underline">Register</a>
        </p>
      </form>
    </div>
  </div>
</div>
