/**
 * Hand-drawn SVG illustrations, rendered with v-html (static strings, no user input).
 * Motion classes (.il-*) live in assets/css/main.css; .il-pop / .il-grow / .il-draw
 * play when an ancestor gets [data-on].
 */
const ACC = '#a98bff'
const DEEP = '#5e17eb'
const GREY = '#3a3c46'
const GREEN = '#45d48a'
const AMBER = '#fabf28'

const TEXT = 'fill="#edeef2"'
const MUTE = 'fill="#9096a3"'
const DIM = 'fill="#6e7787"'

const card = (x: number, y: number, w: number, h: number, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#15161b" stroke="#2a2b33" ${extra}/>`

const caption = (text: string) => `<text x="260" y="410" text-anchor="middle" class="il-m" fill="${ACC}">${text}</text>`

const pop = (delay: number, body: string) => `<g class="il-pop" style="transition-delay:${delay}s">${body}</g>`

/** A tilted note card with a heading and a small label (scene 1). */
const note = (x: number, y: number, w: number, tilt: number, title: string, label: string, labelFill = DIM) => {
  const t = `transform="rotate(${tilt} ${x + w / 2} ${y + 32})"`
  return `${card(x, y, w, 64, t)}<text x="${x + 18}" y="${y + 28}" ${TEXT} font-size="15" font-weight="600" ${t}>${title}</text><text x="${x + 18}" y="${y + 48}" class="il-m" ${labelFill} ${t}>${label}</text>`
}

export const pillarArt: Record<string, string> = {
  web: `<svg viewBox="0 0 100 100" fill="none" stroke-width="2"><rect x="8" y="16" width="84" height="64" rx="8" stroke="${GREY}"/><path d="M8 32h84" stroke="${GREY}"/><path d="M36 48l-10 8 10 8M64 48l10 8-10 8" stroke="${ACC}" stroke-linecap="round"/><path d="M46 68l8-24" stroke="${GREEN}" class="il-dash" stroke-linecap="round"/></svg>`,
  app: `<svg viewBox="0 0 100 100" fill="none" stroke-width="2"><rect x="8" y="14" width="84" height="70" rx="8" stroke="${GREY}"/><path d="M32 14v70" stroke="${GREY}"/><path d="M16 28h8M16 38h8M16 48h8" stroke="${ACC}" stroke-linecap="round"/><rect x="40" y="24" width="44" height="16" rx="4" fill="${DEEP}"/><g class="il-bob"><rect x="42" y="60" width="8" height="14" rx="2" fill="${GREY}"/><rect x="56" y="52" width="8" height="22" rx="2" fill="${ACC}"/><rect x="70" y="56" width="8" height="18" rx="2" fill="${GREEN}"/></g></svg>`,
  ai: `<svg viewBox="0 0 100 100" fill="none" stroke-width="2"><circle cx="50" cy="50" r="40" stroke="${GREY}"/><circle cx="50" cy="50" r="40" stroke="${ACC}" stroke-dasharray="40 220" class="il-ring"/><path d="M34 38h32a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H48l-10 8v-8h-4a6 6 0 0 1-6-6V44a6 6 0 0 1 6-6Z" stroke="${ACC}"/><g class="il-bob"><circle cx="42" cy="50" r="3" fill="${ACC}"/><circle cx="50" cy="50" r="3" fill="${ACC}" opacity=".6"/><circle cx="58" cy="50" r="3" fill="${ACC}" opacity=".3"/></g></svg>`,
}

export const projectArt: Record<string, string> = {
  dashboard: `<svg viewBox="0 0 220 110" fill="none"><rect x="4" y="4" width="212" height="102" rx="10" stroke="${GREY}"/><path d="M4 26h212" stroke="${GREY}"/>${[GREEN, ACC, AMBER, ACC].map((c, r) => `<rect x="16" y="${36 + r * 17}" width="70" height="9" rx="4" fill="#26272e"/><rect x="150" y="${36 + r * 17}" width="54" height="9" rx="4" fill="${c}" opacity=".75"/>`).join('')}</svg>`,
  chatbot: `<svg viewBox="0 0 220 110" fill="none"><rect x="20" y="14" width="120" height="30" rx="10" fill="#26272e"/><rect x="80" y="54" width="120" height="30" rx="10" fill="${DEEP}" class="il-bob"/><g class="il-bob" style="animation-delay:.4s"><circle cx="40" cy="96" r="4" fill="${ACC}"/><circle cx="54" cy="96" r="4" fill="${ACC}" opacity=".6"/><circle cx="68" cy="96" r="4" fill="${ACC}" opacity=".3"/></g></svg>`,
  pipeline: `<svg viewBox="0 0 220 110" fill="none" stroke-width="2"><rect x="10" y="38" width="44" height="34" rx="8" stroke="${ACC}"/><rect x="88" y="38" width="44" height="34" rx="8" stroke="${GREY}"/><rect x="166" y="38" width="44" height="34" rx="8" stroke="${GREEN}"/><path d="M54 55h34M132 55h34" stroke="${ACC}" class="il-dash"/></svg>`,
}

const wire = {
  in: 'M178 140 C220 140 210 220 245 220',
  crm: 'M295 220 C330 220 320 120 352 120',
  chat: 'M295 220 C330 220 320 310 352 310',
}
const packet = (path: string, fill: string, begin = '0s') =>
  `<circle r="5" fill="${fill}"><animateMotion dur="2.4s" begin="${begin}" repeatCount="indefinite" path="${path}"/></circle>`

const columns = [74, 202, 330]
const checks = ['Report sent', 'Pages tuned', 'Site updated']

/** "How we work" scenes, one per process step, in order. */
export const processScenes: string[] = [
  // 1. Understand: messy problems, and a magnifier looking for the costly one
  `<svg viewBox="0 0 520 440" fill="none">
    <path d="M90 140 C160 60 240 260 300 150 S420 260 430 330 S220 380 150 320" stroke="#2f3039" stroke-width="2" stroke-dasharray="5 7"/>
    ${pop(0.1, note(40, 96, 178, -4, '120 unread enquiries', 'INBOX'))}
    ${pop(0.25, note(290, 120, 180, 3, 'Copy-paste to Excel', 'EVERY EVENING'))}
    ${pop(0.4, note(70, 270, 170, 2, '5 tools, no sync', '₹ EVERY MONTH'))}
    ${pop(0.55, note(300, 290, 170, -3, 'Replies take 2 days', 'LOST CUSTOMERS', 'fill="#ff7b72"'))}
    <circle cx="385" cy="322" r="58" stroke="${ACC}" stroke-width="2" class="il-pulse" opacity=".7"/>
    <g class="il-scan"><circle cx="150" cy="150" r="34" fill="rgba(169,139,255,.08)" stroke="${ACC}" stroke-width="3"/><path d="M174 174l26 26" stroke="${ACC}" stroke-width="6" stroke-linecap="round"/></g>
    ${caption('FIND THE ONE THAT COSTS YOU MOST')}
  </svg>`,

  // 2. Build: a site assembles itself in a browser window
  `<svg viewBox="0 0 520 440" fill="none">
    <rect x="50" y="60" width="420" height="320" rx="16" fill="#121318" stroke="#2a2b33"/>
    <path d="M50 96h420" stroke="#2a2b33"/><circle cx="72" cy="78" r="5" fill="#ff7b72"/><circle cx="90" cy="78" r="5" fill="${AMBER}"/><circle cx="108" cy="78" r="5" fill="${GREEN}"/>
    <rect x="140" y="70" width="200" height="16" rx="8" fill="#1d1e25"/><text x="154" y="82" class="il-m" ${DIM}>yourbusiness.com</text>
    ${pop(0.1, `<rect x="74" y="112" width="372" height="28" rx="8" fill="#1b1c22"/><rect x="88" y="122" width="70" height="8" rx="4" fill="${ACC}"/><rect x="340" y="120" width="90" height="12" rx="6" fill="${DEEP}"/>`)}
    ${pop(0.3, `<rect x="74" y="152" width="372" height="96" rx="10" fill="#1a1238" stroke="#3a2a6e"/><rect x="96" y="176" width="190" height="14" rx="7" fill="#edeef2"/><rect x="96" y="198" width="140" height="10" rx="5" fill="#6e7787"/><rect x="96" y="218" width="84" height="18" rx="9" fill="${DEEP}"/><circle cx="380" cy="200" r="30" fill="${DEEP}" opacity=".5" class="il-pulse"/>`)}
    ${pop(0.5, columns.map(x => `<rect x="${x}" y="260" width="116" height="96" rx="10" fill="#1b1c22"/><rect x="${x + 14}" y="276" width="40" height="40" rx="8" fill="#26272e"/><rect x="${x + 14}" y="328" width="80" height="8" rx="4" fill="${GREY}"/>`).join(''))}
    ${pop(0.8, `<rect x="326" y="40" width="154" height="34" rx="17" fill="#0f2a1c" stroke="${GREEN}"/><circle cx="346" cy="57" r="5" fill="${GREEN}" class="il-pulse"/><text x="360" y="61" class="il-m" fill="${GREEN}">LIVE · EDITABLE</text>`)}
    <path d="M0 0l0 18 5-5 4 9 3-1-4-9h7z" fill="#fff" transform="translate(300 220)"><animateTransform attributeName="transform" type="translate" values="300 220;150 230;400 300;300 220" dur="6s" repeatCount="indefinite"/></path>
    ${caption('THE SMALLEST THING THAT SOLVES IT')}
  </svg>`,

  // 3. Automate: enquiry → AI (through MCP) → CRM + WhatsApp
  `<svg viewBox="0 0 520 440" fill="none">
    ${Object.values(wire).map(d => `<path d="${d}" stroke="#3a2a6e" stroke-width="2"/>`).join('')}
    ${packet(wire.in, ACC)}${packet(wire.crm, GREEN, '-1.2s')}${packet(wire.chat, GREEN, '-1.2s')}
    ${pop(0.1, `${card(24, 96, 158, 92)}<text x="44" y="122" class="il-m" ${DIM}>ENQUIRY 11:48 PM</text><text x="44" y="148" ${TEXT} font-size="15" font-weight="600">Priya S.</text><text x="44" y="170" ${MUTE} font-size="13">New website</text>`)}
    ${pop(0.3, `<circle cx="270" cy="220" r="44" fill="#1a1238" stroke="${DEEP}"/><circle cx="270" cy="220" r="54" stroke="${ACC}" stroke-width="2" stroke-dasharray="30 310" class="il-ring"/><text x="270" y="216" text-anchor="middle" ${TEXT} font-size="17" font-weight="700">AI</text><text x="270" y="234" text-anchor="middle" class="il-m" fill="${ACC}">VIA MCP</text>`)}
    ${pop(0.55, `${card(352, 80, 148, 80)}<text x="368" y="106" class="il-m" ${DIM}>CRM</text><text x="368" y="130" ${TEXT} font-size="15" font-weight="600">Hot lead ✓</text><text x="368" y="149" ${MUTE} font-size="12">Saved for your team</text>`)}
    ${pop(0.75, `<rect x="352" y="268" width="148" height="92" rx="14" fill="#0f2a1c" stroke="#25d366"/><text x="368" y="292" class="il-m" fill="#25d366">WHATSAPP 11:49</text><text x="368" y="314" ${TEXT} font-size="12">Hi Priya, here's your</text><text x="368" y="332" ${TEXT} font-size="12">call slot for Friday</text><text x="368" y="350" fill="#25d366" font-size="12">✓✓ Read</text>`)}
    ${caption('ILLUSTRATIVE · AI WORKING WITH YOUR TOOLS')}
  </svg>`,

  // 4. Grow: bars rise, the line draws, the rank climbs
  `<svg viewBox="0 0 520 440" fill="none">
    ${card(40, 70, 290, 300)}
    <text x="62" y="100" class="il-m" ${DIM}>ENQUIRIES / MONTH</text>
    <path d="M62 340h246" stroke="#2a2b33"/>
    ${[60, 85, 105, 140, 175, 220].map((h, i) => `<rect class="il-grow" style="transition-delay:${(0.1 + i * 0.1).toFixed(1)}s" x="${72 + i * 38}" y="${340 - h}" width="24" height="${h}" rx="4" fill="${i > 3 ? DEEP : '#2b2550'}"/>`).join('')}
    <path class="il-draw" d="M84 272 C130 250 150 240 200 215 S260 150 300 118" stroke="${ACC}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="300" cy="118" r="6" fill="${ACC}" class="il-pulse"/>
    ${pop(0.4, `${card(350, 70, 140, 140)}<text x="366" y="96" class="il-m" ${DIM}>GOOGLE RANK</text><text x="366" y="138" ${DIM} font-size="22" font-weight="600" text-decoration="line-through">#18</text><text x="420" y="138" fill="${GREEN}" font-size="30" font-weight="700">#3</text><text x="366" y="180" ${MUTE} font-size="12">"near me" search</text>`)}
    ${pop(0.6, `${card(350, 226, 140, 144)}<text x="366" y="252" class="il-m" ${DIM}>EVERY MONTH</text>${checks.map((t, i) => `<circle cx="372" cy="${280 + i * 28}" r="7" fill="#1a3a2a" stroke="${GREEN}"/><path d="M368 ${280 + i * 28}l3 3 5-6" stroke="${GREEN}" stroke-width="1.8"/><text x="388" y="${285 + i * 28}" ${TEXT} font-size="13">${t}</text>`).join('')}`)}
    ${caption('ILLUSTRATIVE · MEASURE, IMPROVE, REPEAT')}
  </svg>`,
]
