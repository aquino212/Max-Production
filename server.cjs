const http = require('node:http')
const { URL } = require('node:url')

const PORT = 3001
const ALLOWED_ORIGINS = new Set(['http://localhost:5173', 'http://127.0.0.1:5173'])

function responder(req, res, status, payload) {
  const origin = req.headers.origin || ''
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'http://localhost:5173',
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(payload))
}

function decodeXml(value = '') {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .trim()
}

function tag(item, name) {
  const re = new RegExp(`<${name}(?:\s[^>]*)?>([\s\S]*?)<\/${name}>`, 'i')
  return decodeXml(item.match(re)?.[1] || '')
}

function parseRss(xml, collectedAt) {
  const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) || []
  return items.slice(0, 20).map((item, index) => {
    const sourceMatch = item.match(/<source\s+url=["']([^"']+)["'][^>]*>([\s\S]*?)<\/source>/i)
    const title = tag(item, 'title')
    const link = tag(item, 'link')
    const pubDate = tag(item, 'pubDate')
    const sourceName = sourceMatch ? decodeXml(sourceMatch[2]) : 'Google News (agregador)'
    const sourceUrl = sourceMatch ? decodeXml(sourceMatch[1]) : ''
    return {
      id: `${index}-${Buffer.from(link || title).toString('base64url').slice(0, 24)}`,
      title: title || 'Resultado sem título',
      price: null,
      currency: 'BRL',
      permalink: link,
      thumbnail: '',
      condition: '',
      sellerName: '',
      categoryId: '',
      collectedAt,
      publishedAt: pubDate || null,
      source: sourceName,
      sourceUrl,
    }
  }).filter(item => item.title && item.permalink)
}

async function fetchFeed(query) {
  const feedUrl = new URL('https://news.google.com/rss/search')
  feedUrl.searchParams.set('q', query)
  feedUrl.searchParams.set('hl', 'pt-BR')
  feedUrl.searchParams.set('gl', 'BR')
  feedUrl.searchParams.set('ceid', 'BR:pt-419')
  const response = await fetch(feedUrl, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': 'MaxProductionMarketRadar/1.1' },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(`A fonte de notícias respondeu com status ${response.status}.`)
  return response.text()
}

const servidor = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': req.headers.origin && ALLOWED_ORIGINS.has(req.headers.origin) ? req.headers.origin : 'http://localhost:5173',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    return res.end()
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  if (url.pathname === '/api/health') {
    return responder(req, res, 200, { ok: true, service: 'Max Production Public Sources API', sources: ['Google News RSS'] })
  }
  if (url.pathname !== '/api/market-search' || req.method !== 'GET') {
    return responder(req, res, 404, { error: 'Endpoint não encontrado.' })
  }

  const query = (url.searchParams.get('q') || '').trim()
  if (query.length < 2) return responder(req, res, 400, { error: 'Digite pelo menos 2 caracteres para pesquisar.' })

  try {
    const collectedAt = new Date().toISOString()
    const xml = await fetchFeed(query)
    const results = parseRss(xml, collectedAt)
    return responder(req, res, 200, {
      query,
      source: 'Google News RSS',
      sourceUrl: 'https://news.google.com/',
      collectedAt,
      resultCount: results.length,
      results,
      note: 'Resultados de notícias e tendências públicas. Esta fonte não fornece preços de anúncios nem vendas confirmadas. A data de coleta é o momento desta consulta; a data de publicação aparece separadamente quando disponível.',
    })
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
    return responder(req, res, 502, {
      error: timedOut ? 'A consulta online demorou demais. Tente novamente.' : (error?.message || 'Não foi possível consultar a fonte pública.'),
      source: 'Google News RSS',
    })
  }
})

servidor.listen(PORT, '127.0.0.1', () => {
  console.log(`Max Production Public Sources API ativa em http://localhost:${PORT}`)
  console.log('Teste: http://localhost:3001/api/health')
  console.log('Busca de notícias: http://localhost:3001/api/market-search?q=creatina')
})
