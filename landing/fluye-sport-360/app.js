import { validarRegistro, normalizarRegistro, mensajeWhatsApp } from './registro.js'

// URL de la app web de Google Apps Script (ver README). Vacía = el registro se envía por WhatsApp.
const ENDPOINT = ''
const WHATSAPP = '573147089359'

const form = document.querySelector('#registro')
const estado = document.querySelector('#estado')

function leerFormulario() {
  const datos = new FormData(form)
  return {
    nombre: datos.get('nombre'),
    correo: datos.get('correo'),
    whatsapp: datos.get('whatsapp'),
    equipo: datos.get('equipo'),
    precio: datos.get('precio'),
    consentimiento: datos.get('consentimiento') === 'si',
  }
}

function mostrarErrores(errores) {
  form.querySelectorAll('[data-error]').forEach((nodo) => {
    const campo = nodo.dataset.error
    nodo.textContent = errores[campo] ?? ''
    const entrada = form.querySelector(`[name="${campo}"]`)
    if (entrada) entrada.setAttribute('aria-invalid', errores[campo] ? 'true' : 'false')
  })
}

function avisar(texto, tipo) {
  estado.textContent = texto
  estado.dataset.tipo = tipo
}

async function enviar(registro) {
  const origen = new URLSearchParams(location.search).get('utm_source') ?? 'directo'
  // text/plain evita el preflight CORS que Apps Script no responde.
  await fetch(ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...registro, origen }),
  })
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  if (form.querySelector('[name="empresa"]').value) return // trampa para bots

  const datos = leerFormulario()
  const errores = validarRegistro(datos)
  mostrarErrores(errores)
  if (Object.keys(errores).length > 0) {
    avisar('Revisa los campos marcados.', 'error')
    return
  }

  const registro = normalizarRegistro(datos)
  if (!ENDPOINT) {
    window.open(mensajeWhatsApp(registro, WHATSAPP), '_blank', 'noopener')
    avisar('Te abrimos WhatsApp con tus datos. Envía el mensaje para confirmar tu cupo.', 'ok')
    return
  }

  const boton = form.querySelector('button[type="submit"]')
  boton.disabled = true
  try {
    await enviar(registro)
    form.reset()
    avisar('¡Listo! Tu cupo de fundador está reservado. Te escribimos pronto.', 'ok')
  } catch {
    avisar('No pudimos guardar tu registro. Inténtalo de nuevo o escríbenos por WhatsApp.', 'error')
  } finally {
    boton.disabled = false
  }
})
