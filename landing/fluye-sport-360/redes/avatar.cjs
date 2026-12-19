// Genera la foto de perfil del canal (640x640). WhatsApp la recorta en círculo:
// todo el contenido queda dentro del círculo central.
// Uso: node redes/avatar.cjs  (desde landing/fluye-sport-360). Requiere Playwright.
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')

const LADO = 640
const fuente = (nombre) => fs.readFileSync(path.join(__dirname, 'fuentes', `${nombre}.woff2`)).toString('base64')

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Outfit'; font-weight: 100 900; src: url(data:font/woff2;base64,${fuente('Outfit')}) format('woff2'); }
* { margin: 0; box-sizing: border-box; }
body { width: ${LADO}px; height: ${LADO}px; background: #0a0a0a; display: grid; place-items: center; overflow: hidden; position: relative;
  font-family: 'Outfit', sans-serif; }
body::after { content: ''; position: absolute; width: 520px; height: 520px; right: -200px; top: -200px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255,107,0,.28), transparent); }
.aro { width: 500px; height: 500px; border-radius: 50%; border: 10px solid #2563eb; display: grid; place-items: center; text-align: center;
  box-shadow: 0 0 80px rgba(37,99,235,.35); position: relative; z-index: 1; }
.fluye { font-weight: 800; font-size: 132px; color: #fff; letter-spacing: -.03em; line-height: .9; }
.sport { font-weight: 800; font-size: 62px; color: #ff6b00; letter-spacing: .02em; line-height: 1; margin-top: 14px; }
</style></head><body><div class="aro"><div><div class="fluye">FLUYE</div><div class="sport">SPORT 360</div></div></div></body></html>`

async function main() {
  const navegador = await chromium.launch()
  try {
    const pagina = await navegador.newPage({ viewport: { width: LADO, height: LADO } })
    await pagina.setContent(html, { waitUntil: 'load' })
    await pagina.evaluate(() => document.fonts.ready)
    await pagina.screenshot({ path: path.join(__dirname, 'perfil-canal.png') })
    console.log('listo perfil-canal.png')
  } finally {
    await navegador.close()
  }
}

main().catch((error) => { console.error(error); process.exit(1) })
