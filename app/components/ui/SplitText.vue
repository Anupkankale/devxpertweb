<script setup lang="ts">
/**
 * Renders text as masked words that rise into place (CSS in main.css: `.sw`).
 * Real spaces stay between words, so it reads and copies as normal text.
 * `start` offsets the word index, to continue a stagger across several pieces.
 * `wordClass` styles each word on its own element, so it can't clash with the rise animation.
 */
const props = withDefaults(defineProps<{ text: string, start?: number, wordClass?: string }>(), { start: 0 })
const words = computed(() => props.text.split(/\s+/).filter(Boolean))
</script>

<template>
  <template v-for="(word, i) in words" :key="i"><span class="sw"><span :style="{ '--i': start + i }"><span v-if="wordClass" :class="wordClass">{{ word }}</span><template v-else>{{ word }}</template></span></span>{{ i < words.length - 1 ? ' ' : '' }}</template>
</template>
