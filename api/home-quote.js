import nodemailer from 'nodemailer'
import { randomUUID } from 'node:crypto'
import { products, quantityIds } from '../shared/home-quote-catalog.js'
import { siteFromReq, mailIdentity } from '../shared/site-host.js'

export function validateQuote(body) {
  const quote = {}
  for (const field of ['customer', 'rep', 'address', 'notes', 'screenSize', 'projectorQuality', 'theatreNotes', 'speakerType', 'soundQuality', 'soundNotes','projectorModel','theatreSpeakerModel','theatreMicNeed','theatreMicModel','theatreMicCount','speakerModel','soundMicNeed','soundMicModel','soundMicCount','theatrePlanning','screenNeeded','screenChoice','theatreSpeakerCount','soundPlanning','soundSpeakerCount']) {
    quote[field] = typeof body?.[field] === 'string' ? body[field].trim().slice(0, 10000) : ''
  }
  if (!quote.customer || !quote.rep) throw Error('Customer name and sales representative are required.')
  if (!body.selected || typeof body.selected !== 'object' || Array.isArray(body.selected)) throw Error('Select at least one upgrade.')
  quote.items = Object.entries(body.selected).map(([id, quantity]) => {
    const product = products.find(p => String(p.id) === id)
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || (!quantityIds.includes(product.id) && quantity !== 1)) throw Error('Invalid product or quantity.')
    return { ...product, quantity, lineTotal: product.id === 13 ? 2070 + 1000 * (quantity - 1) : product.price * quantity }
  })
  if (!quote.items.length) throw Error('Select at least one upgrade.')
  const has = id => quote.items.some(p => p.id === id)
  if (has(4) && (has(2) || has(3) || has(5))) throw Error('Garage Option B cannot be combined with Option A or myQ add-ons.')
  if (has(3) && body.myq !== true) throw Error('Confirm a compatible myQ opener for the keypad.')
  quote.myq = body.myq === true
  quote.total = quote.items.reduce((sum, p) => sum + p.lineTotal, 0)
  return quote
}

export function createHandler({ env = process.env, createTransport = nodemailer.createTransport } = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }) }
    let quote
    try { quote = validateQuote(req.body) } catch (error) { return res.status(400).json({ ok: false, error: error.message }) }
    if (!env.EMAIL_USER || !env.EMAIL_PASSWORD) return res.status(503).json({ ok: false, error: 'Email delivery is not configured on this server. Your draft is still saved on this device.' })
    const site = siteFromReq(req)
    const identity = mailIdentity(site)
    const quoteId = randomUUID()
    const text = [
      'AZ Audio — Home installation estimate', `Site: ${site.brandName}`, `Quote: ${quoteId}`, `Saved: ${new Date().toISOString()}`,
      `Customer: ${quote.customer}`, `Sales representative: ${quote.rep}`, `Address: ${quote.address || '—'}`, '',
      ...quote.items.map(p => `${p.name} | Quantity: ${p.quantity} | ${p.id === 13 ? 'First room $2,070; each additional room $1,000' : p.id === 12 ? 'Starting from $2,755' : 'Unit: $' + p.price.toFixed(0)} | Line: ${p.id === 12 ? 'From ' : ''}$${p.lineTotal.toFixed(0)}\n${p.desc}${p.note ? '\n' + p.note : ''}`),
      '', `Estimated total${quote.items.some(p => p.id === 12) ? ' starting from' : ''}: $${quote.total.toFixed(0)} USD`, 'Model preferences, microphones and any required additional audio equipment are quoted separately. Equipment and installation included in the base estimate. Tax excluded. Subject to site assessment and compatibility confirmation.',
      ...(quote.items.some(p => p.id === 12) ? quote.theatrePlanning === 'Discuss directly with a professional' ? ['Theatre: discuss directly with a professional — final pricing after consultation.', `Remark or comment: ${quote.theatreNotes}`] : [`Planning: ${quote.theatrePlanning}`, `Screen needed: ${quote.screenNeeded}`, ...(quote.screenNeeded === 'Yes — new screen' ? [`Screen choice: ${quote.screenChoice}`] : []), `Speaker count: ${quote.theatreSpeakerCount}`, `Screen size / type: ${quote.screenSize}`, `Projector quality: ${quote.projectorQuality}`, `Remark or comment: ${quote.theatreNotes}`, `Projector model: ${quote.projectorModel}`, `Cinema speaker model: ${quote.theatreSpeakerModel}`, `Microphones needed: ${quote.theatreMicNeed}`, ...((quote.theatreMicNeed || "").startsWith("Yes") ? [`Microphone model: ${quote.theatreMicModel}`, `Microphone count: ${quote.theatreMicCount}`] : [])] : []),
      ...(quote.items.some(p => p.id === 13) ? quote.soundPlanning === 'Discuss directly with a professional' ? ['Sound system: discuss directly with a professional — final pricing after consultation.', `Remark or comment: ${quote.soundNotes}`] : [`Planning: ${quote.soundPlanning}`, `Speaker count: ${quote.soundSpeakerCount}`, `Speaker type: ${quote.speakerType}`, `Sound quality: ${quote.soundQuality}`, `Remark or comment: ${quote.soundNotes}`, `Speaker model: ${quote.speakerModel}`, `Microphones needed: ${quote.soundMicNeed}`, ...((quote.soundMicNeed || "").startsWith("Yes") ? [`Microphone model: ${quote.soundMicModel}`, `Microphone count: ${quote.soundMicCount}`] : [])] : []),
      `Compatible myQ opener confirmed: ${quote.myq ? 'Yes' : 'No'}`, '', `Notes: ${quote.notes || '—'}`,
    ].join('\n')
    const transporter = createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASSWORD }, connectionTimeout: 10000, socketTimeout: 15000 })
    try {
      const result = await transporter.sendMail({
        from: `${identity.fromName} <${env.EMAIL_USER}>`, to: 'contact@azaudios.com',
        subject: `${identity.subjectTag}Home quote — ${quote.customer.replace(/[\r\n]/g, ' ').slice(0, 120)}`, text,
        attachments: [{ filename: `home-quote-${quoteId}.json`, content: JSON.stringify({ version: 1, ...Object.fromEntries(['customer', 'rep', 'address', 'notes', 'screenSize', 'projectorQuality', 'theatreNotes', 'speakerType', 'soundQuality', 'soundNotes','projectorModel','theatreSpeakerModel','theatreMicNeed','theatreMicModel','theatreMicCount','speakerModel','soundMicNeed','soundMicModel','soundMicCount','theatrePlanning','screenNeeded','screenChoice','theatreSpeakerCount','soundPlanning','soundSpeakerCount', 'myq'].map(key => [key, quote[key]])), selected: Object.fromEntries(quote.items.map(p => [p.id, p.quantity])), quoteId, estimatedTotal: quote.total, theatreStartingPrice: quote.items.some(p => p.id === 12) }, null, 2), contentType: 'application/json' }],
      })
      if (!result.accepted?.some(address => String(address).toLowerCase() === 'contact@azaudios.com')) throw Error('Recipient not accepted')
      return res.json({ ok: true, quoteId })
    } catch {
      return res.status(502).json({ ok: false, error: 'Email delivery could not be confirmed. Your draft is saved; check your inbox before retrying.' })
    }
  }
}
export default createHandler()
