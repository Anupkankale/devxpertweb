<script setup lang="ts">
defineProps<{ more?: { label: string, to: string } }>()

const { data: head } = await useAsyncData('why', () => queryCollection('sections').where('stem', '=', 'sections/why').first())

/** The manifesto: big type, lit word by word as you scroll. */
const manifesto = computed(() => (head.value?.paragraphs?.at(-1) ?? '').split(/\s+/).filter(Boolean))
const KEY = /^(problem|complexity|smallest|genuinely|solves)/i

const root = ref<HTMLElement>()

useGsap(({ gsap }) => {
  // Manifesto: each word brightens as the paragraph passes through the viewport.
  gsap.fromTo('[data-mword]', { opacity: 0.14 }, {
    opacity: 1,
    stagger: 0.08,
    ease: 'none',
    scrollTrigger: { trigger: '[data-manifesto]', start: 'top 78%', end: 'bottom 45%', scrub: true },
  })
}, root)
</script>

<template>
  <section id="why" ref="root" aria-labelledby="why-title" class="relative z-[1] overflow-hidden border-b border-line py-28 max-md:py-16">
    <!-- the globe: whole while the problem is stated, scattering as the story moves on -->
    <div data-why-globe class="pointer-events-none absolute right-[-12%] top-0 h-[900px] w-[62%] max-md:hidden">
      <HeroScene :count="7000" :scale="0.95" :trigger="root" />
    </div>
    <div class="wrap relative">
      <div class="flex flex-wrap items-end justify-between gap-x-10" data-reveal="head">
        <div class="max-w-[52ch]">
          <span class="eyebrow">{{ head?.eyebrow }}</span>
          <h2 id="why-title" class="mt-4 font-display text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-.02em]">
            <UiSplitText v-if="head" :text="head.title" />
          </h2>
        </div>
        <NuxtLink
          v-if="more"
          :to="more.to"
          class="group mb-2 inline-flex items-center gap-2 font-mono text-[.8rem] text-wp-soft transition-colors hover:text-text"
        >{{ more.label }} <UiAppIcon name="arrow-right" class="size-3.5 transition-transform group-hover:translate-x-1" /></NuxtLink>
      </div>

      <p data-manifesto class="mt-12 max-w-[32ch] font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-[1.25] tracking-[-.015em] max-md:mt-9">
        <template v-for="(word, i) in manifesto" :key="i"><span data-mword :class="{ 'text-wp-soft': KEY.test(word) }">{{ word }}</span>{{ ' ' }}</template>
      </p>
    </div>
  </section>
</template>
