<script setup lang="ts">
defineProps<{ more?: { label: string, to: string } }>()

const { data } = await useAsyncData('projects', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/projects').first(),
  queryCollection('projects').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const items = computed(() => data.value?.[1] ?? [])
</script>

<template>
  <UiSectionShell id="work" :more="more" :eyebrow="head?.eyebrow" :title="head?.title" :lead="head?.lead">
    <div class="grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
      <article v-for="item in items" :key="item.id" class="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel" data-reveal="proj">
        <!-- eslint-disable-next-line vue/no-v-html -- static illustration -->
        <div v-if="item.art" aria-hidden="true" class="grid h-[150px] place-items-center border-b border-line bg-[radial-gradient(80%_120%_at_50%_0%,rgb(94_23_235/.25),transparent),var(--color-line-soft)] [&>svg]:h-[110px] [&>svg]:w-[70%]" v-html="projectArt[item.art]" />
        <div class="flex flex-1 flex-col gap-2.5 px-6 pb-[26px] pt-[22px]">
          <span class="font-mono text-xs font-medium uppercase tracking-[.06em]" :class="item.status === 'live' ? 'text-active' : 'text-filament'">{{ item.tag }}</span>
          <h3 class="m-0 font-display text-[21px] font-semibold leading-snug tracking-[-.02em]">{{ item.title }}</h3>
          <p class="m-0 flex-1 text-[15px] text-muted">{{ item.body }}</p>
          <div class="flex flex-wrap gap-x-5 gap-y-2 font-display text-sm font-medium text-wp-soft">
            <NuxtLink v-if="item.demo" to="/contact" class="hover:underline">Ask us for a demo →</NuxtLink>
            <a v-if="item.link" :href="item.link.href" target="_blank" rel="noopener" class="hover:underline" :class="{ 'text-muted': item.demo }">{{ item.link.label }} {{ item.demo ? '↗' : '→' }}</a>
          </div>
        </div>
      </article>
    </div>
    <p v-if="head?.note" class="m-0 mt-6 max-w-[70ch] text-[15px] text-muted">{{ head.note }}</p>
  </UiSectionShell>
</template>
