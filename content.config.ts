import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const link = z.object({
  href: z.string(),
  label: z.string(),
  icon: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: 'data',
      source: 'site.yml',
      schema: z.object({
        name: z.string(),
        title: z.string(),
        description: z.string(),
        ogDescription: z.string(),
        author: z.string(),
        locale: z.string(),
        ogImage: z.string(),
        ogImageAlt: z.string(),
        organization: z.object({
          legalName: z.string(),
          slogan: z.string(),
          email: z.string(),
          telephone: z.string(),
          city: z.string(),
          region: z.string(),
          country: z.string(),
          sameAs: z.array(z.string()),
          knowsAbout: z.array(z.string()),
        }),
        hero: z.object({
          /** highlighted word at the start of the hero badge */
          badge: z.string(),
          eyebrow: z.string(),
          title: z.string(),
          titleEmphasis: z.string(),
          lead: z.string(),
          footLeft: z.string(),
          footRight: z.string(),
          primaryCta: link,
          secondaryCta: link,
        }),
        footer: z.object({ meta: z.string() }),
        /** count-up numbers shown on the home page */
        stats: z.array(z.object({
          value: z.number(),
          suffix: z.string().optional(),
          label: z.string(),
        })).default([]),
      }),
    }),

    sections: defineCollection({
      type: 'data',
      source: 'sections/*.yml',
      schema: z.object({
        eyebrow: z.string(),
        title: z.string(),
        lead: z.string().optional(),
        note: z.string().optional(),
        paragraphs: z.array(z.string()).optional(),
        /** sections/discovery.yml: the steps, button and prefilled WhatsApp message */
        steps: z.array(z.object({ title: z.string(), body: z.string() })).optional(),
        cta: z.object({ label: z.string(), href: z.string() }).optional(),
        whatsapp: z.string().optional(),
        /** labelled chip lists, e.g. the stack in sections/studio.yml */
        groupsTitle: z.string().optional(),
        groups: z.array(z.object({ title: z.string(), items: z.array(z.string()) })).optional(),
      }),
    }),

    // Build / Connect / Run: the three parts of the system
    pillars: defineCollection({
      type: 'data',
      source: 'pillars/*.yml',
      schema: z.object({
        order: z.number(),
        step: z.string(),
        flowLabel: z.string(),
        flowSub: z.string(),
        title: z.string(),
        tagline: z.string(),
        body: z.string(),
        items: z.array(z.string()),
        needs: z.string(),
        /** illustration name, see pillarArt in app/utils/illustrations.ts */
        art: z.string(),
      }),
    }),

    // Who it's for: one card per business need
    solutions: defineCollection({
      type: 'data',
      source: 'solutions/*.yml',
      schema: z.object({
        order: z.number(),
        label: z.string(),
        title: z.string(),
        body: z.string(),
        featured: z.boolean().default(false),
        offers: z.array(z.object({ title: z.string(), body: z.string(), chain: z.array(z.string()) })),
      }),
    }),

    contributions: defineCollection({
      type: 'data',
      source: 'contributions/*.yml',
      schema: z.object({
        order: z.number(),
        kicker: z.string(),
        pill: z.object({ label: z.string(), variant: z.enum(['core', 'live', 'oss']) }),
        title: z.string(),
        body: z.string(),
        link,
      }),
    }),

    stack: defineCollection({
      type: 'data',
      source: 'stack/*.yml',
      schema: z.object({
        order: z.number(),
        title: z.string(),
        body: z.string(),
        skills: z.array(z.string()).default([]),
        /** animated icon name, see components/ui/MotionIcon.vue */
        icon: z.string().optional(),
      }),
    }),

    projects: defineCollection({
      type: 'data',
      source: 'projects/*.yml',
      schema: z.object({
        order: z.number(),
        tag: z.string(),
        title: z.string(),
        body: z.string(),
        link: link.optional(),
        status: z.enum(['live', 'default']).default('default'),
        /** illustration name, see projectArt in app/utils/illustrations.ts */
        art: z.string().optional(),
        /** also offer a demo through the contact form */
        demo: z.boolean().default(false),
      }),
    }),

    contacts: defineCollection({
      type: 'data',
      source: 'contacts/*.yml',
      schema: z.object({
        order: z.number(),
        label: z.string(),
        href: z.string(),
        icon: z.string(),
        variant: z.enum(['default', 'whatsapp']).default('default'),
      }),
    }),

    faq: defineCollection({
      type: 'data',
      source: 'faq/*.yml',
      schema: z.object({
        order: z.number(),
        question: z.string(),
        answer: z.string(),
      }),
    }),

    process: defineCollection({
      type: 'data',
      source: 'process/*.yml',
      schema: z.object({
        order: z.number(),
        /** short stage name; the illustration follows the step order (processScenes) */
        label: z.string(),
        title: z.string(),
        body: z.string(),
        chips: z.array(z.string()).default([]),
        icon: z.string().optional(),
      }),
    }),

    // Hero + SEO copy for each inner page, keyed by file name (e.g. pages/contact.yml)
    pages: defineCollection({
      type: 'data',
      source: 'pages/*.yml',
      schema: z.object({
        seoTitle: z.string(),
        seoDescription: z.string(),
        eyebrow: z.string(),
        title: z.string(),
        titleEmphasis: z.string().optional(),
        lead: z.string(),
      }),
    }),

    // Articles and case studies are both served under /what-we-think/<slug>
    // (keep file names unique across content/blog and content/insights).
    blog: defineCollection({
      type: 'page',
      source: { include: 'blog/*.md', prefix: '/what-we-think' },
      schema: z.object({
        date: z.string(),
        updated: z.string().optional(),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        readingTime: z.number().optional(),
      }),
    }),

    insights: defineCollection({
      type: 'page',
      source: { include: 'insights/*.md', prefix: '/what-we-think' },
      schema: z.object({
        date: z.string(),
        kind: z.string(),
        client: z.string().optional(),
        services: z.array(z.string()).default([]),
        outcome: z.string().optional(),
        link: link.optional(),
        draft: z.boolean().default(false),
        readingTime: z.number().optional(),
      }),
    }),

    about: defineCollection({
      type: 'page',
      source: 'about.md',
      schema: z.object({
        eyebrow: z.string(),
        cta: link.optional(),
      }),
    }),

    tracker: defineCollection({
      type: 'data',
      source: 'tracker/*.yml',
      schema: z.object({
        order: z.number(),
        key: z.string(),
        title: z.string(),
        url: z.string(),
        seeds: z.array(z.string()),
      }),
    }),
  },
})
