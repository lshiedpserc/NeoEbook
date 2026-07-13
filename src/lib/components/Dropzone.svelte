<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();
  let isDragging = $state(false);
  let fileInput: HTMLInputElement;

  function handleDragEnter(e: DragEvent) {
    e.preventDefault();
    isDragging = true;
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    isDragging = false;
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDragging = false;

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }

  function handleFileInput() {
    if (fileInput.files && fileInput.files.length > 0) {
      handleFiles(fileInput.files);
    }
  }

  function handleFiles(files: FileList) {
    const file = files[0];
    if (file && file.type === "application/epub+zip") {
      dispatch('filedropped', file);
    } else {
      alert("Please upload a valid .epub file.");
    }
  }
</script>

<section class="flex flex-col items-center justify-center py-8">
  <div
    role="button"
    tabindex="0"
    class="dropzone-glass w-full max-w-2xl h-64 rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer relative overflow-hidden group {isDragging ? 'dragover' : ''}"
    ondragenter={handleDragEnter}
    ondragover={(e) => e.preventDefault()}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
    onclick={() => fileInput.click()}
    onkeydown={(e) => e.key === 'Enter' && fileInput.click()}
  >
    <div class="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    <span class="material-symbols-outlined text-5xl text-primary opacity-80 group-hover:scale-110 transition-transform duration-300">upload_file</span>
    <h3 class="font-headline-lg-mobile md:font-headline-lg text-on-surface tracking-tight">Drop to Hack Knowledge</h3>
    <p class="font-code-md text-outline-variant">Supports .epub</p>

    <div class="mt-4 px-6 py-2 rounded-full btn-neon font-label-caps text-primary pointer-events-none">
      Browse Files
    </div>

    <input
      type="file"
      accept=".epub"
      class="hidden"
      bind:this={fileInput}
      onchange={handleFileInput}
    />
  </div>
</section>
