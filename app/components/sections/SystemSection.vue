<script setup lang="ts">
/** Build → Fill → Automate. `header: false` drops the heading (used under a page hero). */
withDefaults(defineProps<{ header?: boolean, more?: { label: string, to: string } }>(), { header: true })

const { data } = await useAsyncData('system', () => Promise.all([
  queryCollection('sections').where('stem', '=', 'sections/system').first(),
  queryCollection('pillars').order('order', 'ASC').all(),
]))
const head = computed(() => data.value?.[0])
const pillars = computed(() => data.value?.[1] ?? [])

function glow(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  el.style.setProperty('--x', `${e.clientX - r.left}px`)
  el.style.setProperty('--y', `${e.clientY - r.top}px`)
}
</script>

<template>
  <UiSectionShell
    id="system"
    :eyebrow="header ? head?.eyebrow : undefined"
    :title="header ? head?.title : undefined"
    :lead="head?.lead"
    :more="more"
    :aria-label="header ? undefined : 'Services'"
  >
    <svg v-if="pillars.length === 3" v-still class="mb-7 block h-auto w-full max-[900px]:hidden" viewBox="0 0 1100 120" fill="none" aria-hidden="true">
      <defs><linearGradient id="flow-line" gradientUnits="userSpaceOnUse" x1="140" x2="960" y1="0" y2="0"><stop offset="0" stop-color="#5e17eb" /><stop offset="1" stop-color="#a98bff" /></linearGradient></defs>
      <path d="M140 60 H960" stroke="#26272e" stroke-width="2" />
      <path d="M140 60 H960" stroke="url(#flow-line)" stroke-width="2" class="il-dash" />
      <circle r="6" fill="#a98bff"><animateMotion dur="4s" repeatCount="indefinite" path="M140 60 H960" /></circle>
      <g v-for="(p, i) in pillars" :key="p.id">
        <rect :x="40 + i * 410" y="30" width="200" height="60" rx="14" :fill="i === 2 ? '#1d1238' : '#141518'" :stroke="i === 2 ? '#5e17eb' : '#26272e'" />
        <text :x="140 + i * 410" y="58" text-anchor="middle" class="fill-text font-display text-[15px] font-semibold">{{ p.flowLabel }}</text>
        <text :x="140 + i * 410" y="76" text-anchor="middle" class="fill-muted font-mono text-[11px] uppercase tracking-[.06em]">{{ p.flowSub }}</text>
      </g>
    </svg>

    <div class="grid grid-cols-3 gap-px overflow-hidden rounded-[18px] border border-line bg-line max-[900px]:grid-cols-1">
      <article v-for="p in pillars" :key="p.id" class="pillar relative flex flex-col bg-panel px-7 pb-8 pt-[30px]" @pointermove="glow">
        <div class="flex items-start justify-between">
          <span class="font-mono text-xs font-medium uppercase tracking-[.08em] text-wp-soft">{{ p.step }}</span>
          <!-- eslint-disable-next-line vue/no-v-html -- static illustration -->
          <div aria-hidden="true" class="size-[76px] [&>svg]:overflow-visible" v-html="pillarArt[p.art]" />
        </div>
        <component :is="header ? 'h3' : 'h2'" class="mb-1.5 mt-[18px] font-display text-[30px] font-semibold leading-tight tracking-[-.02em]">{{ p.title }}</component>
        <p class="m-0 mb-3.5 font-display text-[15px] font-medium text-wp-soft">{{ p.tagline }}</p>
        <p class="m-0 text-[15px] text-muted">{{ p.body }}</p>
        <ul class="m-0 mt-5 grid list-none gap-[9px] border-t border-line p-0 pt-[18px]">
          <li v-for="item in p.items" :key="item" class="flex gap-2.5 text-[15px] text-text/85 before:mt-[9px] before:size-1.5 before:shrink-0 before:rounded-full before:bg-wp-soft before:content-['']">{{ item }}</li>
        </ul>
        <!-- eslint-disable-next-line vue/no-v-html -- escaped by inlineBold -->
        <p class="m-0 mt-auto pt-[22px] font-mono text-[13px] leading-normal text-muted [&_b]:font-medium [&_b]:text-text" v-html="inlineBold(p.needs)" />
      </article>
    </div>
  </UiSectionShell>
</template>

<style scoped>
.pillar > * { position: relative; }
.pillar::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(360px circle at var(--x, 50%) var(--y, 50%), rgb(169 139 255 / .14), transparent 60%);
  opacity: 0;
  transition: opacity .3s;
}
.pillar:hover::before { opacity: 1; }
</style>
