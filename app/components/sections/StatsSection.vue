<script setup lang="ts">
const { data: site } = await useSite()
const stats = computed(() => site.value?.stats ?? [])

const root = ref<HTMLElement>()

useGsap(({ gsap }) => {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count)
    const counter = { v: 0 }
    el.textContent = '0'
    gsap.to(counter, {
      v: target,
      duration: 1.8,
      ease: 'power3.out',
      onUpdate: () => { el.textContent = String(Math.round(counter.v)) },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    })
  })
  gsap.from('[data-stat-line]', {
    scaleX: 0,
    duration: 1.2,
    ease: 'power3.inOut',
    stagger: 0.12,
    scrollTrigger: { trigger: root.value, start: 'top 85%', once: true },
  })
}, root)
</script>

<template>
  <section v-if="stats.length" ref="root" aria-label="The lab in numbers" class="relative z-[1] py-16 max-md:py-10">
    <ul class="wrap m-0 grid list-none grid-cols-4 gap-8 max-md:grid-cols-2 max-md:gap-y-10">
      <li v-for="(s, i) in stats" :key="s.label" data-reveal="block">
        <div data-stat-line aria-hidden="true" class="mb-6 h-px origin-left bg-line" />
        <p class="m-0 font-display text-[clamp(2.4rem,4.4vw,3.6rem)] font-semibold leading-none tracking-[-.04em]">
          <span :data-count="s.value" class="tabular-nums">{{ s.value }}</span><span class="text-wp-soft">{{ s.suffix }}</span>
        </p>
        <p class="m-0 mt-3 max-w-[22ch] font-mono text-[.74rem] uppercase tracking-[.12em] text-muted">{{ s.label }}</p>
      </li>
    </ul>
  </section>
</template>
