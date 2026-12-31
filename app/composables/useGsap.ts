import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Ref } from 'vue'

export const prefersReducedMotion = () =>
  import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Runs GSAP setup after mount inside a `gsap.context`, scoped to `scope`
 * (selector strings only match inside it), and reverts everything (tweens,
 * ScrollTriggers, pins) when the component unmounts. Skipped for reduced motion,
 * so markup must look right without it. `setup` may return a cleanup function.
 */
export function useGsap(
  setup: (ctx: { gsap: typeof gsap, ScrollTrigger: typeof ScrollTrigger, root: HTMLElement }) => void | (() => void),
  scope: Ref<HTMLElement | undefined | null>,
) {
  let ctx: gsap.Context | undefined

  onMounted(() => {
    const root = scope.value
    if (!root || prefersReducedMotion()) return
    ctx = gsap.context(() => setup({ gsap, ScrollTrigger, root }), root)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  })

  onBeforeUnmount(() => {
    ctx?.revert()
    ctx = undefined
  })
}
