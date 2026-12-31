<script setup lang="ts">
/** Mid-page call to action: talk → explore → suggested solution. */
const [{ data: head }, { data: site }] = await Promise.all([
  useAsyncData('discovery', () => queryCollection('sections').where('stem', '=', 'sections/discovery').first()),
  useSite(),
])
const whatsappHref = computed(() => {
  const number = site.value?.organization.telephone.replace(/\D/g, '')
  return number && head.value?.whatsapp ? `https://wa.me/${number}?text=${encodeURIComponent(head.value.whatsapp)}` : ''
})
</script>

<template>
  <section v-if="head" id="discovery" class="section" aria-labelledby="discovery-title">
    <div class="wrap">
      <div class="relative overflow-hidden rounded-[18px] border border-wp-line bg-[linear-gradient(160deg,rgb(94_23_235/.28),var(--color-panel)_60%)] p-12 max-md:px-5 max-md:py-9" data-reveal="card">
        <div class="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-9">
          <div>
            <span class="eyebrow">{{ head.eyebrow }}</span>
            <h2 id="discovery-title" class="m-0 mt-3.5 font-display text-[clamp(1.9rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-.025em]">{{ head.title }}</h2>
            <p class="m-0 mt-4 max-w-[50ch] text-[17px] text-muted">{{ head.lead }}</p>
            <div class="mt-7 flex flex-wrap gap-3">
              <UiBaseButton v-if="head.cta" :href="head.cta.href">{{ head.cta.label }}</UiBaseButton>
              <UiBaseButton v-if="whatsappHref" :href="whatsappHref" variant="ghost"><UiAppIcon name="whatsapp" class="size-4 text-active" /> Ask on WhatsApp</UiBaseButton>
            </div>
          </div>
          <ol class="m-0 grid list-none gap-3 p-0">
            <li v-for="(s, i) in head.steps" :key="s.title" class="flex gap-4 rounded-[14px] border border-line bg-ink/55 px-[18px] py-4">
              <span aria-hidden="true" class="pt-1 font-mono text-xs font-medium text-wp-soft">0{{ i + 1 }}</span>
              <div>
                <h3 class="m-0 font-display text-lg font-semibold">{{ s.title }}</h3>
                <p class="m-0 mt-1 text-[15px] text-muted">{{ s.body }}</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>
