/** Calls `update` on mount and then at most once per frame while the page scrolls or resizes. */
export function useScrollFrame(update: () => void) {
  let raf = 0
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update() })
  }
  onMounted(() => {
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    update()
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    removeEventListener('scroll', queue)
    removeEventListener('resize', queue)
  })
}
