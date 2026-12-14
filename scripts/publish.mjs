import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
const tag = process.env.GITHUB_REF_NAME
if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error('Expected vX.Y.Z')
const dir = '_site/' + tag
if (!fs.existsSync(dir)) {
  fs.cpSync('dist', dir, { recursive: true })
  fs.copyFileSync('screenshot.jpg', dir + '/screenshot.jpg')
}
fs.copyFileSync(
  'dist/assets/' +
    fs.readdirSync('dist/assets').find((n) => n.startsWith('vazirmatn-arabic') && n.endsWith('.woff2')),
  '_site/font.woff2',
)
const versions = fs
  .readdirSync('_site')
  .filter((x) => /^v\d+\.\d+\.\d+$/.test(x))
  .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))
fs.copyFileSync('_site/' + versions[0] + '/screenshot.jpg', '_site/screenshot.jpg')
fs.writeFileSync(
  '_site/index.html',
  fs
    .readFileSync('scripts/home.html', 'utf8')
    .replaceAll('LATEST', versions[0])
    .replace('VERSIONS', versions.map((v) => '<a href="./' + v + '/">' + v + '</a>').join(' ')),
)
execFileSync('git', ['-C', '_site', 'add', '--all'])
