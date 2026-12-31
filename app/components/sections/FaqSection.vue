<script setup lang="ts">
const { data } = await useAsyncData('faq', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/faq').first(),
  queryCollection('faq').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const items = computed(() => data.value?.[1] ?? [])
</script>

<template>
  <section id="faq" class="section" aria-labelledby="faq-title">
    <div class="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-12 max-md:grid-cols-1 max-md:gap-2">
      <UiSectionHeader v-if="head" :eyebrow="head.eyebrow" :title="head.title" :lead="head.lead" heading-id="faq-title" />
      <div>
        <details v-for="(item, i) in items" :key="item.id" class="group border-b border-line" :open="i === 0">
          <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
            <h3 class="m-0 font-display text-[19px] font-medium leading-snug tracking-[-.01em]">{{ item.question }}</h3>
            <span aria-hidden="true" class="grid size-8 shrink-0 place-items-center rounded-full border border-line transition duration-300 group-open:rotate-45 group-open:border-wp group-open:bg-wp">+</span>
          </summary>
          <p class="m-0 mb-[22px] max-w-[60ch] text-muted">{{ item.answer }}</p>
        </details>
      </div>
    </div>
  </section>
</template>
