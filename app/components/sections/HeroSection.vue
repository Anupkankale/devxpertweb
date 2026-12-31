<script setup lang="ts">
const { data: site } = await useSite()
const titleWords = computed(() => site.value?.hero.title.split(/\s+/).length ?? 0)
const button = 'inline-flex min-h-11 items-center rounded-[2px] border px-[18px] font-mono text-[13px] font-medium uppercase tracking-[.06em] transition-colors duration-200'
</script>

<template>
  <!-- pulled up under the sticky header so the smoke fills the whole first screen -->
  <section
    v-if="site"
    id="top"
    aria-labelledby="hero-title"
    class="relative isolate z-[1] -mt-[67px] overflow-hidden border-b border-line bg-ink"
  >
    <div aria-hidden="true" class="hero-spot absolute inset-0 -z-10" />
    <div aria-hidden="true" class="hero-grid absolute inset-0 -z-10" />
    <HeroSmokeCanvas class="-z-10" />

    <div class="flex min-h-svh flex-col items-center justify-center px-5 pb-[120px] pt-[110px] text-center">
      <span class="mb-[30px] inline-flex items-center gap-2.5 rounded-[2px] border border-line bg-ink/60 py-1 pl-1 pr-3.5 font-mono text-[11px] font-medium uppercase tracking-[.12em] text-muted max-[420px]:tracking-[.06em]" data-hero-reveal="0">
        <b class="inline-flex items-center gap-1.5 rounded-[2px] bg-text px-2 py-1 font-medium leading-none text-ink before:size-1.5 before:rounded-full before:bg-active before:content-['']">{{ site.hero.badge }}</b>
        {{ site.hero.eyebrow }}
      </span>
      <h1
        id="hero-title"
        class="split-now m-0 font-display text-[clamp(3rem,7.6vw,7rem)] font-light leading-[.98] tracking-[-.04em]"
        style="--split-delay: 150ms"
      >
        <span class="block"><UiSplitText :text="site.hero.title" /></span>{{ ' ' }}<span class="block text-wp-soft"><UiSplitText :text="site.hero.titleEmphasis" :start="titleWords" /></span>
      </h1>
      <p class="mx-auto mb-10 mt-7 max-w-[560px] text-[clamp(1rem,1.4vw,1.19rem)] leading-normal text-text/70" data-hero-reveal="3" style="--hero-step: 9">{{ site.hero.lead }}</p>
      <div class="flex flex-wrap justify-center gap-3.5" data-hero-reveal="4" style="--hero-step: 12">
        <a :href="site.hero.primaryCta.href" :class="button" class="border-text bg-text text-ink hover:bg-white">{{ site.hero.primaryCta.label }}</a>
        <a :href="site.hero.secondaryCta.href" :class="button" class="border-line-strong text-text hover:border-text">{{ site.hero.secondaryCta.label }}</a>
      </div>
    </div>

    <div class="wrap absolute inset-x-0 bottom-[22px] grid grid-cols-[1fr_auto_1fr] items-end font-mono text-[11px] font-medium uppercase tracking-[.12em] text-dim" data-hero-reveal="4" style="--hero-step: 16">
      <span class="max-[700px]:invisible">{{ site.hero.footLeft }}</span>
      <span class="flex flex-col items-center gap-2" aria-hidden="true">Scroll<i class="hero-drip h-[34px] w-px origin-top" /></span>
      <span class="text-right max-[700px]:invisible">{{ site.hero.footRight }}</span>
    </div>
  </section>
</template>

<style scoped>
.hero-spot { background: radial-gradient(55% 60% at 50% 45%, #1b1c22 0, #111216 45%, var(--color-ink) 80%); }
.hero-grid {
  background-image:
    linear-gradient(rgb(255 255 255 / .035) 1px, transparent 1px),
    linear-gradient(90deg, rgb(255 255 255 / .035) 1px, transparent 1px);
  background-size: 80px 80px;
  background-position: center;
  mask-image: radial-gradient(80% 80% at 50% 50%, #000 30%, transparent 95%);
}
.hero-drip {
  background: linear-gradient(var(--color-dim), transparent);
  animation: drip 2s ease-in-out infinite;
}
@keyframes drip {
  0% { transform: scaleY(0); }
  50% { transform: scaleY(1); }
  100% { transform: scaleY(1); opacity: 0; }
}
</style>
