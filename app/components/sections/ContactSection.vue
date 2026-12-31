<script setup lang="ts">
const [{ data: head }, { data: site }, { data: options }] = await Promise.all([
  useAsyncData('contact', () => queryCollection('sections').where('stem', '=', 'sections/contact').first()),
  useSite(),
  useEnquiryOptions(),
])
</script>

<template>
  <section id="contact" class="section final border-b-0 relative isolate overflow-hidden text-center" aria-labelledby="contact-title">
    <div class="wrap">
      <div data-reveal="head">
        <span class="eyebrow mb-[18px]">{{ head?.eyebrow }}</span>
        <h2 id="contact-title" class="mx-auto mb-[18px] max-w-[15ch] font-display text-[clamp(2.6rem,7vw,6rem)] font-semibold leading-[.98] tracking-[-.035em]">{{ head?.title }}</h2>
        <p class="mx-auto mb-9 max-w-[600px] text-[17px] text-muted">{{ head?.lead }}</p>
      </div>
      <ContactForm v-if="site && options" v-bind="options" :email="site.organization.email" :phone="site.organization.telephone" class="mx-auto max-w-[640px] text-left" />
    </div>
  </section>
</template>

<style scoped>
.final::before {
  content: "";
  position: absolute;
  z-index: -1;
  left: 50%;
  bottom: -55%;
  width: min(1100px, 140vw);
  aspect-ratio: 1;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(94 23 235 / .35), transparent 70%);
}
</style>
