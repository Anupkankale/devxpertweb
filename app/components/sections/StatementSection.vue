<script setup lang="ts">
const { data: head } = await useAsyncData('statement', () => queryCollection('sections').where('stem', '=', 'sections/statement').first())

/** Words in reading order; `**word**` marks the ones lit in violet. */
const words = computed(() => (head.value?.title ?? '').split(/\s+/).filter(Boolean).map(w => ({
  text: w.replaceAll('**', ''),
  key: w.startsWith('**'),
})))

// Fully lit without JavaScript or with reduced motion; otherwise words light up with scroll.
const lit = ref(Infinity)
const text = ref<HTMLElement>()
useScrollFrame(() => {
  if (!text.value || prefersReducedMotion()) return
  const r = text.value.getBoundingClientRect()
  const progress = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)
  lit.value = Math.round(Math.min(1, Math.max(0, progress)) * words.value.length)
})
</script>

<template>
  <section id="why" class="section" aria-label="Why one studio">
    <div class="wrap">
      <span class="eyebrow mb-[18px]">{{ head?.eyebrow }}</span>
      <p ref="text" class="m-0 font-display text-[clamp(1.75rem,4vw,3.25rem)] font-medium leading-[1.12] tracking-[-.03em]">
        <template v-for="(w, i) in words" :key="i"><span class="transition-colors duration-[250ms]" :class="i >= lit ? 'text-unlit' : w.key ? 'text-wp-soft' : 'text-text'">{{ w.text }}</span>{{ ' ' }}</template>
      </p>
    </div>
  </section>
</template>
