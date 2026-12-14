import { readFileSync, writeFileSync } from 'node:fs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
let html = read('index.html')
html = html
  .replace(/<link rel="stylesheet"[^>]+href="\.\/([^"]+)"[^>]*>/, (_, path) => {
    const css = read(path).replace(/url\(\.\/([^.]+\.(woff2?))\)/g, (_, name, format) => {
      const data = readFileSync('dist/assets/' + name).toString('base64')
      return 'url(data:font/' + format + ';base64,' + data + ')'
    })
    return '<style>' + css + '</style>'
  })
  .replace(
    /<script type="module"[^>]+src="\.\/([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' + read(path).replaceAll('</script', '<\\/script') + '</script>',
  )
if (html.includes('src="./assets/') || html.includes('href="./assets/') || !html.includes('data:font/'))
  throw Error('Missing local assets')
writeFileSync('Bandar.html', html + '\n<!--\n' + read('NOTICES.txt').replaceAll('--', '—') + '\n-->')
