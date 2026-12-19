// Textos y cifras de cada imagen. Todas las cifras salen de los informes publicados.
// Sin escudos ni fotos de clubes y sin "apuestas", "pronósticos" ni "BetPlay".
const FUENTE_FINAL = 'Fuente: ESPN, ficha de equipos de la ida y la vuelta.<br>Consultado el 18-12-2026. Análisis propio.'
const FUENTE_SUPER = 'Fuentes: Wikipedia y AS.com (Opta), Deportes RCN.<br>Segundo semestre de 2026. Consultado el 18-12-2026.'
const LEYENDA_FINAL = '<b class="rojo">■ Santa Fe</b><b class="azul">■ Bucaramanga</b>'
const LEYENDA_SUPER = '<b class="rojo">■ Santa Fe</b><b class="azul">■ Junior</b>'

module.exports = [
  // Carrusel: la final 2026-II
  {
    archivo: 'final-1.png', numero: '1/4', fuente: FUENTE_FINAL,
    etiqueta: 'La final 2026-II, con datos',
    titulo: 'Santa Fe dio 437 pases en la ida… <em>y perdió 0-2.</em>',
    bajada: 'Tres días después remontó un 3-0 global y fue campeón. Esto es lo que dicen los números.',
    leyenda: LEYENDA_FINAL,
  },
  {
    archivo: 'final-2.png', numero: '2/4', fuente: FUENTE_FINAL,
    etiqueta: 'Ida · 13 de diciembre · El Campín',
    titulo: 'Tener la pelota <em>no es hacer daño.</em>',
    leyenda: LEYENDA_FINAL,
    filas: [['Pases', 437, 268], ['Remates al arco', 3, 5], ['Ocasiones claras', 0, 2], ['Toques en el área rival', 18, 8]],
    lectura: 'Santa Fe dio el 62 % de los pases, pero no creó ni una ocasión clara.',
  },
  {
    archivo: 'final-3.png', numero: '3/4', fuente: FUENTE_FINAL,
    etiqueta: 'Vuelta · 16 de diciembre · Bucaramanga',
    titulo: 'La roja del minuto 24 <em>cambió el partido.</em>',
    leyenda: LEYENDA_FINAL,
    filas: [['Pases', 482, 201], ['Remates dentro del área', 11, 3], ['Toques en el área rival', 33, 10], ['Remates al arco', 6, 6]],
    lectura: 'Con un hombre más, Santa Fe ya no solo tuvo la pelota: entró al área 33 veces.',
  },
  {
    archivo: 'final-4.png', numero: '4/4', fuente: FUENTE_FINAL,
    etiqueta: 'La serie completa · 180 minutos',
    titulo: 'El que más remató <em>no fue el que más acertó.</em>',
    leyenda: LEYENDA_FINAL,
    filas: [['Remates', 34, 20], ['Remates al arco', 9, 11], ['Goles', 3, 3]],
    cta: 'El informe completo, gratis y con cada fuente:', boton: 'Enlace en la bio',
  },
  {
    archivo: 'final-historia.png', formato: 'historia', fuente: FUENTE_FINAL,
    etiqueta: 'La final 2026-II, con datos',
    titulo: 'Santa Fe dio 437 pases en la ida… <em>y perdió 0-2.</em>',
    filas: [['Pases en la ida', 437, 268], ['Ocasiones claras en la ida', 0, 2], ['Toques en el área en la vuelta', 33, 10]],
    leyenda: LEYENDA_FINAL,
    cta: 'Cómo remontó, explicado con datos:', boton: 'Ver el informe ↑',
  },

  // Carrusel: Superliga 2027
  {
    archivo: 'superliga-1.png', numero: '1/4', fuente: FUENTE_SUPER,
    etiqueta: 'Superliga 2027 · Ida 20 y vuelta 27 de enero',
    titulo: 'Junior vs Santa Fe. <em>Dos campeones que llegan muy distinto.</em>',
    bajada: 'Así llegan según sus números del segundo semestre de 2026.',
    leyenda: LEYENDA_SUPER,
  },
  {
    archivo: 'superliga-2.png', numero: '2/4', fuente: FUENTE_SUPER,
    etiqueta: 'El semestre · 19 partidos cada uno',
    titulo: 'Uno peleó arriba, <em>el otro se quedó afuera.</em>',
    leyenda: LEYENDA_SUPER,
    filas: [['Posición', '5.º', '14.º'], ['Puntos', 34, 22], ['Goles a favor', 30, 26], ['Goles en contra', 18, 27]],
    lectura: 'Hicieron goles parecidos. La diferencia estuvo atrás: Junior recibió 9 más.',
  },
  {
    archivo: 'superliga-3.png', numero: '3/4', fuente: FUENTE_SUPER,
    etiqueta: 'Vuelta en El Campín · 27 de enero',
    titulo: 'Aquí está <em>la mayor diferencia.</em>',
    leyenda: LEYENDA_SUPER,
    filas: [['Ganados · empatados · perdidos', '6-3-1', '2-2-6'], ['Goles en contra', 9, 18], ['Puntos', 21, 8]],
    lectura: 'Santa Fe de local contra Junior de visitante. En la ida, en Barranquilla, los números son mucho más parejos.',
  },
  {
    archivo: 'superliga-4.png', numero: '4/4', fuente: FUENTE_SUPER,
    etiqueta: 'Entre ellos en 2026',
    titulo: 'En Barranquilla, <em>dos empates 1-1.</em>',
    filas: [['Superliga 2026, ida en Barranquilla', '1-1', null], ['Superliga 2026, vuelta en Bogotá', '3-0 SF', null], ['Liga, 29 de agosto, en Barranquilla', '1-1', null]],
    cta: 'Ojo: en enero cambian las nóminas. El informe se actualiza antes de la ida:', boton: 'Enlace en la bio',
  },
  {
    archivo: 'superliga-historia.png', formato: 'historia', fuente: FUENTE_SUPER,
    etiqueta: 'Superliga 2027 · 20 y 27 de enero',
    titulo: 'Junior y Santa&nbsp;Fe: <em>¿cómo llegan?</em>',
    filas: [['Puntos en el semestre', 34, 22], ['Santa Fe en El Campín (G-E-P)', '6-3-1', null], ['Junior de visitante (G-E-P)', null, '2-2-6']],
    leyenda: LEYENDA_SUPER,
    cta: 'Los números completos, con fuente:', boton: 'Ver el informe ↑',
  },
]
