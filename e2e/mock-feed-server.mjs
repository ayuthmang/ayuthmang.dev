/**
 * Stands in for the rss2json API during the end-to-end tests.
 *
 * The site fetches the Medium feed on the server (at build time and again for
 * addresses that were not prerendered), so intercepting requests in the
 * browser would not reach it. `playwright.config.ts` starts this server and
 * points `MEDIUM_FEED_URL` at it.
 */
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'

const port = Number(process.env.MOCK_FEED_PORT ?? 4010)
const fixture = new URL('./fixtures/medium-feed.json', import.meta.url)

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://127.0.0.1')

  if (pathname === '/health') {
    response.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok')
    return
  }

  if (pathname === '/feed') {
    // Read on every request, so editing the fixture needs no restart.
    const body = await readFile(fixture)
    response
      .writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
      .end(body)
    return
  }

  response.writeHead(404, { 'Content-Type': 'text/plain' }).end('not found')
})

server.listen(port, '127.0.0.1', () => {
  console.log(`[mock-feed] listening on http://127.0.0.1:${port}`)
})
