export interface NavItem {
  label: string
  to: string
  description?: string
  children?: NavItem[]
}

export default defineAppConfig({
  brand: 'devxpert_labs',

  nav: {
    items: [
      { label: 'What we do', to: '/what-we-do' },
      { label: 'Who it\'s for', to: '/#solutions' },
      { label: 'How we work', to: '/#how' },
      { label: 'About', to: '/who-we-are' },
      { label: 'Insights', to: '/what-we-think' },
    ] as NavItem[],
    // The call-to-action button is the way into /contact, so Contact isn't a separate menu item.
    cta: { label: 'Start a project', to: '/contact' },
  },

  /**
   * Sections rendered on the home page, in order.
   * Reorder, remove, or add entries here; each name maps to a component
   * in `pages/index.vue`.
   */
  sections: ['hero', 'statement', 'system', 'solutions', 'discovery', 'how', 'projects', 'studio', 'faq', 'contact', 'tracker'] as SectionName[],

  /**
   * Chapters for the optional side rail (components/layout/StoryRail.vue, currently not rendered):
   * label + the section id it tracks.
   */
  chapters: [
    { id: 'top', label: 'Intro' },
    { id: 'system', label: 'What' },
    { id: 'solutions', label: 'Who' },
    { id: 'how', label: 'How' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'Studio' },
    { id: 'contact', label: 'Talk' },
  ],
})

export type SectionName = 'hero' | 'statement' | 'system' | 'solutions' | 'discovery' | 'how' | 'studio' | 'why' | 'stats' | 'stack' | 'process' | 'projects' | 'giving' | 'about' | 'insights' | 'faq' | 'contact' | 'tracker'
