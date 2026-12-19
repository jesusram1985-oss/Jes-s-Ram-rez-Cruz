import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const CANAL = 'https://whatsapp.com/channel/0029VbE5cXbH5JLy2SQH2F3k'
const PAGINAS = ['index.html', 'informe-final-2026-ii.html', 'informe-superliga-2027.html']

for (const pagina of PAGINAS) {
  test(`${pagina} enlaza al canal de WhatsApp en una pestaña nueva y segura`, () => {
    const html = readFileSync(new URL(pagina, import.meta.url), 'utf8')
    const enlaces = html.match(/<a [^>]*href="https:\/\/whatsapp\.com\/channel\/[^"]*"[^>]*>/g) ?? []
    assert.ok(enlaces.length > 0, 'no hay enlace al canal')
    for (const enlace of enlaces) {
      assert.ok(enlace.includes(`href="${CANAL}"`), `enlace distinto al canal oficial: ${enlace}`)
      assert.ok(enlace.includes('target="_blank"') && enlace.includes('rel="noopener"'), `falta target o rel: ${enlace}`)
    }
  })
}
