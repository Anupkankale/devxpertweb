<script setup lang="ts">
const canvas = ref<HTMLCanvasElement>()
const ready = ref(false)
let stop: (() => void) | undefined
let gone = false

onMounted(async () => {
  if (prefersReducedMotion()) return
  const { startSmoke } = await import('~/lib/smoke')
  const host = canvas.value?.parentElement
  if (gone || !canvas.value || !host) return
  stop = startSmoke(canvas.value, host)
  ready.value = true
})
onBeforeUnmount(() => {
  gone = true
  stop?.()
})
</script>

<template>
  <canvas
    ref="canvas"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 size-full transition-opacity duration-[1500ms]"
    :class="ready ? 'opacity-100' : 'opacity-0'"
  />
</template>
