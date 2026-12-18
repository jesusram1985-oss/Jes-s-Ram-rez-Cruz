// Lleva la red social de origen (utm_source) del informe al formulario,
// para saber qué red trae cada registro. El servidor vuelve a limpiar el valor.
const LARGO_MAXIMO = 40

export function origenDelInforme(busqueda) {
  const red = (new URLSearchParams(busqueda).get('utm_source') ?? '').replace(/[^\w\-.]/g, '')
  return (red ? `informe-${red}` : 'informe').slice(0, LARGO_MAXIMO)
}

if (typeof document !== 'undefined') {
  const origen = origenDelInforme(location.search)
  document.querySelectorAll('a[data-reservar]').forEach((enlace) => {
    enlace.href = `index.html?utm_source=${encodeURIComponent(origen)}#reservar`
  })
}
