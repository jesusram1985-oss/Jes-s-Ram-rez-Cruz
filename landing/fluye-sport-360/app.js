import { validarRegistro, normalizarRegistro, mensajeWhatsApp } from './registro.js'

// Función de Vercel que guarda el registro (api/registro.js). Vacía = el registro se envía por WhatsApp.
const ENDPOINT = '/api/registro'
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
  const respuesta = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...registro, origen }),
  })
  if (!respuesta.ok) throw new Error(`Registro rechazado (${respuesta.status})`)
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
    // Plan B: si el guardado falla, el registro sigue por WhatsApp para no perder el cupo.
    avisar('No pudimos guardar tu registro. Te llevamos a WhatsApp para que no pierdas tu cupo.', 'error')
    location.assign(mensajeWhatsApp(registro, WHATSAPP))
  } finally {
    boton.disabled = false
  }
})
