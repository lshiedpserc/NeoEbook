<script lang="ts">
  import { enhance } from '$app/forms';
  let { form } = $props();
</script>

<div class="min-h-screen flex items-center justify-center bg-background px-4">
  <div class="glass-card w-full max-w-md p-8 rounded-2xl relative overflow-hidden">
    <div class="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-50"></div>
    <div class="relative z-10">
      <div class="flex items-center justify-center gap-2 mb-8">
        <span class="material-symbols-outlined text-secondary text-3xl">menu_book</span>
        <h1 class="font-headline-lg text-secondary text-2xl tracking-tight">EbookService</h1>
      </div>

      <h2 class="text-on-surface text-xl mb-6 font-semibold">Initialize your workspace</h2>

      <form method="POST" use:enhance class="flex flex-col gap-4">
        {#if form?.message}
          <div class="bg-error-container/50 border border-error/50 text-error px-4 py-2 rounded">
            {form.message}
          </div>
        {/if}

        <div class="flex flex-col gap-1">
          <label for="username" class="text-on-surface-variant text-sm font-label-caps uppercase tracking-wider">Username</label>
          <input type="text" id="username" name="username" required minlength="3"
            class="bg-surface-container-highest border border-white/10 rounded-lg px-4 py-2 text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-colors"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="password" class="text-on-surface-variant text-sm font-label-caps uppercase tracking-wider">Password</label>
          <input type="password" id="password" name="password" required minlength="6"
            class="bg-surface-container-highest border border-white/10 rounded-lg px-4 py-2 text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-colors"
          />
        </div>

        <button type="submit" class="bg-secondary/20 border border-secondary/50 text-secondary w-full py-3 rounded-lg font-semibold mt-4 transition-all hover:scale-[1.02] hover:bg-secondary/30 hover:shadow-[0_0_15px_rgba(78,222,163,0.4)]">
          Create Account
        </button>

        <p class="text-center text-sm text-on-surface-variant mt-4">
          Already initialized? <a href="/login" class="text-secondary hover:underline">Login</a>
        </p>
      </form>
    </div>
  </div>
</div>
