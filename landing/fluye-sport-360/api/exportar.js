// Devuelve todos los registros como filas para la hoja de Google.
// Solo responde en despliegues de vista previa, que Vercel protege con inicio de sesión.
// En producción (el sitio público) siempre responde 404.
import { list, get } from '@vercel/blob'
import { aFilaDeHoja } from '../recepcion.js'

const noEncontrado = () => new Response('Not found', { status: 404 })

async function leerTodos() {
  const registros = []
  let cursor
  do {
    const pagina = await list({ prefix: 'registros/', cursor })
    for (const blob of pagina.blobs) {
      const archivo = await get(blob.pathname, { access: 'private', useCache: false })
      if (archivo) registros.push(JSON.parse(await new Response(archivo.stream).text()))
    }
    cursor = pagina.hasMore ? pagina.cursor : undefined
  } while (cursor)
  return registros.sort((a, b) => a.fecha.localeCompare(b.fecha))
}

export async function GET() {
  if (process.env.VERCEL_ENV !== 'preview') return noEncontrado()
  try {
    const registros = await leerTodos()
    return Response.json(
      { total: registros.length, filas: registros.map(aFilaDeHoja) },
      { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
    )
  } catch (error) {
    console.error('No se pudo exportar:', error?.name, error?.message)
    return Response.json({ error: 'No se pudo exportar.' }, { status: 500 })
  }
}
