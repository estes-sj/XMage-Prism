/** Passes a page load on to the server, and answers with the down page when the server does not. */
export default {
  async fetch(req, env) {
    try {
      // a switched-off machine never refuses the connection, so do not wait for Cloudflare's own, longer limit
      const res = await fetch(req, { signal: AbortSignal.timeout(8000) })
      // 502-504: nginx is up, the gateway is not. 520-530: Cloudflare cannot reach nginx
      if (res.status < 502) return res
    } catch {
      // no answer at all: the same down page
    }
    const page = await env.ASSETS.fetch(new URL('/down/', req.url))
    return new Response(page.body, {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '60' },
    })
  },
}
