import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
const expected = {
  'logo-source.jpg': '6b9ffd17668b31d8e060fca4e5c1cb8ae7aa7c59862438087516ad36bd3a56d3',
  'logo.png': '250b08aadb3c2036b7a650c6cb64be5fe70a3e28cd20f6f87bedad417b3223f4',
  'logo-header.png': '792918141eae7eb8a476cc1f5daf2ade0d62fba9d08ac8a85f9cc2fdebca36f0',
  'favicon-32x32.png': '59c2dd03084f6d3e363f5159229fe88acf69992ca16c3636ca637157459bda8c',
  'favicon-16x16.png': '6d1b78c59ba8fb41015af8adc004ba1d32300eb7d06299ee720e7d2430fa5218',
  'apple-touch-icon.png': '4e7c890f2596cde7308fe1b1dc0925e5e826516f7513537e99e623a319ceda90',
  'og-image.png': '81081708cfcf989da61341a2436144bfa395d8ee9aa6fecd03cbded088e5b20b',
}
function hash(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') }
for (const [name, digest] of Object.entries(expected)) {
  const src = path.resolve('public', name), out = path.resolve('dist', name)
  assert(fs.existsSync(src) && fs.existsSync(out), `Brand asset ${name} must exist in source and build`)
  assert.equal(hash(src), digest, `Source ${name} checksum changed`)
  assert.equal(hash(out), digest, `Built ${name} checksum changed`)
}
const navbar = fs.readFileSync(path.resolve('src/components/layout/Navbar.astro'), 'utf8')
const footerSource = fs.readFileSync(path.resolve('src/components/layout/Footer.astro'), 'utf8')
assert(!navbar.includes('grayscale(') && !footerSource.includes('grayscale('), 'Original logo colours must be preserved')
assert(fs.readFileSync(path.resolve('dist/index.html'), 'utf8').includes('logo-header.png'), 'Header must keep the supplied Agletras logo')
console.log('✓ Original Agletras logo and brand assets are unchanged.')
