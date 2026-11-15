// Hands the browser a one-time signed URL to upload ONE image into the 'captures' bucket.
//
// The bucket has no public upload rule (see recall-setup.sql), so this is the only way
// in — and it checks your APP_PASSCODE first. The server picks a random file name, so
// nobody can guess the address of an image you saved.
//
// POST /api/upload { ext: 'png' } → { path, token, publicUrl }
// The page then calls supabase.storage.from('captures').uploadToSignedUrl(path, token, file)
// and sends publicUrl to /api/capture as image_url.

import { randomUUID, timingSafeEqual } from 'node:crypto'

const SUPABASE_URL = process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY
const IMAGE_TYPES = ['png', 'jpg', 'jpeg', 'gif', 'webp']

// The page sends your passcode in an x-app-passcode header. Wrong or missing → 401.
// If APP_PASSCODE isn't set (or is too short), refuse everyone instead of running open.
function checkPasscode(req, res) {
  const expected = process.env.APP_PASSCODE || ''
  if (expected.length < 12) {
    res.status(500).json({ error: 'APP_PASSCODE is missing or shorter than 12 characters. Set it in .env.local (local) and in Vercel env vars (live).' })
    return false
  }
  const given = Buffer.from(String(req.headers['x-app-passcode'] || ''))
  const want = Buffer.from(expected)
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    res.status(401).json({ error: 'Wrong or missing passcode' })
    return false
  }
  return true
}

// Vercel parses JSON bodies for us; the local dev server (local.js) does not.
async function readJson(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body
  let raw = ''
  for await (const chunk of req) raw += chunk
  return raw ? JSON.parse(raw) : {}
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-app-passcode')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (!checkPasscode(req, res)) return

  try {
    const body = await readJson(req)
    const ext = String(body.ext || 'png').toLowerCase()
    if (!IMAGE_TYPES.includes(ext)) {
      return res.status(400).json({ error: `Images only (${IMAGE_TYPES.join(', ')})` })
    }

    const path = `${randomUUID()}.${ext}`
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/upload/sign/captures/${path}`, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: '{}',
    })
    const data = await r.json()
    if (!r.ok) throw new Error(data.message || data.error || 'Could not create an upload URL')

    // Supabase returns { url: '/object/upload/sign/captures/<path>?token=...' }
    const token = new URL(data.url, 'http://localhost').searchParams.get('token')
    if (!token) throw new Error('Supabase returned no upload token')

    return res.status(200).json({
      path,
      token,
      publicUrl: `${SUPABASE_URL}/storage/v1/object/public/captures/${path}`,
    })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
