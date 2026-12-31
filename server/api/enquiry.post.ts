import nodemailer from 'nodemailer'

/**
 * Contact form → email, sent with Nodemailer over SMTP (Gmail by default).
 * Credentials come from NUXT_SMTP_USER / NUXT_SMTP_PASS and never reach the browser.
 */
const LIMITS = { name: 100, email: 200, industry: 80, topic: 80, phone: 30, callTime: 20, message: 5000 }
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

// Best-effort throttle: per server instance, so it slows bursts rather than guaranteeing a cap.
const WINDOW = 10 * 60_000
const MAX_PER_WINDOW = 5
const recent = new Map<string, number[]>()

function throttled(ip: string) {
  const now = Date.now()
  for (const [key, times] of recent) {
    if (times.every(t => now - t > WINDOW)) recent.delete(key)
  }
  const times = (recent.get(ip) ?? []).filter(t => now - t < WINDOW)
  if (times.length >= MAX_PER_WINDOW) return true
  recent.set(ip, [...times, now])
  return false
}

export default defineEventHandler(async (event) => {
  const body = await readBody<Record<string, unknown> | null>(event).catch(() => null)
  const field = (key: keyof typeof LIMITS) => {
    const value = body?.[key]
    return typeof value === 'string' ? value.trim().slice(0, LIMITS[key]) : ''
  }
  // Single-line fields end up in headers: no line breaks.
  const line = (key: keyof typeof LIMITS) => field(key).replace(/[\r\n]+/g, ' ')

  // Honeypot filled in: pretend it worked.
  if (body?.botcheck) return { ok: true }

  const name = line('name')
  const email = line('email')
  const message = field('message')
  if (!name || !EMAIL.test(email) || message.length < 10) {
    throw createError({ statusCode: 400, statusMessage: 'Please check your name, email and message.' })
  }

  const { smtp, leadEmail } = useRuntimeConfig(event)
  if (!smtp.user || !smtp.pass) {
    console.error('[enquiry] NUXT_SMTP_USER / NUXT_SMTP_PASS are not set, so the enquiry was not sent.')
    throw createError({ statusCode: 503, statusMessage: 'The form is unavailable right now.' })
  }

  // The rightmost forwarded address is the one our host added; earlier ones can be made up.
  const forwarded = getRequestHeader(event, 'x-forwarded-for')?.split(',').pop()?.trim()
  if (throttled(forwarded || event.node.req.socket.remoteAddress || 'unknown')) {
    throw createError({ statusCode: 429, statusMessage: 'Too many enquiries. Please try again in a few minutes.' })
  }

  const port = Number(smtp.port)
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port,
    secure: port === 465,
    auth: { user: smtp.user, pass: String(smtp.pass) },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  })

  try {
    await transport.sendMail({
      from: { name: 'DevXpert Labs website', address: smtp.user },
      to: leadEmail || smtp.user,
      replyTo: { name, address: email },
      subject: `New lead: ${name} · ${line('topic') || 'General enquiry'}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Business: ${line('industry') || 'Not given'}`,
        `Needs: ${line('topic') || 'Not given'}`,
        ...(line('phone') ? [`Phone: ${line('phone')}`, `Best time to call: ${line('callTime') || 'Any time'}`] : []),
        '',
        message,
        '',
        '-- ',
        'Sent from the website contact form. Reply to this email to answer the lead.',
      ].join('\n'),
    })
  }
  catch (error) {
    console.error('[enquiry] Sending failed:', error instanceof Error ? error.message : error)
    throw createError({ statusCode: 502, statusMessage: 'The message could not be sent.' })
  }
  return { ok: true }
})
