# FLUYE SPORT 360

Unidad de negocio digital de FLUYE: inteligencia deportiva (estadísticas explicadas con IA, en español).
Finanzas separadas del gimnasio. Sin apuestas ni custodia de fondos.

Fuentes: [plan inicial](../fuentes/2026-12-18-fluye-sport-360-plan-inicial.md) ·
[estudio de ChatGPT](../fuentes/2026-12-18-fluye-sport-360-estudio-chatgpt.md).
Relacionado: [Pagos en Colombia](pagos-colombia.md).

## Estado (18-12-2026)

Fase 01, investigación. **Veredicto unificado (Claude + ChatGPT): GO para validar la demanda
con $500.000 COP. NO-GO todavía para programar la app.** No se ha gastado ni contratado nada.

## En qué coinciden Claude y ChatGPT

- Nicho: fútbol colombiano (Liga BetPlay) y rendimiento individual. No competir en marcadores ni noticias.
- Primero landing page + informes de muestra + canal (Telegram/WhatsApp). La app, después.
- La IA explica datos con fuente y fecha; nunca promete resultados ni ganancias.
- Nada de publicidad ni afiliación de casas de apuestas al inicio.
- Empezar en web, no en App Store / Google Play.
- Política de datos (Ley 1581 de 2012) publicada antes de captar el primer correo.
- El riesgo principal no es programar, es que la gente pague teniendo opciones gratis.

## Datos verificados por Claude (18-12-2026)

| Dato | Valor | Fuente |
|---|---|---|
| API-Football (API-Sports) | Free 100 consultas/día (temporadas limitadas); Pro US$16/mes (7.500/día); Ultra US$26; Mega US$36. Sin IVA. Todos los planes traen todas las ligas | api-football.com/pricing |
| API-Football: forma de pago | Prepago, sin renovación automática y **sin reembolso** | api-football.com/terms |
| API-Football: licencia | Permite hacer apps y webs con los datos, pero **no da licencia para publicarlos**: los permisos los da el dueño de los derechos (liga o federación). Escudos y fotos, igual | api-football.com/terms |
| FootyStats Premium | £19,99/mes en promoción (precio normal £26,99) | footystats.org/premium |
| Outlier Premium | US$19,99/mes | help.outlier.bet |
| Props.cash | ~US$19,99/mes; US$199,99/año en App Store | xclsvmedia.com, foxdata.com (fuentes secundarias) |
| Publicidad de apuestas | Los terceros solo pueden firmar publicidad o patrocinio con operadores autorizados por Coljuegos | olartemoure.com (fuente secundaria; confirmar en coljuegos.gov.co) |

## Correcciones al estudio de ChatGPT

1. **La API cuesta mucho menos de lo estimado.** ChatGPT puso un tope de $150.000/mes; API-Football Pro
   cuesta US$16/mes (unos $65.000 COP, según la tasa del día). La reserva de $100.000 alcanza para un mes de prueba.
2. **El riesgo legal más grande es la licencia de datos, no Coljuegos.** La API no da derechos para
   publicar datos de la Liga BetPlay. Hay que preguntarle a Dimayor antes de vender, y no usar escudos.
   Durante la validación: análisis propios y texto, sin tablas masivas de datos crudos ni logos.
3. **Pagos: ePayco + PayPal, no Wompi.** Ya está decidido en [Pagos en Colombia](pagos-colombia.md).
4. **Hay un descuadre de presupuesto.** El plan de 6 semanas usa los $500.000 completos y además suma
   $50.000 de prototipo aparte. La API se paga con la reserva.
5. **Los precios están muy por debajo de la competencia.** Pro a $29.900 COP es más o menos un tercio de lo que
   cobran FootyStats, Outlier y Props.cash (~US$20). Hay margen para cobrar más si la calidad lo justifica.
6. Se quita "nuestra experiencia en baloncesto y béisbol" y "usuarios dominicanos": no son datos del proyecto.
7. Módulos con nombre en español (Análisis del partido, Jugador, Equipo, Comparador 360), porque el idioma es español.
8. En los anuncios pagados no usar "pronósticos" ni "apuestas": Meta y Google los tratan como juego y los frenan.

## Cifras de trabajo (propuestas, no cotizaciones)

- Planes: Fundadores $14.900; Pro $29.900. Lanzar solo uno.
- Equilibrio: 56 suscriptores con $1.500.000/mes de gastos fijos (112 con $3.000.000). Las cuentas de ChatGPT están bien.
- Regla de salida: GO con ≥10 clientes de pago + uso recurrente + datos licenciables; PIVOT si hay interés
  sin pago; STOP si no hay demanda, el CAC pasa de $40.000 o los datos no se pueden licenciar.

## Semana 1: landing (18-12-2026)

Hecha en `landing/fluye-sport-360/` (HTML estático, sin dependencias). Incluye el formulario de reserva
de cupo de fundador, la pregunta de cuánto pagaría, la autorización de datos y la política de privacidad
(borrador). Mientras no se configure Google Sheets, los registros llegan por WhatsApp. Falta completar razón social,
NIT y domicilio en la política.

**Publicada el 18-12-2026 en https://fluye-sport-360.vercel.app** (proyecto `fluye-sport-360`, cuenta
de Vercel de FLUYE). Producción es pública; las versiones de prueba piden inicio de sesión en Vercel.
Web Analytics activado. Para actualizarla: volver a publicar los 6 archivos de la carpeta.

**Privacidad completa (18-12-2026).** El responsable del tratamiento es Jesús, como persona natural
inscrita en el RUT, que opera la marca FLUYE SPORT 360. Los datos de contacto salen del RUT y están en
`privacidad.html` (no se copian aquí). El texto de autorización del formulario nombra al responsable. El WhatsApp de la landing es el número
colombiano (18-12-2026).

**Credibilidad y seguridad (18-12-2026).** Se agregaron ícono, página 404 propia, `robots.txt`,
`sitemap.xml`, enlace canónico y el encabezado Cross-Origin-Opener-Policy. Verificado en vivo.
Ahora son 10 archivos; para actualizar hay que publicarlos todos.

**Hoja de registros (18-12-2026).** Creada en el Google Drive de Jesús: «FLUYE SPORT 360 · Registros
de fundadores», con pestaña Resumen (fórmulas: total, cuántos pagarían, reparto por precio) y pestaña
Registros. Zona horaria Bogotá. Las fórmulas del Resumen usan columnas completas (`C:C`, `F:F`) porque
agregar filas corría los rangos `C2:C` y dejaba de contar.

**Registros automáticos (18-12-2026).** Se descartó Apps Script porque Google exige que Jesús autorice
con su propio clic. En su lugar, todo vive en Vercel y no requiere pasos de Jesús:

- Almacenamiento privado Vercel Blob «fluye-sport-360-registros», conectado al proyecto.
- `api/registro.js` recibe el formulario: solo desde la misma página, máximo 4 KB, valida los datos,
  descarta bots y guarda cada correo una sola vez (el archivo se llama con un hash del correo).
- `api/exportar.js` entrega los registros como filas, pero solo en despliegues de vista previa, que
  Vercel protege con inicio de sesión. En el sitio público responde 404.
- Claude copia esas filas a la hoja de Google con el conector de Sheets.
- Si el guardado falla, el formulario lleva a la persona a WhatsApp con sus datos.
- Probado de punta a punta en una vista previa: guardar, repetido, otro sitio rechazado, exportar,
  copiar a la hoja y borrar la prueba. La política de privacidad dice dónde se guardan los datos.

## Investigación del 18-12-2026

- **API-Football:** su página de cobertura lista para Colombia Primera A, Primera B, Copa Colombia,
  Superliga y Liga Femenina. No dice qué tan completa está cada una: hay que confirmarlo con el plan
  gratis (100 consultas al día) antes de pagar.
- **Alternativa de datos:** TheStatsAPI dice cubrir la Primera A desde 2020 con estadísticas de
  jugadores y de equipos, y xG. Es fuente del mismo proveedor, sin verificar.
- **CIIU:** la 6399 es «Otras actividades de servicio de información n.c.p.» y la 6312 es «Portales
  web». La que más encaja es la 6399; la decisión es de la contadora.
- **Coljuegos:** la Resolución 20250017074 de 2025 trata solo de rifas, no aplica. Hay noticias de un
  proyecto de ley que limitaría a los menores el acceso a sitios de «pronósticos deportivos» y la
  publicidad de apuestas, pero no se confirmó cuál está vigente. Mientras tanto: mayores de 18 solamente,
  sin enlaces de afiliado a casas de apuestas y sin la palabra «pronósticos» en anuncios.

**Marca y RUT (18-12-2026).**

- Marca: se intentó buscar «FLUYE», «FLUYE SPORT» y «FLUYE 360» en SIPI (SIC) con un navegador remoto,
  primero desde fuera y luego con conexión colombiana. SIPI no cargó en ningún caso. La base mundial de
  la OMPI (branddb.wipo.int) abrió pero no devolvió resultados legibles. **No hay respuesta todavía:**
  no se sabe si la marca está libre. La búsqueda la debe hacer Jesús desde Colombia.
- RUT: la DIAN confirma que la persona puede agregar actividades económicas en línea, sin costo, con su
  Firma Electrónica (portal transaccional → Usuario registrado → Actualizar RUT, hoja 1, casillas 46-50).
  Sin firma, con cita. Hay plazo de un mes desde que empieza la actividad. Código propuesto: 6399
  («Otras actividades de servicio de información n.c.p.», Resolución DIAN 000114 de 2020). Lo confirma
  la contadora. Claude no puede hacerlo: requiere la identidad de Jesús.

## Semana 2: informe de muestra y contenido (18-12-2026)

- Publicado el informe real de la final 2026-II (Santa Fe remonta a Bucaramanga): `/informe-final-2026-ii.html`.
  Datos de la ficha de equipos de ESPN de la ida y la vuelta, cruzados con la crónica del partido.
  Se dejó fuera la posesión porque las fuentes no coincidían.
- La landing enlaza al informe desde su tarjeta de ejemplo.
- El informe pasa la red de origen al formulario. Por ejemplo, `?utm_source=instagram` se guarda como `informe-instagram`.
- 5 publicaciones (Instagram, TikTok, Facebook) y el mensaje de WhatsApp listos en
  `landing/fluye-sport-360/contenido-lanzamiento.md`, con un enlace marcado por red. Ninguno dice
  "apuestas", "pronósticos" ni "BetPlay".
- Segundo informe: previa de la Superliga 2027, Junior vs Santa Fe (`/informe-superliga-2027.html`).
  La ida es el 20 de enero en el Metropolitano y la vuelta el 27 de enero en El Campín (Deportes RCN, 17-12-2026).
  Usa la tabla y los resultados del segundo semestre de 2026 (Wikipedia, cotejada con AS/Opta). Local y visitante son cálculo propio.
  Avisa que las nóminas cambian en enero. Hay un recordatorio para actualizarlo el 14-01-2027.
- La Liga 2027-I aún no tiene calendario oficial: Dimayor debe confirmarlo, se habla del 22 de enero.
- Producción actual: `dpl_DjSszj7Q1U4hPREmeMfgxBwvE2ef` (19-12-2026), con los 17 archivos verificados.
- Imágenes para Instagram de los dos informes en `landing/fluye-sport-360/redes/` (carrusel e historia),
  generadas con `node redes/generar.cjs` a partir de `redes/piezas.cjs`.
- Canal: se eligió un canal de WhatsApp (no Telegram) porque es lo que más se usa en Colombia y solo envía mensajes.
  El kit está en `landing/fluye-sport-360/canal-whatsapp.md`: nombre, descripción, foto (`redes/perfil-canal.png`),
  4 primeras publicaciones, máximo 3 mensajes por semana y enlaces con `?utm_source=canal-whatsapp`.
  Las reglas de canales de WhatsApp no permiten ofrecer bienes regulados, así que no se hablará de apuestas.
- Canal creado el 19-12-2026: https://whatsapp.com/channel/0029VbE5cXbH5JLy2SQH2F3k. La página y los dos informes tienen el botón para seguirlo (test `canal.test.mjs`).

## Pendiente

- Buscar "FLUYE" y "FLUYE SPORT 360" en SIPI desde Colombia (sipi.sic.gov.co no abre desde fuera) y las tarifas SIC 2026.
- Confirmar en la API (endpoint `leagues`) qué tan completa es la Liga BetPlay: jugadores, estadísticas, temporadas.
- Preguntar a Dimayor por los derechos de datos para un producto de pago.
- Confirmar los códigos CIIU con la contadora. El RUT personal solo tiene 8692 y 8552, que no cubren un
  servicio de información en la web: agregar uno como 6312 o 6399 antes de cobrar.
- Leer la resolución de publicidad en coljuegos.gov.co.
- Publicar en el canal la bienvenida (fijada), el informe de la final y la invitación a fundadores.
- Publicar el contenido de la semana 2 y revisar la columna Origen de la hoja tras 7 días.
- Si llega spam al formulario: agregar una regla de límite de envíos en el firewall de Vercel.
