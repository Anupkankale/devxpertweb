<script setup lang="ts">
const { data: head } = await useAsyncData('studio', () => queryCollection('sections').where('stem', '=', 'sections/studio').first())
</script>

<template>
  <section id="about" class="section" aria-labelledby="about-title">
    <div class="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-14 max-md:grid-cols-1 max-md:gap-8">
      <div data-reveal="head">
        <span class="eyebrow mb-[18px]">{{ head?.eyebrow }}</span>
        <h2 id="about-title" class="heading m-0 mb-[18px]">{{ head?.title }}</h2>
        <p v-for="(p, i) in head?.paragraphs" :key="i" class="m-0 mb-4 text-[17px] text-muted">{{ p }}</p>
        <NuxtLink to="/who-we-are" class="font-display text-[15px] font-semibold text-wp-soft hover:text-text">Meet the studio →</NuxtLink>
      </div>
      <div class="grid gap-3.5 rounded-2xl border border-line bg-panel p-6" data-reveal="card">
        <h3 class="m-0 font-mono text-xs font-medium uppercase tracking-[.08em] text-wp-soft">{{ head?.groupsTitle }}</h3>
        <div v-for="g in head?.groups" :key="g.title">
          <h4 class="m-0 font-mono text-xs font-medium uppercase tracking-[.08em] text-muted">{{ g.title }}</h4>
          <ul class="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
            <li v-for="(t, i) in g.items" :key="t" class="chip rounded-lg px-[11px] py-2 text-[13px]" :class="{ 'border-wp-line text-wp-soft': i < 2 }">{{ t }}</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
