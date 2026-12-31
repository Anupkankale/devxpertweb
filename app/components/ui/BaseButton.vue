<script setup lang="ts">
const props = withDefaults(defineProps<{
  href: string
  variant?: 'primary' | 'ghost'
}>(), { variant: 'primary' })

const external = computed(() => /^(https?:|mailto:|tel:)/.test(props.href))
const classes = computed(() => [
  'inline-flex min-h-[46px] items-center gap-2 rounded-[10px] border px-5 font-display text-[15px] font-semibold transition-colors duration-200',
  props.variant === 'primary' ? 'btn-glow' : 'border-line bg-panel text-text hover:border-wp-soft',
])
</script>

<template>
  <!-- In-page anchors stay plain links; everything else goes through the router. -->
  <a v-if="href.startsWith('#')" :href="href" :class="classes"><slot /></a>
  <NuxtLink v-else :to="href" :external="external" :target="/^https?:/.test(href) ? '_blank' : undefined" :class="classes"><slot /></NuxtLink>
</template>
