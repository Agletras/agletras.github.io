import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const EXPECTED_ASSETS = {
  'logo-source.jpg': '6b9ffd17668b31d8e060fca4e5c1cb8ae7aa7c59862438087516ad36bd3a56d3',
  'logo.png': '250b08aadb3c2036b7a650c6cb64be5fe70a3e28cd20f6f87bedad417b3223f4',
  'logo-header.png': '792918141eae7eb8a476cc1f5daf2ade0d62fba9d08ac8a85f9cc2fdebca36f0',
  'favicon-32x32.png': '59c2dd03084f6d3e363f5159229fe88acf69992ca16c3636ca637157459bda8c',
  'favicon-16x16.png': '6d1b78c59ba8fb41015af8adc004ba1d32300eb7d06299ee720e7d2430fa5218',
  'apple-touch-icon.png': '4e7c890f2596cde7308fe1b1dc0925e5e826516f7513537e99e623a319ceda90',
  'og-image.png': '81081708cfcf989da61341a2436144bfa395d8ee9aa6fecd03cbded088e5b20b',
}

function hashFile(filePath) {
  const buffer = fs.readFileSync(filePath)
  return crypto.createHash('sha256').update(buffer).digest('hex').toLowerCase()
}

console.log('Testing authentic Agletras logo and brand derivative checksum integrity...')

for (const [assetName, expectedHash] of Object.entries(EXPECTED_ASSETS)) {
  const publicAsset = path.resolve(process.cwd(), 'public', assetName)
  const distAsset = path.resolve(process.cwd(), 'dist', assetName)

  assert(fs.existsSync(publicAsset), `public/${assetName} must exist`)
  assert(fs.existsSync(distAsset), `dist/${assetName} must exist`)

  const publicHash = hashFile(publicAsset)
  const distHash = hashFile(distAsset)

  console.log(`${assetName.padEnd(22)} public=${publicHash.slice(0, 12)}... dist=${distHash.slice(0, 12)}...`)
  assert.strictEqual(publicHash, expectedHash, `public/${assetName} hash must match authoritative asset truth`)
  assert.strictEqual(distHash, expectedHash, `dist/${assetName} hash must match authoritative asset truth`)
}

// Verify header and footer preserve original colors without grayscale CSS filter distortion
const navbarSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/layout/Navbar.astro'), 'utf8')
const footerSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/layout/Footer.astro'), 'utf8')
assert(!navbarSrc.includes('grayscale('), 'Navbar.astro must preserve authentic logo colors (no grayscale filter)')
assert(!footerSrc.includes('grayscale('), 'Footer.astro must preserve authentic logo colors (no grayscale filter)')

const OFFICIAL_INSTAGRAM_URL = 'https://www.instagram.com/agletras.auto/'

// Verify every rendered HTML page includes the approved official Instagram link in footer, and zero outdated agletras.ai URLs
const htmlPages = [
  'index.html',
  'intelligence/index.html',
  'human-led/index.html',
  'capabilities/index.html',
  'workflow/index.html',
  'about/index.html',
  'contact/index.html',
  'privacy/index.html',
  'terms/index.html',
  '404.html',
]

for (const relPage of htmlPages) {
  const fullPath = path.resolve(process.cwd(), 'dist', relPage)
  if (fs.existsSync(fullPath)) {
    const html = fs.readFileSync(fullPath, 'utf8')
    assert(!html.includes('instagram.com/agletras.ai'), `${relPage} must NOT contain outdated instagram.com/agletras.ai URL`)
    assert(
      html.includes(`href="${OFFICIAL_INSTAGRAM_URL}"`),
      `${relPage} must include the official Instagram URL (${OFFICIAL_INSTAGRAM_URL})`
    )
    assert(
      html.includes('icon-instagram') && html.includes('aria-label="Agletras on Instagram"'),
      `${relPage} footer must preserve monochrome Instagram icon and accessibility label`
    )
  }
}

console.log('✓ Authentic Agletras logo, derivatives, color fidelity, and official Instagram social links verified.')
