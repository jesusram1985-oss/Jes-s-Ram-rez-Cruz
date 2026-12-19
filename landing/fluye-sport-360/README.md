# Landing de FLUYE SPORT 360

Página estática para la semana 1 de la validación (ver `docs/wiki/paginas/fluye-sport-360.md`).
HTML, CSS y JavaScript sin build. Una sola dependencia (`@vercel/blob`) para guardar los registros.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La landing |
| `informe-final-2026-ii.html` | Informe de muestra real (final 2026-II) |
| `informe-superliga-2027.html` | Informe previo de la Superliga 2027 (Junior vs Santa Fe) |
| `enlaces.js` | Lleva la red de origen del informe al formulario (se prueba) |
| `contenido-lanzamiento.md` | Publicaciones y mensaje de WhatsApp (no se publica en la web) |
| `canal-whatsapp.md` | Kit del canal de WhatsApp: descripción, primeras publicaciones y ritmo (no se publica en la web) |
| `redes/` | Imágenes para Instagram y foto del canal; se generan con `node redes/generar.cjs` y `node redes/avatar.cjs` |
| `privacidad.html` | Política de datos (Ley 1581) |
| `404.html` | Página para enlaces rotos |
| `favicon.svg`, `robots.txt`, `sitemap.xml` | Ícono y archivos para buscadores |
| `styles.css` | Estilos (paleta MOYETOS, Outfit + Manrope) |
| `registro.js` | Validación del formulario, sin DOM (se prueba) |
| `app.js` | Conecta el formulario con la página |
| `recepcion.js` | Revisión de cada registro en el servidor, sin red (se prueba) |
| `api/registro.js` | Función de Vercel que guarda cada registro en Vercel Blob (privado) |
| `api/exportar.js` | Entrega los registros como filas; solo en vistas previas protegidas |
| `apps-script/registro.gs` | Ruta anterior con Google Apps Script (no se usa) |
| `vercel.json` | Encabezados de seguridad (CSP y otros) |

## Probar

```bash
npm test
```

```bash
python3 -m http.server 8080
```

Luego abrir http://localhost:8080.

## Cómo se guardan los registros

1. El formulario envía los datos a `/api/registro` (misma página, sin servicios externos en el navegador).
2. La función revisa el origen, el tamaño y los datos, descarta bots y guarda un archivo privado por
   correo en el almacenamiento Blob «fluye-sport-360-registros». Un correo repetido no se guarda dos veces.
3. Para pasarlos a la hoja «FLUYE SPORT 360 · Registros de fundadores»: publicar una vista previa
   (sin `target: production`) y leer `/api/exportar` con una sesión de Vercel. Devuelve filas listas
   para la pestaña Registros. Escribirlas en filas fijas (no "agregar filas") para no mover fórmulas.
4. Si el guardado falla, el formulario lleva a la persona a WhatsApp con sus datos.

La llave del almacenamiento la puso Vercel en el proyecto (`BLOB_READ_WRITE_TOKEN`); no está en el código.

## Medir de dónde llega la gente

En cada anuncio o publicación, agregar `?utm_source=` al enlace (por ejemplo `?utm_source=instagram`).
Queda guardado en la columna "Origen". La analítica de visitas funciona al activar
Vercel Analytics en el proyecto.

## Reglas del texto

- No usar "apuestas", "pronósticos" ni "BetPlay" en anuncios: Meta y Google los tratan como juego.
- No usar escudos ni fotos de clubes sin permiso (derechos de Dimayor y de los clubes).
- El informe de ejemplo usa equipos y datos ficticios, y lo dice.
