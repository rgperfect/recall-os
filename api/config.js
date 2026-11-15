// Returns the public Supabase config to the browser.
// The anon key is designed to be public — Supabase's security model relies on RLS, not key secrecy.
// recall-setup.sql turns RLS ON with no policies, so this key can't read or write a single
// note. The page only uses it to upload an image with a signed URL from api/upload.js.
// The service key never leaves the server (see api/notes.js, api/capture.js, api/ask.js etc.).

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()

  res.json({
    supabaseUrl:     process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  })
}
