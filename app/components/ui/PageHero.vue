<script setup lang="ts">
import type { Crumb } from '~/composables/usePageSeo'

const props = defineProps<{
  eyebrow?: string
  title: string
  titleEmphasis?: string
  lead?: string
  crumbs?: Crumb[]
}>()
const titleWords = computed(() => props.title.split(/\s+/).length)
</script>

<template>
  <section class="page-hero relative isolate z-[1] -mt-[67px] overflow-hidden border-b border-line pb-24 pt-[130px] max-md:pb-14 max-md:pt-[110px]" aria-labelledby="page-title">
    <div aria-hidden="true" class="bg-grid pointer-events-none absolute inset-0" />
    <div class="wrap relative">
      <nav v-if="crumbs?.length" aria-label="Breadcrumb" class="mb-8" data-hero-reveal="0">
        <ol class="m-0 flex list-none flex-wrap items-center gap-2 p-0 font-mono text-[.72rem] text-muted">
          <li><NuxtLink to="/" class="hover:text-text">Home</NuxtLink></li>
          <template v-for="(crumb, i) in crumbs" :key="crumb.to">
            <li aria-hidden="true" class="text-line">/</li>
            <li>
              <NuxtLink v-if="i < crumbs.length - 1" :to="crumb.to" class="hover:text-text">{{ crumb.label }}</NuxtLink>
              <span v-else aria-current="page" class="text-wp-soft">{{ crumb.label }}</span>
            </li>
          </template>
        </ol>
      </nav>
      <span v-if="eyebrow" class="eyebrow" data-hero-reveal="1">{{ eyebrow }}</span>
      <h1
        id="page-title"
        class="split-now mt-5 max-w-[18ch] font-display text-[clamp(2.6rem,6vw,5.25rem)] font-light leading-[1] tracking-[-.04em]"
        style="--split-delay: 120ms"
      >
        <UiSplitText :text="title" /><template v-if="titleEmphasis">
          {{ ' ' }}<em class="not-italic text-wp-soft"><UiSplitText :text="titleEmphasis" :start="titleWords" /></em>
        </template>
      </h1>
      <!-- eslint-disable-next-line vue/no-v-html -- escaped by inlineMarkdown -->
      <p
        v-if="lead"
        class="mt-6 max-w-[58ch] text-[1.08rem] text-muted [&_a]:text-wp-soft [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[3px] [&_a]:transition-colors [&_a:hover]:text-text"
        data-hero-reveal="3"
        style="--hero-step: 8"
        v-html="inlineMarkdown(lead)"
      />
      <div v-if="$slots.default" class="mt-9" data-hero-reveal="4" style="--hero-step: 10"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.page-hero { background: radial-gradient(60% 90% at 50% 30%, #1b1c22 0, #111216 45%, var(--color-ink) 85%); }
</style>
