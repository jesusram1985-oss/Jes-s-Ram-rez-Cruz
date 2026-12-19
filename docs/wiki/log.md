# Bitácora de la wiki

Registro cronológico, solo se agrega al final. Cada entrada empieza con
`## [AAAA-MM-DD] tipo | título` (tipo: ingesta, consulta, lint, decisión),
así `grep "^## \[" docs/wiki/log.md | tail -5` muestra las últimas cinco.

## [2026-12-17] ingesta | Creación de la wiki
Se crea la wiki con el patrón LLM Wiki de Karpathy. Páginas iniciales:
proyecto, herramientas-ia y pagos-colombia, a partir de las guías de despliegue
de Colombia de las fases 2b y 3b.

## [2026-12-17] decisión | Herramientas de IA
Se agregan grill-me (Matt Pocock) y esta wiki al repo, y gstack (Garry Tan) en el PC.
pstack se deja para después porque se cruza con gstack y ECC.

## [2026-12-17] decisión | Pagos en Colombia: ePayco + PayPal
Se confirma ePayco para pesos y PayPal para dólares. Wompi queda descartado y la guía
de la fase 3b, vieja. Se resuelve la contradicción de la página de pagos.

## [2026-12-18] ingesta | FLUYE SPORT 360: plan inicial y estudio de ChatGPT
Se guardan el plan inicial y el estudio de viabilidad de ChatGPT en fuentes/. Claude verifica
precios de API-Football, FootyStats, Outlier y Props.cash, y los términos de licencia de
API-Football. Nueva página fluye-sport-360 con la versión unificada y 8 correcciones.
Veredicto: GO para validar con $500.000; NO-GO para programar la app todavía.

## [2026-12-18] decisión | FLUYE SPORT 360: landing de la semana 1
Se construye la landing estática en landing/fluye-sport-360 (9 pruebas del formulario en verde).
Sin la palabra "BetPlay" ni escudos; el informe de ejemplo usa equipos ficticios.
Registros: WhatsApp por ahora, Google Sheets con Apps Script cuando se configure.

## [2026-12-18] decisión | FLUYE SPORT 360: landing publicada
Publicada en https://fluye-sport-360.vercel.app con encabezados de seguridad activos y Web Analytics.
Se quitó la protección de Vercel de producción (quedó solo en las versiones de prueba).

## [2026-12-18] decisión | FLUYE SPORT 360: política de privacidad completa
Responsable: Jesús como persona natural (datos del RUT). Publicada de nuevo en Vercel.
Hallazgo: las actividades CIIU del RUT no cubren el servicio; revisar con la contadora antes de cobrar.

## [2026-12-18] decisión | FLUYE SPORT 360: WhatsApp colombiano
La landing usa el número colombiano para el formulario y el pie de página. Publicada de nuevo.

## [2026-12-18] decisión | FLUYE SPORT 360: credibilidad de la landing e investigación
Ícono, 404, robots, sitemap y un encabezado de seguridad más, publicados y verificados.
Investigado: cobertura de la liga en API-Football, código CIIU 6399 y normas de Coljuegos.

## [2026-12-18] decisión | FLUYE SPORT 360: hoja de registros creada
Hoja de Google con resumen automático. El script ahora evita correos repetidos y escrituras simultáneas.
Pendiente: que Jesús publique el script y pase la URL.

## [2026-12-18] decisión | FLUYE SPORT 360: registros automáticos en Vercel
Se cambió Apps Script por una función de Vercel con almacenamiento privado: no necesita pasos de Jesús.
Probado de punta a punta. Arreglado un error de la hoja: las fórmulas dejaban de contar al agregar filas.

## [2026-12-18] consulta | FLUYE SPORT 360: marca en SIPI y actividad en el RUT
SIPI no abrió desde fuera de Colombia ni con conexión colombiana; la búsqueda de marca sigue pendiente.
Pasos oficiales de la DIAN para agregar la actividad 6399 al RUT anotados en la página del proyecto.

## [2026-12-18] decisión | FLUYE SPORT 360: informe de muestra y contenido de lanzamiento
Publicado el informe de la final 2026-II con datos de ESPN. Listas 5 publicaciones y el mensaje de WhatsApp, con enlaces marcados por red.
El informe pasa la red de origen al formulario para medir qué canal trae registros.

## [2026-12-18] decisión | FLUYE SPORT 360: informe previo de la Superliga 2027
Publicada la previa Junior vs Santa Fe con los números de local y visitante del segundo semestre de 2026.
Agregadas 2 publicaciones y un mensaje de WhatsApp. Recordatorio el 14-01-2027 para actualizar las nóminas.

## [2026-12-19] decisión | FLUYE SPORT 360: imágenes y canal de WhatsApp
Listas 10 imágenes para Instagram (carruseles e historias de los dos informes).
Elegido el canal de WhatsApp. Kit listo con foto, descripción y 4 publicaciones; falta crearlo desde el celular.

## [2026-12-19] despliegue | FLUYE SPORT 360: botón del canal de WhatsApp
Canal creado por Jesús. Botón "Seguir el canal en WhatsApp" en la página y en los dos informes, publicado en producción.

## [2026-12-19] herramienta | FLUYE SPORT 360: página para publicar en el canal
Página privada de claude.ai con los 4 primeros pasos del canal: copia textos e imágenes con un clic para pegarlos en WhatsApp Web.
Claude no puede pulsar botones en el WhatsApp de Jesús, y conectar su WhatsApp a un navegador en la nube expondría todos sus chats.

## [2026-12-19] decisión | PC: protector de comandos de gstack apagado
Pedía confirmación en cada comando porque su revisor no arranca en Windows. Detalle en herramientas-ia.md.
