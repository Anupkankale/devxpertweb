<script setup lang="ts">
const [{ data: page }, { data: site }, { data: about }, { data: contacts }] = await Promise.all([
  usePageContent('who-we-are'),
  useSite(),
  useAsyncData('about', () => queryCollection('about').first()),
  useAsyncData('about-contacts', () => queryCollection('contacts').order('order', 'ASC').all()),
])
const ids = useSchemaIds()

usePageSeo(() => page.value && {
  title: page.value.seoTitle,
  description: page.value.seoDescription,
  schemaType: 'AboutPage',
  crumbs: [{ label: 'Who we are', to: '/who-we-are' }],
  mainEntity: ids.org,
})
</script>

<template>
  <div>
    <template v-if="page && site">
      <UiPageHero v-bind="page" :crumbs="[{ label: 'Who we are', to: '/who-we-are' }]" />

      <section class="relative z-[1] py-20 max-md:py-14" aria-label="The story">
        <div class="wrap grid grid-cols-[1.4fr_1fr] items-start gap-12 max-md:grid-cols-1">
          <ContentRenderer v-if="about" :value="about" class="prose-lab" data-reveal="card" />

          <aside class="rounded-2xl border border-line bg-panel p-8 md:sticky md:top-24" data-reveal="card" aria-label="Studio details">
            <div class="grid size-16 place-items-center rounded-2xl bg-wp/15 font-display text-2xl font-semibold text-wp-soft" aria-hidden="true">&lt;/&gt;</div>
            <h2 class="mt-5 font-display text-[1.4rem] font-semibold">{{ site.name }}</h2>
            <p class="m-0 mt-1 text-muted">{{ site.hero.eyebrow }}</p>
            <p class="mt-3 flex items-center gap-2 font-mono text-[.74rem] text-muted"><UiAppIcon name="pin" class="size-3.5 text-wp-soft" /> {{ site.organization.city }}, India</p>
            <ul class="m-0 mt-6 list-none space-y-2.5 border-t border-line-soft p-0 pt-6">
              <li v-for="c in contacts" :key="c.id">
                <a :href="c.href" :target="c.href.startsWith('http') ? '_blank' : undefined" rel="noopener" class="inline-flex items-center gap-2.5 text-[.95rem] text-muted transition-colors hover:text-text"><UiAppIcon :name="c.icon" class="size-4 text-wp-soft" /> {{ c.label }}</a>
              </li>
            </ul>
            <UiBaseButton href="/contact" class="mt-6 w-full justify-center">Start a project →</UiBaseButton>
          </aside>
        </div>
      </section>

      <SectionsWhySection />
      <SectionsGivingSection />
      <UiCtaBanner title="Want to build something together?" />
    </template>
  </div>
</template>
