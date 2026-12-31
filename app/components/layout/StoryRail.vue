<script setup lang="ts">
/**
 * Fixed chapter index for the home-page story (wide screens only): shows which
 * chapter you're reading and jumps between them.
 */
const { chapters } = useAppConfig()
const root = ref<HTMLElement>()
const active = ref(chapters[0]?.id ?? '')
const visible = ref(false)

useGsap(({ ScrollTrigger }) => {
  for (const c of chapters) {
    const el = document.getElementById(c.id)
    if (!el) continue
    ScrollTrigger.create({
      trigger: el,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: self => self.isActive && (active.value = c.id),
    })
  }
  // Show once the hero is behind you, hide again at the footer.
  ScrollTrigger.create({
    trigger: document.getElementById('top') ?? document.body,
    start: 'bottom 70%',
    endTrigger: document.querySelector('footer') ?? document.body,
    end: 'top 90%',
    onToggle: (self) => { visible.value = self.isActive },
  })
}, root)
</script>

<template>
  <nav
    ref="root"
    aria-label="Story chapters"
    class="fixed right-6 top-1/2 z-40 -translate-y-1/2 transition-[opacity,translate] duration-500 max-xl:hidden"
    :class="visible ? 'opacity-100' : 'pointer-events-none translate-x-4 opacity-0'"
  >
    <ol class="m-0 flex list-none flex-col items-end gap-3.5 p-0">
      <li v-for="(c, i) in chapters" :key="c.id">
        <a
          :href="`#${c.id}`"
          class="group flex items-center gap-3 font-mono text-[.64rem] uppercase tracking-[.16em]"
          :aria-current="active === c.id ? 'step' : undefined"
        >
          <span
            class="transition-[opacity,color,translate] duration-300"
            :class="active === c.id ? 'text-text opacity-100' : 'translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100'"
          >{{ String(i + 1).padStart(2, '0') }} {{ c.label }}</span>
          <span
            class="block h-px transition-[width,background-color] duration-500"
            :class="active === c.id ? 'w-9 bg-wp-soft' : 'w-4 bg-line group-hover:bg-muted'"
          />
        </a>
      </li>
    </ol>
  </nav>
</template>
