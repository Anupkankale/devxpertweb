<script setup lang="ts">
defineProps<{ more?: { label: string, to: string } }>()

const { data } = await useAsyncData('stack', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/stack').first(),
  queryCollection('stack').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const items = computed(() => data.value?.[1] ?? [])
</script>

<template>
  <UiSectionShell id="services" :more="more" :eyebrow="head?.eyebrow" :title="head?.title" :lead="head?.lead">
    <div class="grid grid-cols-3 gap-4 max-md:grid-cols-2 max-[620px]:grid-cols-1">
      <article
        v-for="item in items"
        :key="item.id"
        class="group flex flex-col rounded-2xl border border-line bg-panel p-7 transition-[border-color,translate] duration-300 hover:-translate-y-1 hover:border-wp/50"
        data-reveal="block"
      >
        <div class="flex items-center justify-between">
          <span class="grid size-11 place-items-center rounded-xl bg-wp/12 text-wp-soft transition-colors duration-300 group-hover:bg-wp group-hover:text-white">
            <UiMotionIcon :name="item.icon ?? 'ai'" class="size-[22px]" />
          </span>
          <span class="font-mono text-[.7rem] tracking-[.1em] text-muted">{{ String(item.order).padStart(2, '0') }}</span>
        </div>
        <h3 class="mb-2 mt-7 font-display text-[1.25rem] font-semibold">{{ item.title }}</h3>
        <p class="m-0 flex-1 text-[.94rem] text-muted">{{ item.body }}</p>
        <ul v-if="item.skills?.length" class="m-0 mt-5 flex list-none flex-wrap gap-[7px] p-0" aria-label="Skills">
          <li v-for="skill in item.skills" :key="skill" class="rounded-[20px] border border-line px-[11px] py-[5px] font-mono text-[.66rem] tracking-[.04em] text-muted">{{ skill }}</li>
        </ul>
      </article>
    </div>
  </UiSectionShell>
</template>
