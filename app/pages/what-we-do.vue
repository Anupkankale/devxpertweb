<script setup lang="ts">
const [{ data: page }, { data: lists }] = await Promise.all([
  usePageContent('what-we-do'),
  useAsyncData('what-we-do', () => Promise.all([
    queryCollection('stack').order('order', 'ASC').all(),
  ])),
])
const services = computed(() => lists.value?.[0] ?? [])
const ids = useSchemaIds()

usePageSeo(() => page.value && {
  title: page.value.seoTitle,
  description: page.value.seoDescription,
  crumbs: [{ label: 'What we do', to: '/what-we-do' }],
  nodes: () => [{
    '@type': 'ItemList',
    'name': 'Services',
    'itemListElement': services.value.map((s, i) => ({
      '@type': 'ListItem',
      'position': i + 1,
      'item': { '@type': 'Service', 'name': s.title, 'description': s.body, 'provider': { '@id': ids.org }, 'areaServed': 'Worldwide' },
    })),
  }],
})
</script>

<template>
  <div>
    <template v-if="page">
      <UiPageHero v-bind="page" :crumbs="[{ label: 'What we do', to: '/what-we-do' }]">
        <UiBaseButton href="/contact">Start a project →</UiBaseButton>
      </UiPageHero>

      <SectionsSystemSection :header="false" />
      <SectionsStackSection />
      <SectionsDiscoverySection />
      <SectionsHowSection />
      <SectionsSolutionsSection />

      <UiCtaBanner title="Got a problem worth solving?" />
    </template>
  </div>
</template>
