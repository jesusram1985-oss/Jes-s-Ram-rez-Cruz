import { test } from 'node:test'
import assert from 'node:assert/strict'
import { prepararRegistro, rutaDelRegistro, aFilaDeHoja, TAMANO_MAXIMO } from './recepcion.js'

const ORIGEN = 'https://fluye-sport-360.vercel.app'
const cuerpo = (extra = {}) =>
  JSON.stringify({
    nombre: 'Ana Pérez',
    correo: 'Ana@Ejemplo.com',
    whatsapp: '+57 300 123 4567',
    equipo: 'Atlético Nacional',
    precio: '14900',
    consentimiento: true,
    origen: 'instagram',
    ...extra,
  })
const ahora = new Date('2026-12-18T15:00:00Z')

test('acepta un registro válido enviado desde la misma página', () => {
  const r = prepararRegistro({ texto: cuerpo(), origen: ORIGEN, urlPedido: `${ORIGEN}/api/registro`, ahora })
  assert.equal(r.estado, 201)
  assert.equal(r.registro.correo, 'ana@ejemplo.com')
  assert.equal(r.registro.origen, 'instagram')
  assert.equal(r.registro.fecha, '2026-12-18T15:00:00.000Z')
  assert.equal(r.registro.consentimiento, true)
})

test('rechaza pedidos sin Origin o desde otro sitio', () => {
  const urlPedido = `${ORIGEN}/api/registro`
  assert.equal(prepararRegistro({ texto: cuerpo(), origen: null, urlPedido, ahora }).estado, 403)
  assert.equal(prepararRegistro({ texto: cuerpo(), origen: 'https://malo.com', urlPedido, ahora }).estado, 403)
})

test('rechaza cuerpos demasiado grandes o que no son JSON', () => {
  const base = { origen: ORIGEN, urlPedido: `${ORIGEN}/api/registro`, ahora }
  assert.equal(prepararRegistro({ ...base, texto: 'x'.repeat(TAMANO_MAXIMO + 1) }).estado, 413)
  assert.equal(prepararRegistro({ ...base, texto: 'no es json' }).estado, 400)
  assert.equal(prepararRegistro({ ...base, texto: '[1,2]' }).estado, 400)
})

test('devuelve los errores de validación sin guardar', () => {
  const r = prepararRegistro({ texto: cuerpo({ correo: 'ana@' }), origen: ORIGEN, urlPedido: `${ORIGEN}/api/registro`, ahora })
  assert.equal(r.estado, 422)
  assert.ok(r.errores.correo)
  assert.equal(r.registro, undefined)
})

test('si la trampa para bots viene llena, finge éxito pero no guarda', () => {
  const r = prepararRegistro({ texto: cuerpo({ empresa: 'spam' }), origen: ORIGEN, urlPedido: `${ORIGEN}/api/registro`, ahora })
  assert.equal(r.estado, 200)
  assert.equal(r.registro, undefined)
})

test('el origen de campaña se limpia y por defecto es "directo"', () => {
  const base = { origen: ORIGEN, urlPedido: `${ORIGEN}/api/registro`, ahora }
  assert.equal(prepararRegistro({ ...base, texto: cuerpo({ origen: undefined }) }).registro.origen, 'directo')
  assert.equal(prepararRegistro({ ...base, texto: cuerpo({ origen: '<b>x</b>' }) }).registro.origen, 'bx/b')
})

test('la ruta no expone el correo y es la misma para el mismo correo', async () => {
  const a = await rutaDelRegistro('ana@ejemplo.com')
  assert.equal(a, await rutaDelRegistro('ana@ejemplo.com'))
  assert.notEqual(a, await rutaDelRegistro('otra@ejemplo.com'))
  assert.match(a, /^registros\/[0-9a-f]{64}\.json$/)
  assert.ok(!a.includes('ana'))
})

test('convierte un registro en fila de hoja y neutraliza fórmulas', () => {
  const fila = aFilaDeHoja({
    fecha: '2026-12-18T15:00:00.000Z',
    nombre: '=HYPERLINK("x")',
    correo: 'ana@ejemplo.com',
    whatsapp: '+57 300',
    equipo: '',
    precio: '14900',
    origen: 'directo',
    consentimiento: true,
  })
  assert.deepEqual(fila, ['2026-12-18 10:00', "'=HYPERLINK(\"x\")", 'ana@ejemplo.com', "'+57 300", '', 14900, 'directo', 'Sí'])
})
