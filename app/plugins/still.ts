/**
 * `v-still`: freezes SMIL animations (animateMotion / animateTransform) inside an element for
 * visitors who prefer reduced motion. CSS can't stop those; everything else is handled in main.css.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('still', {
    mounted(el: Element) {
      if (!prefersReducedMotion()) return
      const svgs = el instanceof SVGSVGElement ? [el] : el.querySelectorAll('svg')
      svgs.forEach((svg) => {
        svg.setCurrentTime(1)
        svg.pauseAnimations()
      })
    },
    getSSRProps: () => ({}),
  })
})
