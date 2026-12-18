// Lógica del lado del servidor para recibir un registro: sin red ni almacenamiento.
// La usa api/registro.js y se prueba con node:test.
import { normalizarRegistro, validarRegistro } from './registro.js'

export const TAMANO_MAXIMO = 4096
const ORIGEN_MAXIMO = 40
const ZONA_COLOMBIA_MS = -5 * 60 * 60 * 1000 // Colombia no cambia de horario

const limpiarOrigen = (valor) =>
  String(valor ?? '').replace(/[^\w\-./]/g, '').slice(0, ORIGEN_MAXIMO) || 'directo'

function mismoSitio(origen, urlPedido) {
  if (!origen) return false
  try {
    return new URL(origen).host === new URL(urlPedido).host
  } catch {
    return false
  }
}

function leerJson(texto) {
  try {
    const datos = JSON.parse(texto)
    return datos && typeof datos === 'object' && !Array.isArray(datos) ? datos : null
  } catch {
    return null
  }
}

export function prepararRegistro({ texto, origen, urlPedido, ahora }) {
  if (!mismoSitio(origen, urlPedido)) return { estado: 403, mensaje: 'Origen no permitido.' }
  if (texto.length > TAMANO_MAXIMO) return { estado: 413, mensaje: 'Registro demasiado grande.' }

  const datos = leerJson(texto)
  if (!datos) return { estado: 400, mensaje: 'Formato inválido.' }
  if (datos.empresa) return { estado: 200, mensaje: 'ok' } // trampa para bots: no se guarda

  const errores = validarRegistro(datos)
  if (Object.keys(errores).length > 0) return { estado: 422, mensaje: 'Revisa los campos.', errores }

  const registro = {
    fecha: ahora.toISOString(),
    ...normalizarRegistro(datos),
    origen: limpiarOrigen(datos.origen),
  }
  return { estado: 201, mensaje: 'ok', registro }
}

export async function rutaDelRegistro(correo) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(correo))
  const hex = Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
  return `registros/${hex}.json`
}

// Evita que Sheets interprete un valor como fórmula (=, +, -, @).
const seguro = (valor) => (/^[=+\-@]/.test(valor) ? `'${valor}` : valor)

function fechaColombia(iso) {
  return new Date(new Date(iso).getTime() + ZONA_COLOMBIA_MS).toISOString().slice(0, 16).replace('T', ' ')
}

export function aFilaDeHoja(r) {
  return [
    fechaColombia(r.fecha),
    seguro(r.nombre),
    seguro(r.correo),
    seguro(r.whatsapp),
    seguro(r.equipo),
    Number(r.precio),
    seguro(r.origen),
    r.consentimiento ? 'Sí' : 'No',
  ]
}
