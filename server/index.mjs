import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { z } from 'zod'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = resolve(root, 'data', 'safarnama.sqlite')
mkdirSync(dirname(dataPath), { recursive: true })
const db = new DatabaseSync(dataPath)
db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
    country TEXT NOT NULL, duration TEXT NOT NULL, price INTEGER NOT NULL, type TEXT NOT NULL,
    image TEXT NOT NULL, rating REAL NOT NULL DEFAULT 4.8, status TEXT NOT NULL DEFAULT 'published'
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, reference TEXT NOT NULL UNIQUE, user_id INTEGER REFERENCES users(id),
    package_slug TEXT NOT NULL, package_title TEXT NOT NULL, customer_name TEXT NOT NULL, email TEXT NOT NULL,
    phone TEXT NOT NULL, departure TEXT NOT NULL, travellers INTEGER NOT NULL, payment_method TEXT NOT NULL,
    total INTEGER NOT NULL, whatsapp_opt_in INTEGER NOT NULL DEFAULT 0,
    payment_reference TEXT NOT NULL DEFAULT '', payment_status TEXT NOT NULL DEFAULT 'Awaiting payment',
    status TEXT NOT NULL DEFAULT 'Pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT, reference TEXT NOT NULL UNIQUE, type TEXT NOT NULL,
    name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, destination TEXT, message TEXT,
    whatsapp_opt_in INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'New', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS newsletter (
    id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS customer_profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    phone TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS admin_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, module TEXT NOT NULL, payload TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TEXT
  );
`)
for (const [table, column, definition] of [
  ['bookings', 'whatsapp_opt_in', 'INTEGER NOT NULL DEFAULT 0'],
  ['enquiries', 'whatsapp_opt_in', 'INTEGER NOT NULL DEFAULT 0'],
  ['bookings', 'payment_reference', "TEXT NOT NULL DEFAULT ''"],
  ['bookings', 'payment_status', "TEXT NOT NULL DEFAULT 'Awaiting payment'"],
]) {
  if (!db.prepare(`PRAGMA table_info(${table})`).all().some(row => row.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

const seedPackages = [
  ['switzerland-lucerne-interlaken-zurich', 'Switzerland: Lucerne, Interlaken & Zurich', 'Switzerland', '8 days · 7 nights', 685000, 'International', 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80'],
  ['turkey-istanbul-cappadocia', 'Turkey: Istanbul & Cappadocia', 'Turkey', '7 days · 6 nights', 329000, 'International', 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80'],
  ['dubai-city-desert', 'Dubai: City & Desert Experience', 'UAE', '5 days · 4 nights', 189000, 'International', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'],
  ['thailand-bangkok-phuket', 'Thailand: Bangkok & Phuket', 'Thailand', '6 days · 5 nights', 215000, 'International', 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=1200&q=80'],
  ['malaysia-kuala-lumpur-langkawi', 'Malaysia: Kuala Lumpur & Langkawi', 'Malaysia', '7 days · 6 nights', 245000, 'Honeymoon', 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80'],
  ['azerbaijan-baku-gabala', 'Azerbaijan: Baku & Gabala', 'Azerbaijan', '5 days · 4 nights', 168000, 'International', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'],
  ['maldives-resort-escape', 'Maldives: Resort Escape', 'Maldives', '5 days · 4 nights', 389000, 'Honeymoon', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80'],
  ['hunza-skardu-explorer', 'Hunza & Skardu Explorer', 'Pakistan', '7 days · 6 nights', 89000, 'Domestic', 'https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80'],
  ['swat-kalam-malam-jabba', 'Swat, Kalam & Malam Jabba', 'Pakistan', '4 days · 3 nights', 46000, 'Domestic', 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80'],
]
const insertPackage = db.prepare('INSERT OR IGNORE INTO packages (slug,title,country,duration,price,type,image) VALUES (?,?,?,?,?,?,?)')
for (const row of seedPackages) insertPackage.run(...row)

const adminEmail = (process.env.ADMIN_EMAIL || 'admin@safarnamatours.pk').toLowerCase()
const adminPassword = process.env.ADMIN_PASSWORD || 'SafarnamaAdmin2026!'
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail)
if (!adminExists) {
  db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)')
    .run('Safarnama Admin', adminEmail, bcrypt.hashSync(adminPassword, 12), 'admin')
}

const app = express()
app.use(express.json({ limit: '1mb' }))
const jwtSecret = process.env.JWT_SECRET || 'development-only-change-this-secret-before-deployment'
const signToken = user => jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '12h' })
function requireUser(req, res, next) {
  try {
    const header = req.get('authorization') || ''
    const payload = jwt.verify(header.replace(/^Bearer\s+/i, ''), jwtSecret)
    const user = db.prepare('SELECT id,name,email,role FROM users WHERE id = ?').get(payload.sub)
    if (!user) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Please sign in to continue.' })
  }
}
function requireAdmin(req, res, next) {
  requireUser(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access is required.' })
    next()
  })
}
const emailSchema = z.string().email().max(254)
const smtpHost = process.env.SMTP_HOST || ''
const smtpFrom = process.env.SMTP_FROM || ''
const smtpUser = process.env.SMTP_USER || ''
const smtpPass = process.env.SMTP_PASS || ''
const smtpPort = Number(process.env.SMTP_PORT || 587)
const smtpSecure = process.env.SMTP_SECURE === 'true'
const smtpHasConfiguration = Boolean(smtpHost || smtpFrom || smtpUser || smtpPass)
if (smtpHasConfiguration && (!smtpHost || !smtpFrom || Boolean(smtpUser) !== Boolean(smtpPass) || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
  throw new Error('SMTP configuration is incomplete. Set SMTP_HOST, SMTP_FROM, a valid SMTP_PORT, and both SMTP_USER/SMTP_PASS or neither.')
}
const mailTransport = smtpHasConfiguration ? nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  ...(smtpUser ? { auth: { user: smtpUser, pass: smtpPass } } : {}),
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
}) : null

const whatsAppToken = process.env.WHATSAPP_ACCESS_TOKEN || ''
const whatsAppPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || ''
const whatsAppApiVersion = process.env.WHATSAPP_GRAPH_API_VERSION || ''
const whatsAppHasConfiguration = Boolean(whatsAppToken || whatsAppPhoneId || whatsAppApiVersion)
if (whatsAppHasConfiguration && (!whatsAppToken || !whatsAppPhoneId || !/^v\d+\.\d+$/.test(whatsAppApiVersion))) {
  throw new Error('WhatsApp configuration is incomplete. Set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, and WHATSAPP_GRAPH_API_VERSION.')
}
const whatsAppLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE_CODE || 'en_US'
const whatsAppBookingTemplate = process.env.WHATSAPP_TEMPLATE_BOOKING_REQUEST || ''
const whatsAppEnquiryTemplate = process.env.WHATSAPP_TEMPLATE_ENQUIRY_RECEIVED || ''

async function sendEmailNotification(to, subject, text) {
  if (!mailTransport) return { status: 'not-configured' }
  try {
    await mailTransport.sendMail({ from: smtpFrom, to, subject, text })
    return { status: 'sent' }
  } catch (error) {
    console.error('Email notification failed:', error)
    return { status: 'failed' }
  }
}

async function sendWhatsAppTemplate(to, templateName, parameters) {
  if (!whatsAppHasConfiguration || !templateName) return { status: 'not-configured' }
  const phone = String(to || '').trim()
  if (!/^\+?[1-9]\d{6,14}$/.test(phone)) return { status: 'invalid-recipient' }
  try {
    const response = await fetch(`https://graph.facebook.com/${whatsAppApiVersion}/${whatsAppPhoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${whatsAppToken}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone.replace(/\D/g, ''),
        type: 'template',
        template: {
          name: templateName,
          language: { code: whatsAppLanguage },
          components: [{ type: 'body', parameters: parameters.map(text => ({ type: 'text', text: String(text || '') })) }],
        },
      }),
    })
    const body = await response.json().catch(() => ({}))
    if (!response.ok) {
      console.error('WhatsApp notification failed:', body.error?.message || response.statusText)
      return { status: 'failed' }
    }
    return { status: 'sent' }
  } catch (error) {
    console.error('WhatsApp notification failed:', error)
    return { status: 'failed' }
  }
}

async function notifyBooking(booking) {
  const customerText = `Hello ${booking.name}, we received booking request ${booking.reference} for ${booking.packageTitle}, departing ${booking.date}. A Safarnama advisor will confirm availability and final details with you.`
  const teamText = `New booking request ${booking.reference}\nTraveller: ${booking.name}\nEmail: ${booking.email}\nPhone: ${booking.phone}\nJourney: ${booking.packageTitle}\nDeparture: ${booking.date}\nTravellers: ${booking.travellers}\nTotal estimate: PKR ${booking.total}`
  const [customerEmail, teamEmail, whatsapp] = await Promise.all([
    sendEmailNotification(booking.email, `Booking request ${booking.reference} received`, customerText),
    process.env.NOTIFICATION_EMAIL ? sendEmailNotification(process.env.NOTIFICATION_EMAIL, `New booking request ${booking.reference}`, teamText) : Promise.resolve({ status: 'not-configured' }),
    booking.whatsappOptIn
      ? sendWhatsAppTemplate(booking.phone, whatsAppBookingTemplate, [booking.name, booking.reference, booking.packageTitle, booking.date, booking.total])
      : Promise.resolve({ status: 'not-opted-in' }),
  ])
  return { email: { customer: customerEmail, team: teamEmail }, whatsapp }
}

async function notifyEnquiry(enquiry) {
  const customerText = `Hello ${enquiry.name}, we received your Safarnama request ${enquiry.reference}. A travel advisor will follow up within one business day.`
  const teamText = `New ${enquiry.type} request ${enquiry.reference}\nName: ${enquiry.name}\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone || 'Not provided'}\nDestination: ${enquiry.destination || 'Not specified'}\nMessage: ${enquiry.message}`
  const [customerEmail, teamEmail, whatsapp] = await Promise.all([
    sendEmailNotification(enquiry.email, `Safarnama request ${enquiry.reference} received`, customerText),
    process.env.NOTIFICATION_EMAIL ? sendEmailNotification(process.env.NOTIFICATION_EMAIL, `New Safarnama request ${enquiry.reference}`, teamText) : Promise.resolve({ status: 'not-configured' }),
    enquiry.whatsappOptIn
      ? sendWhatsAppTemplate(enquiry.phone, whatsAppEnquiryTemplate, [enquiry.name, enquiry.reference, enquiry.destination || 'your trip'])
      : Promise.resolve({ status: 'not-opted-in' }),
  ])
  return { email: { customer: customerEmail, team: teamEmail }, whatsapp }
}

const paymentOptions = [
  {
    id: 'advisor',
    label: 'Arrange with travel advisor',
    details: [{ label: 'Next step', value: 'Our team will confirm availability and share payment instructions.' }],
  },
]
const bankName = (process.env.PAYMENT_BANK_NAME || '').trim()
const accountName = (process.env.PAYMENT_ACCOUNT_NAME || '').trim()
const bankAccount = (process.env.PAYMENT_ACCOUNT_NUMBER || '').trim()
const bankIban = (process.env.PAYMENT_IBAN || '').trim()
if (bankName && accountName && (bankAccount || bankIban)) {
  paymentOptions.push({
    id: 'bank-transfer',
    label: 'Bank transfer',
    details: [
      { label: 'Bank', value: bankName },
      { label: 'Account name', value: accountName },
      ...(bankAccount ? [{ label: 'Account number', value: bankAccount }] : []),
      ...(bankIban ? [{ label: 'IBAN', value: bankIban }] : []),
    ],
  })
}
const jazzCashNumber = (process.env.PAYMENT_JAZZCASH_NUMBER || '').trim()
if (jazzCashNumber && accountName) {
  paymentOptions.push({
    id: 'jazzcash',
    label: 'JazzCash',
    details: [
      { label: 'Account name', value: accountName },
      { label: 'JazzCash number', value: jazzCashNumber },
    ],
  })
}
const easypaisaNumber = (process.env.PAYMENT_EASYPAISA_NUMBER || '').trim()
if (easypaisaNumber && accountName) {
  paymentOptions.push({
    id: 'easypaisa',
    label: 'Easypaisa',
    details: [
      { label: 'Account name', value: accountName },
      { label: 'Easypaisa number', value: easypaisaNumber },
    ],
  })
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'Safarnama Tours API' }))
app.get('/api/packages', (_req, res) => res.json(db.prepare("SELECT slug,title,country,duration,price,type,image,rating FROM packages WHERE status = 'published' ORDER BY id").all()))
app.get('/api/destinations', (_req, res) => res.json(db.prepare('SELECT DISTINCT country FROM packages ORDER BY country').all().map(row => row.country)))
app.get('/api/payment-options', (_req, res) => res.json(paymentOptions))

app.post('/api/auth/register', (req, res) => {
  const parsed = z.object({ name: z.string().trim().min(2).max(100), email: emailSchema, password: z.string().min(8).max(100) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Check the details and try again.' })
  try {
    const result = db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)')
      .run(parsed.data.name, parsed.data.email.toLowerCase(), bcrypt.hashSync(parsed.data.password, 12))
    const user = db.prepare('SELECT id,name,email,role FROM users WHERE id = ?').get(result.lastInsertRowid)
    return res.status(201).json({ token: signToken(user), user })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ error: 'An account with that email already exists.' })
    console.error('Registration failed:', error)
    return res.status(500).json({ error: 'We could not create your account right now.' })
  }
})

app.post('/api/auth/login', (req, res) => {
  const parsed = z.object({ email: emailSchema, password: z.string().min(1).max(100) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email address and password.' })
  const account = db.prepare('SELECT id,name,email,password_hash,role FROM users WHERE email = ?').get(parsed.data.email.toLowerCase())
  if (!account || !bcrypt.compareSync(parsed.data.password, account.password_hash)) return res.status(401).json({ error: 'Email or password is incorrect.' })
  const user = { id: account.id, name: account.name, email: account.email, role: account.role }
  return res.json({ token: signToken(user), user })
})

app.post('/api/enquiries', async (req, res) => {
  const parsed = z.object({
    type: z.string().trim().min(1).max(40), name: z.string().trim().min(2).max(100),
    email: emailSchema, phone: z.string().trim().max(40).optional().default(''),
    destination: z.string().trim().max(160).optional().default(''),
    message: z.string().trim().max(4000).optional().default(''),
    whatsappOptIn: z.boolean().optional().default(false),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check the form.' })
  const reference = `ST-${randomBytes(3).toString('hex').toUpperCase()}`
  db.prepare('INSERT INTO enquiries (reference,type,name,email,phone,destination,message,whatsapp_opt_in) VALUES (?,?,?,?,?,?,?,?)')
    .run(reference, parsed.data.type, parsed.data.name, parsed.data.email.toLowerCase(), parsed.data.phone, parsed.data.destination, parsed.data.message, Number(parsed.data.whatsappOptIn))
  const notifications = await notifyEnquiry({ ...parsed.data, reference })
  res.status(201).json({ reference, notifications })
})

app.post('/api/newsletter', (req, res) => {
  const parsed = z.object({ email: emailSchema }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email address.' })
  try { db.prepare('INSERT INTO newsletter (email) VALUES (?)').run(parsed.data.email.toLowerCase()) }
  catch (error) {
    if (error.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
      console.error('Newsletter subscription failed:', error)
      return res.status(500).json({ error: 'We could not save your subscription.' })
    }
  }
  res.status(201).json({ subscribed: true })
})

app.post('/api/bookings', async (req, res) => {
  const parsed = z.object({
    packageSlug: z.string().min(1).max(160), date: z.string().min(1).max(30),
    name: z.string().trim().min(2).max(100), email: emailSchema,
    phone: z.string().trim().min(5).max(40), travellers: z.coerce.number().int().min(1).max(30),
    paymentMethod: z.string().trim().min(1).max(100),
    paymentReference: z.string().trim().max(120).optional().default(''),
    whatsappOptIn: z.boolean().optional().default(false),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check the booking details.' })
  const paymentOption = paymentOptions.find(option => option.id === parsed.data.paymentMethod)
  if (!paymentOption) return res.status(400).json({ error: 'Choose a currently available payment method.' })
  const tour = db.prepare("SELECT slug,title,price FROM packages WHERE slug = ? AND status = 'published'").get(parsed.data.packageSlug)
  if (!tour) return res.status(404).json({ error: 'That tour is no longer available. Please choose another journey.' })
  const reference = `ST${Date.now().toString(36).toUpperCase()}`
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '')
  let userId = null
  if (token) {
    try { userId = jwt.verify(token, jwtSecret).sub } catch { userId = null }
  }
  const total = tour.price * parsed.data.travellers
  const paymentStatus = parsed.data.paymentReference ? 'Pending verification' : 'Awaiting payment'
  db.prepare('INSERT INTO bookings (reference,user_id,package_slug,package_title,customer_name,email,phone,departure,travellers,payment_method,total,whatsapp_opt_in,payment_reference,payment_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(reference, userId, tour.slug, tour.title, parsed.data.name, parsed.data.email.toLowerCase(), parsed.data.phone, parsed.data.date, parsed.data.travellers, parsed.data.paymentMethod, total, Number(parsed.data.whatsappOptIn), parsed.data.paymentReference, paymentStatus)
  const notifications = await notifyBooking({ ...parsed.data, reference, packageTitle: tour.title, total })
  res.status(201).json({ reference, payment: { method: paymentOption, status: paymentStatus }, notifications })
})

app.get('/api/account/bookings', requireUser, (req, res) => {
  const rows = db.prepare('SELECT reference,package_title,status,departure AS date,total,payment_method,payment_reference,payment_status,created_at FROM bookings WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id)
  res.json(rows)
})

app.get('/api/account/profile', requireUser, (req, res) => {
  const profile = db.prepare("SELECT u.name,u.email,COALESCE(p.phone,'') AS phone,COALESCE(p.address,'') AS address FROM users u LEFT JOIN customer_profiles p ON p.user_id = u.id WHERE u.id = ?").get(req.user.id)
  res.json(profile)
})

app.put('/api/account/profile', requireUser, (req, res) => {
  const parsed = z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().max(40).optional().default(''),
    address: z.string().trim().max(300).optional().default(''),
  }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your profile details.' })
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(parsed.data.name, req.user.id)
  db.prepare(`INSERT INTO customer_profiles (user_id,phone,address) VALUES (?,?,?)
    ON CONFLICT(user_id) DO UPDATE SET phone = excluded.phone,address = excluded.address,updated_at = CURRENT_TIMESTAMP`)
    .run(req.user.id, parsed.data.phone, parsed.data.address)
  res.json({ name: parsed.data.name, email: req.user.email, phone: parsed.data.phone, address: parsed.data.address })
})

const moduleNames = new Set([
  'Destinations', 'Tour packages', 'Pricing & availability', 'Bookings', 'Payments & refunds',
  'Customers (CRM)', 'Enquiries & leads', 'Tour guides', 'Blog / CMS', 'Pages & banners',
  'Reviews', 'Coupons & offers', 'Visa tracking', 'Translations', 'Staff & roles', 'Reports',
  'Notifications & templates', 'Media library', 'Settings & activity log',
])
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const count = table => db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count
  const bookings = db.prepare('SELECT reference,customer_name,package_title,status,total,payment_method,payment_reference,payment_status FROM bookings ORDER BY created_at DESC LIMIT 10').all()
  const enquiries = db.prepare('SELECT id,reference,type,name,email,phone,destination,message,status,created_at FROM enquiries ORDER BY created_at DESC LIMIT 100').all()
  res.json({ counts: { bookings: count('bookings'), enquiries: count('enquiries'), customers: db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'").get().count }, bookings, enquiries })
})

app.patch('/api/admin/bookings/:reference', requireAdmin, (req, res) => {
  const parsed = z.object({ status: z.enum(['Pending', 'Confirmed', 'Cancelled', 'Completed']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Choose a valid booking status.' })
  const result = db.prepare('UPDATE bookings SET status = ? WHERE reference = ?').run(parsed.data.status, req.params.reference)
  if (!result.changes) return res.status(404).json({ error: 'Booking not found.' })
  res.json({ reference: req.params.reference, status: parsed.data.status })
})

app.patch('/api/admin/bookings/:reference/payment', requireAdmin, (req, res) => {
  const parsed = z.object({ paymentStatus: z.enum(['Awaiting payment', 'Pending verification', 'Verified', 'Rejected']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Choose a valid payment status.' })
  const result = db.prepare('UPDATE bookings SET payment_status = ? WHERE reference = ?').run(parsed.data.paymentStatus, req.params.reference)
  if (!result.changes) return res.status(404).json({ error: 'Booking not found.' })
  res.json({ reference: req.params.reference, paymentStatus: parsed.data.paymentStatus })
})

app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const parsed = z.object({ status: z.enum(['New', 'Contacted', 'Qualified', 'Closed']) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Choose a valid enquiry status.' })
  const result = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(parsed.data.status, Number(req.params.id))
  if (!result.changes) return res.status(404).json({ error: 'Enquiry not found.' })
  res.json({ id: Number(req.params.id), status: parsed.data.status })
})

app.get('/api/admin/modules/:module/items', requireAdmin, (req, res) => {
  const { module } = req.params
  if (!moduleNames.has(module)) return res.status(404).json({ error: 'Unknown admin module.' })
  const search = String(req.query.search || '').slice(0, 100)
  const rows = db.prepare('SELECT id,payload,created_at,updated_at FROM admin_records WHERE module = ? AND deleted_at IS NULL AND payload LIKE ? ORDER BY updated_at DESC LIMIT 200')
    .all(module, `%${search}%`)
  res.json(rows.map(row => ({ id: row.id, ...JSON.parse(row.payload), createdAt: row.created_at, updatedAt: row.updated_at })))
})

app.post('/api/admin/modules/:module/items', requireAdmin, (req, res) => {
  const { module } = req.params
  if (!moduleNames.has(module)) return res.status(404).json({ error: 'Unknown admin module.' })
  const parsed = z.record(z.string(), z.union([z.string().max(2000), z.number(), z.boolean(), z.null()])).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Module data must contain simple text or number fields.' })
  const result = db.prepare('INSERT INTO admin_records (module,payload) VALUES (?,?)').run(module, JSON.stringify(parsed.data))
  res.status(201).json({ id: Number(result.lastInsertRowid), ...parsed.data })
})

app.put('/api/admin/modules/:module/items/:id', requireAdmin, (req, res) => {
  const { module, id } = req.params
  if (!moduleNames.has(module)) return res.status(404).json({ error: 'Unknown admin module.' })
  const parsed = z.record(z.string(), z.union([z.string().max(2000), z.number(), z.boolean(), z.null()])).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Module data must contain simple text or number fields.' })
  const result = db.prepare('UPDATE admin_records SET payload = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND module = ? AND deleted_at IS NULL').run(JSON.stringify(parsed.data), Number(id), module)
  if (!result.changes) return res.status(404).json({ error: 'The record was not found.' })
  res.json({ id: Number(id), ...parsed.data })
})

app.delete('/api/admin/modules/:module/items/:id', requireAdmin, (req, res) => {
  const { module, id } = req.params
  if (!moduleNames.has(module)) return res.status(404).json({ error: 'Unknown admin module.' })
  const result = db.prepare('UPDATE admin_records SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND module = ? AND deleted_at IS NULL').run(Number(id), module)
  if (!result.changes) return res.status(404).json({ error: 'The record was not found.' })
  res.status(204).end()
})

app.get('/api/admin/modules/:module/export.csv', requireAdmin, (req, res) => {
  const { module } = req.params
  if (!moduleNames.has(module)) return res.status(404).json({ error: 'Unknown admin module.' })
  const records = module === 'Enquiries & leads'
    ? db.prepare('SELECT reference,type,name,email,phone,destination,message,status,created_at AS createdAt FROM enquiries ORDER BY id').all()
    : db.prepare('SELECT id,payload,created_at,updated_at FROM admin_records WHERE module = ? AND deleted_at IS NULL ORDER BY id')
      .all(module).map(row => ({ id: row.id, ...JSON.parse(row.payload), createdAt: row.created_at, updatedAt: row.updated_at }))
  const keys = [...new Set(records.flatMap(row => Object.keys(row)))]
  const escape = value => `"${String(value ?? '').replaceAll('"', '""')}"`
  const csv = [keys.map(escape).join(','), ...records.map(row => keys.map(key => escape(row[key])).join(','))].join('\r\n')
  res.type('text/csv').attachment(`${module.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}.csv`).send(csv)
})

const port = Number(process.env.API_PORT || 3001)
app.listen(port, '127.0.0.1', () => {
  console.log(`Safarnama API running at http://127.0.0.1:${port}`)
  if (!process.env.ADMIN_PASSWORD) console.log(`Demo admin: ${adminEmail} / ${adminPassword}`)
})
