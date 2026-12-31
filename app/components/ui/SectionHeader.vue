<script setup lang="ts">
withDefaults(defineProps<{
  eyebrow?: string
  title: string
  lead?: string
  align?: 'left' | 'center'
  /** animate in on scroll */
  reveal?: boolean
  headingId?: string
}>(), { align: 'left', reveal: true })
</script>

<template>
  <div
    :data-reveal="reveal ? 'head' : undefined"
    :class="align === 'center' ? 'mx-auto mb-12 text-center' : 'mb-12'"
  >
    <span v-if="eyebrow" class="eyebrow" :class="{ 'justify-center': align === 'center' }">{{ eyebrow }}</span>
    <h2
      :id="headingId"
      class="heading m-0 mt-[18px]"
      :class="{ 'mx-auto': align === 'center' }"
    >
      <UiSplitText :text="title" />
    </h2>
    <p v-if="lead" class="m-0 mt-[18px] max-w-[600px] text-[17px] text-muted" :class="{ 'mx-auto': align === 'center' }">{{ lead }}</p>
  </div>
</template>
