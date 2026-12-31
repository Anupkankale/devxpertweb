import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

/**
 * Motion engine: GSAP + ScrollTrigger, driven by Lenis smooth scrolling.
 *
 * Lenis only smooths wheel input (touch keeps native momentum) and is skipped
 * entirely for visitors who prefer reduced motion. Components use the
 * `useGsap()` composable, which scopes and reverts their animations.
 */
export default defineNuxtPlugin((nuxtApp) => {
  gsap.registerPlugin(ScrollTrigger)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let lenis: Lenis | null = null

  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.11,
      autoRaf: false,
      // in-page #anchors scroll smoothly; the header is cleared by CSS scroll-padding-top
      anchors: true,
    })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(time => lenis!.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  // New page in: recompute page height and every trigger's start/end.
  const refresh = () => {
    requestAnimationFrame(() => {
      lenis?.resize()
      ScrollTrigger.refresh()
    })
  }
  nuxtApp.hook('page:finish', refresh)
  nuxtApp.hook('page:transition:finish', refresh)
  // Late layout shifts (web fonts, images) move trigger positions too.
  document.fonts?.ready.then(refresh)
  window.addEventListener('load', refresh, { once: true })

  return { provide: { lenis } }
})
