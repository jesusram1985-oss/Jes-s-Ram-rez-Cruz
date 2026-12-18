# Landing de FLUYE SPORT 360

Página estática para la semana 1 de la validación (ver `docs/wiki/paginas/fluye-sport-360.md`).
Sin dependencias ni build: HTML, CSS y JavaScript.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La landing |
| `privacidad.html` | Política de datos (Ley 1581) |
| `404.html` | Página para enlaces rotos |
| `favicon.svg`, `robots.txt`, `sitemap.xml` | Ícono y archivos para buscadores |
| `styles.css` | Estilos (paleta MOYETOS, Outfit + Manrope) |
| `registro.js` | Validación del formulario, sin DOM (se prueba) |
| `app.js` | Conecta el formulario con la página |
| `apps-script/registro.gs` | Guarda los registros en Google Sheets |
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

Mientras `ENDPOINT` en `app.js` esté vacío, el formulario abre WhatsApp con los datos y la persona
envía el mensaje. Para guardarlos automáticamente en una hoja de Google:

1. Abrir la hoja "FLUYE SPORT 360 · Registros de fundadores" en Google Drive (ya creada, con las
   pestañas Resumen y Registros).
2. Extensiones → Apps Script. Borrar lo que haya, pegar el contenido de `apps-script/registro.gs` y guardar.
3. Implementar → Nueva implementación → tipo "Aplicación web".
   Ejecutar como: yo. Quién tiene acceso: cualquier usuario.
   Google pide autorizar el acceso a la hoja: aceptar con la cuenta dueña de la hoja.
4. Copiar la URL que termina en `/exec` y pegarla en `ENDPOINT`, en `app.js`. Volver a publicar.

El script valida los datos, guarda cada correo una sola vez y atiende un registro a la vez.

La URL no es un secreto, pero cualquiera que la tenga puede enviar registros: la trampa para bots
del formulario y la validación del script filtran lo básico.

## Medir de dónde llega la gente

En cada anuncio o publicación, agregar `?utm_source=` al enlace (por ejemplo `?utm_source=instagram`).
Queda guardado en la columna "Origen". La analítica de visitas funciona al activar
Vercel Analytics en el proyecto.

## Reglas del texto

- No usar "apuestas", "pronósticos" ni "BetPlay" en anuncios: Meta y Google los tratan como juego.
- No usar escudos ni fotos de clubes sin permiso (derechos de Dimayor y de los clubes).
- El informe de ejemplo usa equipos y datos ficticios, y lo dice.
