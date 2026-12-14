import http from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const port = Number(process.env.PORT ?? 4196)
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
}
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost').pathname
    if (url === '/favicon.ico') {
      res.writeHead(204)
      return res.end()
    }
    const file =
      url === '/'
        ? 'dist/index.html'
        : url === '/Bandar.html'
          ? 'Bandar.html'
          : /^\/(?:assets\/[\w.-]+|NOTICES.txt)$/.test(url)
            ? 'dist' + url
            : null
    try {
      if (!file) throw Error()
      const buf = await readFile(path.join(root, file))
      res.writeHead(200, {
        'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      res.end(buf)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  .listen(port, '127.0.0.1', () => console.log('BANDAR running at http://127.0.0.1:' + port + '/'))
