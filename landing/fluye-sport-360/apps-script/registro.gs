/**
 * FLUYE SPORT 360 · recibe los registros de la landing y los guarda en Google Sheets.
 * Instalación: ver README.md. No contiene secretos.
 */
const HOJA = 'Registros'
const PRECIOS = ['0', '14900', '29900', '49900']
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Evita inyección de fórmulas: un valor que empieza por = + - @ se guarda como texto.
function seguro(valor) {
  const texto = String(valor == null ? '' : valor).trim().slice(0, 120)
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto
}

function doPost(e) {
  try {
    const datos = JSON.parse(e.postData.contents)
    if (datos.consentimiento !== true) return respuesta(false, 'sin consentimiento')
    if (!CORREO.test(String(datos.correo || ''))) return respuesta(false, 'correo inválido')
    if (PRECIOS.indexOf(String(datos.precio)) === -1) return respuesta(false, 'precio inválido')
    if (String(datos.nombre || '').trim().length < 2) return respuesta(false, 'nombre inválido')

    // Un registro a la vez: evita que dos envíos simultáneos se pisen.
    const candado = LockService.getScriptLock()
    if (!candado.tryLock(10000)) return respuesta(false, 'ocupado')
    try {
      return guardar(datos)
    } finally {
      candado.releaseLock()
    }
  } catch (error) {
    console.error(error)
    return respuesta(false, 'error')
  }
}

function guardar(datos) {
  const libro = SpreadsheetApp.getActiveSpreadsheet()
  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA)
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(['Fecha', 'Nombre', 'Correo', 'WhatsApp', 'Equipo', 'Pagaría (COP)', 'Origen', 'Consentimiento'])
  }

  // Un correo se guarda una sola vez.
  const correo = seguro(datos.correo).toLowerCase()
  const filas = hoja.getLastRow() - 1
  if (filas > 0) {
    const correos = hoja.getRange(2, 3, filas, 1).getValues().map(function (fila) { return String(fila[0]).toLowerCase() })
    if (correos.indexOf(correo) !== -1) return respuesta(true, 'ya registrado')
  }

  hoja.appendRow([
    new Date(),
    seguro(datos.nombre),
    correo,
    seguro(datos.whatsapp),
    seguro(datos.equipo),
    Number(datos.precio),
    seguro(datos.origen),
    'Sí',
  ])
  return respuesta(true, 'ok')
}

function respuesta(ok, mensaje) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, mensaje: mensaje }))
    .setMimeType(ContentService.MimeType.JSON)
}
