<script setup lang="ts">
/** Steps scroll past while a sticky stage swaps illustrations (stacked, one each, on small screens). */
const { data } = await useAsyncData('how', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/process').first(),
  queryCollection('process').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const steps = computed(() => (data.value?.[1] ?? []).map((s, i) => ({
  ...s,
  kicker: `${String(i + 1).padStart(2, '0')} · ${s.label}`,
  scene: processScenes[i] ?? '',
})))

const list = ref<HTMLElement>()
const bar = ref<HTMLElement>()
const current = ref(0)
const live = ref(false) // steps only dim once scrolling can light them again

useScrollFrame(() => {
  if (!list.value) return
  live.value = true
  const mid = innerHeight / 2
  let nearest = Infinity
  list.value.querySelectorAll('[data-step]').forEach((el, i) => {
    const r = el.getBoundingClientRect()
    const distance = Math.abs(r.top + r.height / 2 - mid)
    if (distance < nearest) {
      nearest = distance
      current.value = i
    }
  })
  const box = list.value.getBoundingClientRect()
  if (bar.value) bar.value.style.transform = `scaleY(${Math.min(1, Math.max(0, (mid - box.top) / box.height))})`
})
</script>

<template>
  <section id="how" class="section" aria-labelledby="how-title">
    <div class="wrap">
      <div class="mb-6 grid grid-cols-2 items-end gap-x-12 gap-y-6 max-[900px]:grid-cols-1" data-reveal="head">
        <div>
          <span class="eyebrow mb-[18px]">{{ head?.eyebrow }}</span>
          <h2 id="how-title" class="heading m-0">{{ head?.title }}</h2>
        </div>
        <div>
          <!-- eslint-disable-next-line vue/no-v-html -- escaped by inlineBold -->
          <p v-for="(p, i) in head?.paragraphs" :key="i" class="m-0 mb-2.5 text-muted [&_b]:font-medium [&_b]:text-text" v-html="inlineBold(p)" />
        </div>
      </div>

      <div class="grid grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] items-start gap-14 max-[900px]:grid-cols-1">
        <ol ref="list" class="relative m-0 list-none p-0 pl-7">
          <li aria-hidden="true" class="absolute inset-y-0 left-0 w-0.5 overflow-hidden rounded-sm bg-line">
            <div ref="bar" class="h-full origin-top bg-gradient-to-b from-wp to-wp-soft" style="transform: scaleY(0)" />
          </li>
          <li
            v-for="(s, i) in steps"
            :key="s.id"
            data-step
            class="flex min-h-[62vh] flex-col justify-center gap-2.5 transition-opacity duration-500 max-[900px]:min-h-0 max-[900px]:py-[26px]"
            :class="live && i !== current ? 'min-[901px]:opacity-35' : ''"
          >
            <span class="font-mono text-xs font-medium uppercase tracking-[.08em] text-wp-soft">{{ s.kicker }}</span>
            <h3 class="m-0 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-.02em]">{{ s.title }}</h3>
            <p class="m-0 max-w-[40ch] text-[17px] text-muted">{{ s.body }}</p>
            <ul class="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
              <li v-for="c in s.chips" :key="c" class="chip">{{ c }}</li>
            </ul>
            <!-- eslint-disable-next-line vue/no-v-html -- static illustration -->
            <div v-still data-on aria-hidden="true" class="stage illustration mt-3 aspect-[520/440] rounded-[18px] border border-line min-[901px]:hidden" v-html="s.scene" />
          </li>
        </ol>

        <div aria-hidden="true" class="stage sticky top-[calc(50vh-230px)] h-[460px] overflow-hidden rounded-[22px] border border-line max-[900px]:hidden">
          <div class="stage-grid absolute inset-0" />
          <span class="absolute left-5 top-4 z-[2] font-mono text-xs font-medium uppercase tracking-[.08em] text-muted">{{ steps[current]?.kicker }}</span>
          <div class="absolute right-5 top-[18px] z-[2] flex gap-1.5">
            <i v-for="(s, i) in steps" :key="s.id" class="h-1 w-[22px] rounded-sm transition-colors duration-400" :class="i <= current ? 'bg-wp-soft' : 'bg-toggle-off'" />
          </div>
          <!-- eslint-disable vue/no-v-html -- static illustrations -->
          <div
            v-for="(s, i) in steps"
            :key="s.id"
            v-still
            :data-on="i === current ? '' : undefined"
            class="illustration absolute inset-0 transition-[opacity,scale] duration-600"
            :class="i === current ? 'opacity-100' : 'scale-[.97] opacity-0'"
            v-html="s.scene"
          />
          <!-- eslint-enable vue/no-v-html -->
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage { background: radial-gradient(80% 80% at 50% 0%, rgb(94 23 235 / .18), transparent), #0e0f13; }
.stage-grid {
  background-image: linear-gradient(#1c1d23 1px, transparent 1px), linear-gradient(90deg, #1c1d23 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: radial-gradient(75% 75% at 50% 45%, #000, transparent);
}
</style>
