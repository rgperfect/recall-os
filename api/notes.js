// Your notes, through your own server.
//
// The notes table is locked (RLS on, no browser access — see recall-setup.sql), so the
// page never talks to the table directly. It reads and saves notes here instead. This
// route holds the secret service key, and it checks your APP_PASSCODE before anything.
//
// GET  /api/notes  → every note, newest first
// POST /api/notes  { type, content, source_url?, source_author? } → saves a raw note
//                  (Session 1. In Session 2 the capture bar moves to /api/capture.)

import { timingSafeEqual } from 'node:crypto'

const SUPABASE_URL = process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY

const sbHeaders = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json',
}

// Every column except `embedding` — 1536 numbers per note the page never shows.
const COLUMNS = 'id,type,title,content,summary,source_url,source_author,image_url,tags,created_at,due_at'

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
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-app-passcode')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (!checkPasscode(req, res)) return

  try {
    if (req.method === 'GET') {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/notes?select=${COLUMNS}&order=created_at.desc`, {
        headers: sbHeaders,
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.message || 'Could not load notes')
      return res.status(200).json(data)
    }

    if (req.method === 'POST') {
      const body = await readJson(req)
      const { type, content } = body
      if (!['thought', 'link', 'quote'].includes(type)) {
        return res.status(400).json({ error: `Unknown type: ${type}` })
      }
      if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({ error: 'content is required' })
      }

      const r = await fetch(`${SUPABASE_URL}/rest/v1/notes?select=${COLUMNS}`, {
        method: 'POST',
        headers: { ...sbHeaders, Prefer: 'return=representation' },
        body: JSON.stringify({
          type,
          content,
          source_url: type === 'link' ? body.source_url || content : null,
          source_author: type === 'quote' ? body.source_author || null : null,
        }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.message || 'Could not save the note')
      return res.status(200).json(Array.isArray(data) ? data[0] : data)
    }

    return res.status(405).json({ error: 'Use GET or POST' })
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
