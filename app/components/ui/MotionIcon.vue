<script setup lang="ts">
/**
 * Line icons (24×24, currentColor) with a small, meaningful motion: a caret
 * drawing in code, bars growing in a chart, bubbles rising in a flask…
 * The motion plays while a `.group` ancestor is hovered (or always, with `animate`),
 * and never with reduced motion.
 */
withDefaults(defineProps<{ name: string, animate?: boolean }>(), { animate: false })
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="mi overflow-visible"
    :class="{ 'mi-on': animate }"
  >
    <!-- </> with a caret that draws itself -->
    <template v-if="name === 'code'">
      <path class="mi-nudge-l" d="M8 7l-5 5 5 5" />
      <path class="mi-nudge-r" d="M16 7l5 5-5 5" />
      <path class="mi-draw" pathLength="1" d="M13.5 4.5l-3 15" />
    </template>

    <!-- app window with panels sliding in -->
    <template v-else-if="name === 'app'">
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M2.5 8.5h19" />
      <circle cx="5.5" cy="6.3" r=".5" fill="currentColor" />
      <circle cx="7.5" cy="6.3" r=".5" fill="currentColor" />
      <rect class="mi-pop" x="5.5" y="11.5" width="5" height="5.5" rx="1" />
      <path class="mi-grow-x" d="M13.5 12.5h5" />
      <path class="mi-grow-x mi-d2" d="M13.5 15.5h3.5" />
    </template>

    <!-- WordPress mark with an orbiting ring -->
    <template v-else-if="name === 'wordpress'">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M7.2 9.5l2.6 7.2 2.2-6 2.2 6 2.6-7.2M6.4 9.5h2.4M11 9.5h2M15.2 9.5h2.4" stroke-width="1.3" />
      <g class="mi-spin">
        <circle cx="12" cy="12" r="10.5" stroke-dasharray="1.5 3.2" opacity=".55" />
        <circle cx="12" cy="1.5" r="1.1" fill="currentColor" stroke="none" />
      </g>
    </template>

    <!-- magnifier scanning lines of text -->
    <template v-else-if="name === 'seo'">
      <path d="M3 6h12M3 10h8M3 14h10M3 18h6" opacity=".5" />
      <g class="mi-scan">
        <circle cx="15.5" cy="13" r="4" />
        <path d="M18.5 16l3 3" />
      </g>
    </template>

    <!-- bars growing + trend line -->
    <template v-else-if="name === 'chart'">
      <path d="M3 20.5h18" />
      <rect class="mi-bar" x="4.5" y="13" width="3" height="7.5" rx=".6" />
      <rect class="mi-bar mi-d1" x="10.5" y="9.5" width="3" height="11" rx=".6" />
      <rect class="mi-bar mi-d2" x="16.5" y="6" width="3" height="14.5" rx=".6" />
      <path class="mi-draw" pathLength="1" d="M4 9.5l6-4 4 2.5 6-5" />
      <path d="M17 3h3v3" />
    </template>

    <!-- sparkles twinkling (AI) -->
    <template v-else-if="name === 'ai'">
      <path class="mi-pulse" d="M11 3l1.9 5.6L18.5 10.5l-5.6 1.9L11 18l-1.9-5.6L3.5 10.5l5.6-1.9z" />
      <path class="mi-twinkle" d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor" stroke-width="1" />
      <path class="mi-twinkle mi-d2" d="M19 2.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" fill="currentColor" stroke-width="1" />
    </template>

    <!-- graduation cap with a swinging tassel -->
    <template v-else-if="name === 'cap'">
      <g class="mi-bob">
        <path d="M2 9.5L12 4.5l10 5-10 5z" />
        <path d="M6 11.5v4.5c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5" />
      </g>
      <g class="mi-swing">
        <path d="M21 10v5" />
        <circle cx="21" cy="16.2" r="1" fill="currentColor" />
      </g>
    </template>

    <!-- briefcase with a cog turning -->
    <template v-else-if="name === 'briefcase'">
      <rect x="2.5" y="7" width="19" height="13" rx="2.2" />
      <path d="M8.5 7V5.2A1.7 1.7 0 0110.2 3.5h3.6a1.7 1.7 0 011.7 1.7V7" />
      <path d="M2.5 12.5h7M14.5 12.5h7" />
      <g class="mi-spin-slow">
        <circle cx="12" cy="13" r="2" />
        <path d="M12 9.6v1.2M12 15.2v1.2M8.6 13h1.2M14.2 13h1.2" />
      </g>
    </template>

    <!-- heart beating with ripples -->
    <template v-else-if="name === 'heart'">
      <path class="mi-ripple" d="M12 20s-7.5-4.6-7.5-10.5A4.3 4.3 0 0112 6.8a4.3 4.3 0 017.5 2.7C19.5 15.4 12 20 12 20z" opacity=".5" />
      <path class="mi-beat" d="M12 20s-7.5-4.6-7.5-10.5A4.3 4.3 0 0112 6.8a4.3 4.3 0 017.5 2.7C19.5 15.4 12 20 12 20z" />
    </template>

    <!-- flask with rising bubbles -->
    <template v-else-if="name === 'flask'">
      <path d="M9 2.5h6M10 2.5v6.2L4.6 17.9A2 2 0 006.3 21h11.4a2 2 0 001.7-3.1L14 8.7V2.5" />
      <path class="mi-wave" d="M6.5 15c1.8-1 3.7 1 5.5 0s3.7 1 5.5 0" />
      <circle class="mi-bubble" cx="11" cy="17.5" r=".9" fill="currentColor" stroke="none" />
      <circle class="mi-bubble mi-d1" cx="13.5" cy="18" r=".6" fill="currentColor" stroke="none" />
      <circle class="mi-bubble mi-d2" cx="12" cy="18.5" r=".7" fill="currentColor" stroke="none" />
    </template>

    <!-- target with pulsing rings -->
    <template v-else-if="name === 'target'">
      <circle class="mi-ring" cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5.5" />
      <circle class="mi-pulse" cx="12" cy="12" r="2" fill="currentColor" />
    </template>

    <!-- eye looking around and blinking -->
    <template v-else-if="name === 'eye'">
      <g class="mi-blink">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
        <g class="mi-look">
          <circle cx="12" cy="12" r="3" />
          <circle cx="13" cy="11" r=".8" fill="currentColor" stroke="none" />
        </g>
      </g>
    </template>

    <!-- blocks stacking up -->
    <template v-else-if="name === 'blocks'">
      <rect class="mi-drop" x="3" y="14" width="7" height="7" rx="1.2" />
      <rect class="mi-drop mi-d1" x="12" y="14" width="7" height="7" rx="1.2" />
      <rect class="mi-drop mi-d2" x="7.5" y="5" width="7" height="7" rx="1.2" />
    </template>

    <!-- rocket with flickering flame -->
    <template v-else-if="name === 'rocket'">
      <g class="mi-hover">
        <path d="M12 2.5c3.2 2.2 5 6 5 10l-1.8 3.5H8.8L7 12.5c0-4 1.8-7.8 5-10z" />
        <circle cx="12" cy="9.5" r="1.7" />
        <path d="M7 12.5l-2.8 3 3.3 1M17 12.5l2.8 3-3.3 1" />
        <path class="mi-flame" d="M10.2 18.5L12 22l1.8-3.5" />
      </g>
    </template>

    <!-- arrow down for scroll cues -->
    <template v-else-if="name === 'scroll'">
      <rect x="7" y="2.5" width="10" height="16" rx="5" />
      <path class="mi-wheel" d="M12 6.5v3" />
      <path d="M9 21l3 1.5 3-1.5" opacity=".6" />
    </template>

    <!-- fallback: dot -->
    <circle v-else cx="12" cy="12" r="3" />
  </svg>
</template>

<style scoped>
.mi * { transform-box: fill-box; transform-origin: center; }

.mi-on .mi-draw,
.group:hover .mi .mi-draw { stroke-dasharray: 1; animation: mi-draw 3.2s ease-in-out infinite; }
.mi-on .mi-nudge-l,
.group:hover .mi .mi-nudge-l { animation: mi-nudge-l 3.2s ease-in-out infinite; }
.mi-on .mi-nudge-r,
.group:hover .mi .mi-nudge-r { animation: mi-nudge-r 3.2s ease-in-out infinite; }
.mi-on .mi-pop,
.group:hover .mi .mi-pop { animation: mi-pop 3s cubic-bezier(.3,1.6,.5,1) infinite; }
.mi-on .mi-grow-x,
.group:hover .mi .mi-grow-x { transform-origin: left center; animation: mi-grow-x 3s ease-in-out infinite; }
.mi-on .mi-spin,
.group:hover .mi .mi-spin { transform-origin: 50% 50%; transform-box: view-box; animation: mi-spin 9s linear infinite; }
.mi-on .mi-spin-slow,
.group:hover .mi .mi-spin-slow { animation: mi-spin 6s linear infinite; }
.mi-on .mi-scan,
.group:hover .mi .mi-scan { animation: mi-scan 3.4s ease-in-out infinite; }
.mi-on .mi-bar,
.group:hover .mi .mi-bar { transform-origin: bottom center; animation: mi-bar 2.8s cubic-bezier(.3,1.3,.5,1) infinite; }
.mi-on .mi-pulse,
.group:hover .mi .mi-pulse { animation: mi-pulse 2.4s ease-in-out infinite; }
.mi-on .mi-twinkle,
.group:hover .mi .mi-twinkle { animation: mi-twinkle 2.4s ease-in-out infinite; }
.mi-on .mi-bob,
.group:hover .mi .mi-bob { animation: mi-bob 3s ease-in-out infinite; }
.mi-on .mi-swing,
.group:hover .mi .mi-swing { transform-origin: top center; animation: mi-swing 3s ease-in-out infinite; }
.mi-on .mi-beat,
.group:hover .mi .mi-beat { animation: mi-beat 1.6s ease-in-out infinite; }
.mi-on .mi-ripple,
.group:hover .mi .mi-ripple { animation: mi-ripple 1.6s ease-out infinite; }
.mi-on .mi-wave,
.group:hover .mi .mi-wave { animation: mi-wave 2.2s ease-in-out infinite; }
.mi-on .mi-bubble,
.group:hover .mi .mi-bubble { animation: mi-bubble 2.4s ease-in infinite; }
.mi-on .mi-ring,
.group:hover .mi .mi-ring { animation: mi-ring 2.4s ease-out infinite; }
.mi-on .mi-blink,
.group:hover .mi .mi-blink { animation: mi-blink 4.5s ease-in-out infinite; }
.mi-on .mi-look,
.group:hover .mi .mi-look { animation: mi-look 4.5s ease-in-out infinite; }
.mi-on .mi-drop,
.group:hover .mi .mi-drop { animation: mi-drop 3.6s cubic-bezier(.5,0,.3,1.4) infinite; }
.mi-on .mi-hover,
.group:hover .mi .mi-hover { animation: mi-hover 2.6s ease-in-out infinite; }
.mi-on .mi-flame,
.group:hover .mi .mi-flame { animation: mi-flame .35s ease-in-out infinite alternate; transform-origin: top center; }
.mi-on .mi-wheel,
.group:hover .mi .mi-wheel { animation: mi-wheel 1.8s ease-in-out infinite; }

.mi-d1 { animation-delay: .25s !important; }
.mi-d2 { animation-delay: .5s !important; }

@keyframes mi-draw { 0% { stroke-dashoffset: 1; } 40%, 70% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -1; } }
@keyframes mi-nudge-l { 0%, 100% { translate: 0; } 50% { translate: -1.2px; } }
@keyframes mi-nudge-r { 0%, 100% { translate: 0; } 50% { translate: 1.2px; } }
@keyframes mi-pop { 0%, 15% { scale: 0; } 35%, 85% { scale: 1; } 100% { scale: 0; } }
@keyframes mi-grow-x { 0%, 20% { scale: 0 1; } 45%, 85% { scale: 1 1; } 100% { scale: 0 1; } }
@keyframes mi-spin { to { rotate: 360deg; } }
@keyframes mi-scan { 0%, 100% { translate: -6px -6px; } 33% { translate: 0 -2px; } 66% { translate: -4px 4px; } }
@keyframes mi-bar { 0%, 10% { scale: 1 .15; } 40%, 85% { scale: 1 1; } 100% { scale: 1 .15; } }
@keyframes mi-pulse { 0%, 100% { scale: 1; } 50% { scale: .82; } }
@keyframes mi-twinkle { 0%, 100% { opacity: .2; scale: .5; rotate: 0deg; } 50% { opacity: 1; scale: 1.1; rotate: 45deg; } }
@keyframes mi-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -1.5px; } }
@keyframes mi-swing { 0%, 100% { rotate: -14deg; } 50% { rotate: 14deg; } }
@keyframes mi-beat { 0%, 40%, 100% { scale: 1; } 15% { scale: 1.14; } 28% { scale: .96; } }
@keyframes mi-ripple { 0% { scale: 1; opacity: .6; } 100% { scale: 1.45; opacity: 0; } }
@keyframes mi-wave { 0%, 100% { translate: -1px 0; } 50% { translate: 1px -.6px; } }
@keyframes mi-bubble { 0% { translate: 0 0; opacity: 0; } 20% { opacity: 1; } 100% { translate: 0 -9px; opacity: 0; } }
@keyframes mi-ring { 0% { scale: .7; opacity: 1; } 100% { scale: 1.2; opacity: 0; } }
@keyframes mi-blink { 0%, 44%, 50%, 100% { scale: 1 1; } 47% { scale: 1 .1; } }
@keyframes mi-look { 0%, 100% { translate: 0; } 25% { translate: -2.5px 0; } 60% { translate: 2.5px .5px; } }
@keyframes mi-drop { 0% { translate: 0 -10px; opacity: 0; } 25%, 80% { translate: 0 0; opacity: 1; } 100% { translate: 0 0; opacity: 0; } }
@keyframes mi-hover { 0%, 100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -1.5px; rotate: 3deg; } }
@keyframes mi-flame { from { scale: 1 .7; opacity: .6; } to { scale: 1 1.25; opacity: 1; } }
@keyframes mi-wheel { 0% { translate: 0 0; opacity: 1; } 70% { translate: 0 3px; opacity: 0; } 100% { translate: 0 0; opacity: 0; } }
</style>
