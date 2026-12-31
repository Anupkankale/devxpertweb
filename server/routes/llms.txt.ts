import { queryCollection } from '@nuxt/content/server'

/**
 * llms.txt (https://llmstxt.org): a plain-markdown summary of the site for
 * AI answer engines, generated from the same content files as the page.
 */
export default defineEventHandler(async (event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const [site, pillars, solutions, stack, projects, contributions, faq, posts, insights] = await Promise.all([
    queryCollection(event, 'site').first(),
    queryCollection(event, 'pillars').order('order', 'ASC').all(),
    queryCollection(event, 'solutions').order('order', 'ASC').all(),
    queryCollection(event, 'stack').order('order', 'ASC').all(),
    queryCollection(event, 'projects').order('order', 'ASC').all(),
    queryCollection(event, 'contributions').order('order', 'ASC').all(),
    queryCollection(event, 'faq').order('order', 'ASC').all(),
    queryCollection(event, 'blog').where('draft', '=', false).order('date', 'DESC').all(),
    queryCollection(event, 'insights').where('draft', '=', false).order('date', 'DESC').all(),
  ])
  if (!site) throw createError({ statusCode: 500, statusMessage: 'Missing site content' })

  const out = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} is a studio based in ${site.organization.city}, India.`,
    '',
    '## Pages',
    '',
    `- [Home](${siteUrl}/): overview of the studio`,
    `- [What we do](${siteUrl}/what-we-do): services and how the studio works`,
    `- [Who we are](${siteUrl}/who-we-are): about the studio`,
    `- [What we think](${siteUrl}/what-we-think): articles, case studies, projects and contributions ([RSS](${siteUrl}/what-we-think/rss.xml))`,
    `- [Contact](${siteUrl}/contact): project enquiries`,
    '',
    '## What the studio does',
    '',
    ...pillars.map(p => `- **${p.title}**: ${p.body} Includes: ${p.items.join(', ')}.`),
    '',
    '## Who it is for',
    '',
    ...solutions.flatMap(s => s.offers.map(o => `- **${o.title}** (${s.label}): ${o.body}`)),
    '',
    '## Detailed services',
    '',
    ...stack.map(s => `- **${s.title}**: ${s.body}`),
    '',
    '## Projects',
    '',
    ...projects.map(p => `- [${p.title}](${p.link?.href ?? `${siteUrl}/#work`}): ${p.body}`),
    '',
    '## Open-source contributions',
    '',
    ...contributions.map(c => `- [${c.title}](${c.link.href}): ${c.body}`),
    '',
    ...(insights.length ? ['## Case studies', '', ...insights.map(e => `- [${e.title}](${siteUrl}${e.path}): ${e.description ?? ''}`), ''] : []),
    ...(posts.length ? ['## Articles', '', ...posts.map(e => `- [${e.title}](${siteUrl}${e.path}): ${e.description ?? ''}`), ''] : []),
    '## FAQ',
    '',
    ...faq.flatMap(f => [`### ${f.question}`, '', f.answer, '']),
    '## Contact',
    '',
    `- Website: ${siteUrl}`,
    `- Email: ${site.organization.email}`,
    `- Phone / WhatsApp: ${site.organization.telephone}`,
    ...site.organization.sameAs.map(u => `- ${u}`),
    '',
  ]

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return out.join('\n')
})
