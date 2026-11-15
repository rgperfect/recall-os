// Local dev server — reads .env.local and serves the dashboard at http://localhost:3000
// Run with: npm run dev
//
// Routes /api/<name> to the matching Vercel function in ./api/<name>.js so the
// full capture pipeline (and any other serverless function) works locally —
// not just /api/config. Everything else serves index.html.

import { createServer } from 'http'
import { readFileSync } from 'fs'
import { parse } from 'url'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const PORT = process.env.PORT || 3000

// Adapt Node's bare http response to the Vercel handler interface
// (handlers call res.status(code).json(obj) / res.status(code).end()).
function asVercelRes(res) {
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (obj) => {
    if (!res.headersSent && !res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json')
    }
    res.end(JSON.stringify(obj))
    return res
  }
  return res
}

createServer(async (req, res) => {
  const { pathname } = parse(req.url)

  res.setHeader('Access-Control-Allow-Origin', '*')

  // /api/* → the serverless function file of the same name.
  if (pathname.startsWith('/api/')) {
    // Strip the prefix and sanitize to a bare module name (no path traversal).
    const name = pathname.slice('/api/'.length).replace(/[^a-zA-Z0-9_-]/g, '')
    try {
      const mod = await import(`./api/${name}.js`)
      return mod.default(req, asVercelRes(res))
    } catch (err) {
      console.error(`[api/${name}]`, err) // full stack in the terminal, not just the browser
      res.statusCode = err.code === 'ERR_MODULE_NOT_FOUND' ? 404 : 500
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify({ error: err.message }))
    }
  }

  res.writeHead(200, { 'Content-Type': 'text/html' })
  res.end(readFileSync('./index.html'))
}).listen(PORT, () => {
  console.log(`Recall OS → http://localhost:${PORT}`)
})
