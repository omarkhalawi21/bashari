// Renders the home-screen icons from the wordmark with the real fonts.
// Usage: node scripts/make-icons.cjs
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.resolve(__dirname, '../node_modules/@fontsource-variable', f)).toString('base64')
const A = font('noto-sans-arabic/files/noto-sans-arabic-arabic-wght-normal.woff2')
const B = 'data:font/woff2;base64,' + fs.readFileSync(path.resolve(__dirname, '../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2')).toString('base64')
const out = path.resolve(__dirname, '../public/icons')
const html = (size, pad) => `<!doctype html><html><head><style>
@font-face{font-family:A;src:url(${A});font-weight:100 900}
@font-face{font-family:B;src:url(${B});font-weight:100 900;font-stretch:62% 125%}
html,body{margin:0;width:${size}px;height:${size}px;background:#BA2A29;display:flex;align-items:center;justify-content:center;flex-direction:column}
.a{font-family:A;font-weight:900;color:#FAFBED;font-size:${size * (pad ? 0.2 : 0.26)}px;line-height:1}
.b{font-family:B;font-weight:900;font-stretch:125%;color:#FAFBED;opacity:.8;letter-spacing:.14em;font-size:${size * (pad ? 0.04 : 0.055)}px;margin-top:${size * 0.04}px}
</style></head><body><div class="a">حصاد</div><div class="b">HASSAD</div></body></html>`
;(async () => {
  const b = await chromium.launch()
  for (const [name, size, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-512-maskable', 512, 1], ['apple-touch-icon', 180, 0]]) {
    const p = await b.newPage({ viewport: { width: size, height: size } })
    await p.setContent(html(size, pad), { waitUntil: 'networkidle' })
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: `${out}/${name}.png` })
    await p.close()
  }
  await b.close()
  console.log('icons written to', out)
})()
