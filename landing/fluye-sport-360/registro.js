// Lógica pura del formulario de registro: sin DOM, sin red. Se prueba con node:test.

export const PRECIOS_VALIDOS = ['0', '14900', '29900', '49900']
const LARGO_MAXIMO = 120
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DIGITOS_MIN = 7
const DIGITOS_MAX = 15

const texto = (valor) => String(valor ?? '').trim().slice(0, LARGO_MAXIMO)

export function normalizarRegistro(datos) {
  return {
    nombre: texto(datos.nombre),
    correo: texto(datos.correo).toLowerCase(),
    whatsapp: texto(datos.whatsapp),
    equipo: texto(datos.equipo),
    precio: texto(datos.precio),
    consentimiento: datos.consentimiento === true,
  }
}

export function validarRegistro(datos) {
  const r = normalizarRegistro(datos)
  const errores = {}
  if (r.nombre.length < 2) errores.nombre = 'Escribe tu nombre.'
  if (!CORREO.test(r.correo)) errores.correo = 'Revisa tu correo.'
  const digitos = r.whatsapp.replace(/\D/g, '').length
  if (r.whatsapp && (digitos < DIGITOS_MIN || digitos > DIGITOS_MAX)) {
    errores.whatsapp = 'Revisa el número (con indicativo, por ejemplo +57).'
  }
  if (!PRECIOS_VALIDOS.includes(r.precio)) errores.precio = 'Elige una opción.'
  if (!r.consentimiento) errores.consentimiento = 'Necesitamos tu autorización para guardar tus datos.'
  return errores
}

export function mensajeWhatsApp(registro, numero) {
  const lineas = [
    'Hola, quiero reservar mi cupo de fundador en FLUYE SPORT 360.',
    `Nombre: ${registro.nombre}`,
    `Correo: ${registro.correo}`,
    registro.equipo ? `Equipo: ${registro.equipo}` : null,
    'Autorizo el tratamiento de mis datos según la política de privacidad.',
  ].filter(Boolean)
  return `https://wa.me/${numero}?text=${encodeURIComponent(lineas.join('\n'))}`
}
