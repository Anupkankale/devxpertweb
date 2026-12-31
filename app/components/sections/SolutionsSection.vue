<script setup lang="ts">
const { data } = await useAsyncData('solutions', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/solutions').first(),
  queryCollection('solutions').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const items = computed(() => data.value?.[1] ?? [])
</script>

<template>
  <UiSectionShell id="solutions" :eyebrow="head?.eyebrow" :title="head?.title" :lead="head?.lead">
    <div class="grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
      <article
        v-for="s in items"
        :key="s.id"
        class="flex flex-col gap-3.5 rounded-[18px] border p-6 max-[520px]:p-5"
        :class="s.featured ? 'border-wp-line bg-[linear-gradient(160deg,rgb(94_23_235/.2),var(--color-panel)_50%)]' : 'border-line bg-panel'"
        data-reveal="card"
      >
        <span class="font-mono text-xs font-medium uppercase leading-normal tracking-[.08em] text-wp-soft">{{ s.label }}</span>
        <h3 class="m-0 font-display text-[clamp(1.5rem,2.2vw,1.75rem)] font-semibold leading-[1.1] tracking-[-.02em]">{{ s.title }}</h3>
        <p class="m-0 text-muted">{{ s.body }}</p>
        <div class="mt-1.5 grid gap-3">
          <div v-for="o in s.offers" :key="o.title" class="rounded-[14px] border border-line bg-ink/55 px-[18px] pb-4 pt-[18px]">
            <h4 class="m-0 mb-1 font-display text-lg font-semibold">{{ o.title }}</h4>
            <p class="m-0 text-[15px] text-muted">{{ o.body }}</p>
            <ol class="m-0 mt-3 flex list-none flex-wrap items-center gap-1.5 p-0">
              <li v-for="(c, i) in o.chain" :key="c" class="flex items-center gap-1.5">
                <span v-if="i" aria-hidden="true" class="text-xs text-wp-soft">→</span><span class="chip">{{ c }}</span>
              </li>
            </ol>
          </div>
        </div>
      </article>
    </div>
    <p v-if="head?.note" class="m-0 mt-6 max-w-[70ch] text-[15px] text-muted">{{ head.note }}</p>
  </UiSectionShell>
</template>
