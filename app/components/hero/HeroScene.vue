<script setup lang="ts">
import type { HeroScene, HeroSceneOptions } from '~/lib/heroScene'

const props = defineProps<HeroSceneOptions & {
  /** element whose scroll-past drives the break-apart (defaults to the canvas' parent) */
  trigger?: HTMLElement | null
}>()

const canvas = ref<HTMLCanvasElement>()
const ready = ref(false)
let scene: HeroScene | null = null
let onScroll: (() => void) | undefined

onMounted(async () => {
  if (!canvas.value || prefersReducedMotion()) return
  // Three.js is ~150 KB: load it after first paint, in its own chunk.
  const { createHeroScene } = await import('~/lib/heroScene')
  if (!canvas.value) return
  scene = createHeroScene(canvas.value, props)
  if (!scene) return
  ready.value = true

  const host = props.trigger ?? canvas.value.parentElement!
  let raf = 0
  onScroll = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      const r = host.getBoundingClientRect()
      // scatters over the first screen-height of scrolling past the host's top
      scene?.setProgress(-r.top / Math.min(r.height * 0.85, innerHeight * 1.1))
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})

onBeforeUnmount(() => {
  if (onScroll) window.removeEventListener('scroll', onScroll)
  scene?.destroy()
  scene = null
})
</script>

<template>
  <div aria-hidden="true" class="pointer-events-none absolute inset-0">
    <!-- Static glow: the look without WebGL / with reduced motion, and the backdrop behind the globe -->
    <div class="hero-orb absolute left-1/2 top-1/2 aspect-square w-[min(62vh,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000" :class="ready ? 'opacity-50' : 'opacity-100'" />
    <canvas ref="canvas" class="absolute inset-0 size-full opacity-0 transition-opacity duration-[1.4s]" :class="{ 'opacity-100': ready }" />
  </div>
</template>

<style scoped>
.hero-orb {
  background:
    radial-gradient(circle at 50% 50%, rgb(94 23 235 / .22), rgb(94 23 235 / .05) 55%, transparent 70%);
  filter: blur(24px);
}
</style>
