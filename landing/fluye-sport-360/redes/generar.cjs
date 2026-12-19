// Genera las imágenes para redes de los informes (carrusel 1080x1350 e historia 1080x1920).
// Uso: node redes/generar.cjs  (desde landing/fluye-sport-360). Requiere Playwright.
const { chromium } = require('playwright')
const path = require('path')
const fs = require('fs')
const piezas = require('./piezas.cjs')

// Fuentes locales (OFL, de Google Fonts): el navegador de prueba no siempre puede descargarlas.
const fuente = (nombre) => fs.readFileSync(path.join(__dirname, 'fuentes', `${nombre}.woff2`)).toString('base64')
const FUENTES = ['Outfit', 'Manrope'].map((nombre) =>
  `@font-face { font-family: '${nombre}'; font-weight: 100 900; src: url(data:font/woff2;base64,${fuente(nombre)}) format('woff2'); }`).join('\n')

const ESTILOS = `
* { box-sizing: border-box; margin: 0; }
body { width: var(--w); height: var(--h); background: #0a0a0a; color: #fff; font-family: 'Manrope', sans-serif;
  display: flex; flex-direction: column; padding: 80px 88px 72px; position: relative; overflow: hidden; }
body::before { content: ''; position: absolute; inset: 0; opacity: .07; pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
body::after { content: ''; position: absolute; width: 900px; height: 900px; right: -420px; top: -420px; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255,107,0,.22), transparent); pointer-events: none; }
.marca { font: 800 34px 'Outfit'; letter-spacing: -.02em; }
.marca span { color: #ff6b00; }
.etiqueta { margin-top: 48px; text-transform: uppercase; letter-spacing: .16em; font-size: 26px; color: #60a5fa; font-weight: 700; }
h1 { font: 800 86px/1 'Outfit'; letter-spacing: -.03em; margin-top: 24px; }
h1 em { font-style: normal; color: #ff6b00; display: block; }
.bajada { font-size: 36px; line-height: 1.4; color: #d4d4d4; margin-top: 36px; }
.leyenda { display: flex; gap: 36px; font-size: 28px; font-weight: 700; margin-top: 28px; }
.rojo { color: #ff6b00; } .azul { color: #60a5fa; }
.tarjeta { margin-top: 32px; background: linear-gradient(160deg,#1d1d1d,#181818); border: 2px solid #2a2a2a; border-radius: 32px; padding: 44px 48px;
  box-shadow: 0 60px 120px -60px rgba(37,99,235,.55); }
.fila { display: flex; justify-content: space-between; align-items: baseline; gap: 24px; padding: 18px 0; border-bottom: 2px solid #2a2a2a; }
.fila:first-child { padding-top: 0; } .fila:last-child { border-bottom: 0; padding-bottom: 0; }
.fila dt { font-size: 30px; color: #a3a3a3; }
.fila dd { display: flex; gap: 36px; font: 800 54px 'Outfit'; white-space: nowrap; }
.lectura { margin-top: 30px; padding: 26px 34px; border-left: 6px solid #2563eb; background: rgba(37,99,235,.1); border-radius: 0 20px 20px 0;
  font-size: 32px; line-height: 1.45; }
.lectura b { color: #60a5fa; display: block; font-size: 26px; margin-bottom: 8px; }
.grande { font: 800 220px/0.9 'Outfit'; letter-spacing: -.04em; margin-top: 40px; }
.cta { margin-top: auto; }
.boton { display: inline-block; margin-top: 36px; background: #ff6b00; color: #0a0a0a; font-weight: 800; font-size: 36px; padding: 28px 48px; border-radius: 999px; }
.pie { margin-top: auto; padding-top: 36px; display: flex; justify-content: space-between; align-items: flex-end; gap: 32px;
  font-size: 22px; color: #8a8a8a; line-height: 1.4; }
.pie .num { font: 700 26px 'Outfit'; color: #fff; white-space: nowrap; }
.cta + .pie { margin-top: 40px; }
body.historia { padding: 120px 88px 110px; }
.historia .etiqueta { margin-top: auto; font-size: 30px; }
.historia h1 { font-size: 118px; }
.historia .fila dt { font-size: 34px; }
.historia .fila dd { font-size: 64px; }
.historia .fila { padding: 30px 0; }
.historia .cta { margin-top: 90px; }
.historia .bajada { font-size: 40px; }
.historia .boton { font-size: 42px; padding: 32px 56px; }
.historia .pie { margin-top: auto; font-size: 24px; }
`

function fila([etiqueta, a, b]) {
  const izquierda = a == null ? '' : `<b class="rojo">${a}</b>`
  const derecha = b == null ? '' : `<b class="azul">${b}</b>`
  return `<div class="fila"><dt>${etiqueta}</dt><dd>${izquierda}${derecha}</dd></div>`
}

function html(pieza, ancho, alto) {
  const p = pieza
  const partes = [
    `<p class="marca">FLUYE <span>SPORT 360</span></p>`,
    p.etiqueta && `<p class="etiqueta">${p.etiqueta}</p>`,
    p.titulo && `<h1>${p.titulo}</h1>`,
    p.grande && `<p class="grande">${p.grande}</p>`,
    p.bajada && `<p class="bajada">${p.bajada}</p>`,
    p.leyenda && `<p class="leyenda">${p.leyenda}</p>`,
    p.filas && `<dl class="tarjeta">${p.filas.map(fila).join('')}</dl>`,
    p.lectura && `<p class="lectura"><b>Lectura</b>${p.lectura}</p>`,
    p.cta && `<div class="cta"><p class="bajada">${p.cta}</p><span class="boton">${p.boton}</span></div>`,
    `<div class="pie"><span>${p.fuente}</span><span class="num">${p.numero ?? ''}</span></div>`,
  ]
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><style>${FUENTES}:root{--w:${ancho}px;--h:${alto}px}${ESTILOS}</style></head><body class="${p.formato ?? ''}">${partes.filter(Boolean).join('')}</body></html>`
}

;(async () => {
  const navegador = await chromium.launch()
  for (const pieza of piezas) {
    const [ancho, alto] = pieza.formato === 'historia' ? [1080, 1920] : [1080, 1350]
    const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } })
    await pagina.setContent(html(pieza, ancho, alto), { waitUntil: 'load' })
    await pagina.evaluate(() => document.fonts.ready)
    const desborde = await pagina.evaluate(() => document.body.scrollHeight > innerHeight)
    if (desborde) console.warn(`AVISO: ${pieza.archivo} se sale del alto`)
    await pagina.screenshot({ path: path.join(__dirname, pieza.archivo) })
    await pagina.close()
    console.log('listo', pieza.archivo)
  }
  await navegador.close()
})()
