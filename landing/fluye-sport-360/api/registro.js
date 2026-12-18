// Recibe el formulario de la landing y guarda cada registro como un archivo privado en Vercel Blob.
// El nombre del archivo es un hash del correo: no lo expone y evita duplicados.
import { put, head, BlobNotFoundError } from '@vercel/blob'
import { prepararRegistro, rutaDelRegistro } from '../recepcion.js'

const responder = (estado, cuerpo) =>
  Response.json(cuerpo, { status: estado, headers: { 'Cache-Control': 'no-store' } })

async function yaExiste(ruta) {
  try {
    await head(ruta)
    return true
  } catch (error) {
    if (error instanceof BlobNotFoundError) return false
    throw error
  }
}

export async function POST(request) {
  const resultado = prepararRegistro({
    texto: await request.text(),
    origen: request.headers.get('origin'),
    urlPedido: request.url,
    ahora: new Date(),
  })
  if (!resultado.registro) {
    return responder(resultado.estado, { ok: resultado.estado < 300, mensaje: resultado.mensaje, errores: resultado.errores })
  }

  try {
    const ruta = await rutaDelRegistro(resultado.registro.correo)
    if (await yaExiste(ruta)) return responder(200, { ok: true, mensaje: 'ya registrado' })
    await put(ruta, JSON.stringify(resultado.registro), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: false,
    })
    return responder(201, { ok: true, mensaje: 'ok' })
  } catch (error) {
    console.error('No se pudo guardar el registro:', error?.name, error?.message)
    return responder(500, { ok: false, mensaje: 'No pudimos guardar tu registro.' })
  }
}

export function GET() {
  return responder(405, { ok: false, mensaje: 'Método no permitido.' })
}
