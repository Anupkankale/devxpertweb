<script setup lang="ts">
defineProps<{ more?: { label: string, to: string } }>()

const { data } = await useAsyncData('process', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/process').first(),
  queryCollection('process').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const steps = computed(() => data.value?.[1] ?? [])

const root = ref<HTMLElement>()

useGsap(({ gsap, ScrollTrigger }) => {
  const list = root.value!.querySelector('[data-steps]')!
  root.value!.setAttribute('data-animated', '')
  const nodes = gsap.utils.toArray<HTMLElement>('[data-step]')
  const light = (p: number) => nodes.forEach((n, i) => n.toggleAttribute('data-on', p >= i / nodes.length + 0.02))

  gsap.fromTo('[data-process-line]', { scale: 0 }, {
    scale: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: list,
      start: 'top 70%',
      end: 'bottom 55%',
      scrub: 0.6,
      onUpdate: self => light(self.progress),
    },
  })
  light(0)
  ScrollTrigger.refresh()
}, root)
</script>

<template>
  <section id="process" ref="root" :aria-labelledby="head ? 'process-title' : undefined" class="relative z-[1] py-24 max-md:py-15">
    <div class="wrap">
      <div class="flex flex-wrap items-end justify-between gap-x-10">
        <UiSectionHeader v-if="head" :eyebrow="head.eyebrow" :title="head.title" :lead="head.lead" heading-id="process-title" />
        <NuxtLink
          v-if="more"
          :to="more.to"
          class="group mb-11 inline-flex items-center gap-2 font-mono text-[.8rem] text-wp-soft transition-colors hover:text-text"
        >{{ more.label }} <UiAppIcon name="arrow-right" class="size-3.5 transition-transform group-hover:translate-x-1" /></NuxtLink>
      </div>

      <div data-steps class="relative max-md:pl-14">
        <!-- the track and the line that draws along it -->
        <div aria-hidden="true" class="absolute left-7 right-7 top-7 h-px bg-line max-md:bottom-7 max-md:left-7 max-md:right-auto max-md:top-7 max-md:h-auto max-md:w-px">
          <div data-process-line class="absolute inset-0 origin-left bg-wp-soft max-md:origin-top" />
        </div>
      <ol class="relative m-0 grid list-none grid-cols-4 gap-6 p-0 max-md:grid-cols-1 max-md:gap-10">

        <li v-for="step in steps" :key="step.id" data-step class="process-step group relative" data-reveal="block">
          <span class="process-node relative z-[1] grid size-14 place-items-center rounded-2xl border border-line bg-panel text-muted transition-[background-color,color,border-color,box-shadow] duration-500 max-md:absolute max-md:-left-14 max-md:top-0">
            <UiMotionIcon :name="step.icon ?? 'target'" class="size-6" />
          </span>
          <span class="mt-7 block font-mono text-[.72rem] tracking-[.12em] text-wp-soft max-md:mt-0">STEP {{ String(step.order).padStart(2, '0') }}</span>
          <h3 class="mb-2 mt-2 font-display text-[1.2rem] font-semibold leading-snug">{{ step.title }}</h3>
          <p class="m-0 text-[.94rem] text-muted">{{ step.body }}</p>
        </li>
      </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Without JS every node is lit; with GSAP they light up as the line reaches them. */
.process-node {
  background: var(--color-wp);
  border-color: var(--color-wp);
  color: #fff;
}
[data-animated] .process-step:not([data-on]) .process-node {
  background: var(--color-panel);
  border-color: var(--color-line);
  color: var(--color-muted);
}
.process-step[data-on] .process-node {
  box-shadow: 0 0 0 5px rgb(94 23 235 / .15);
}
</style>
