---
name: clips-virales
description: Convierte un vídeo largo (podcast, entrevista, directo, clase, vídeo de YouTube propio) en clips cortos verticales 9:16 para TikTok, Reels y Shorts, con subtítulos animados palabra por palabra, gancho en pantalla y textos para publicar. Úsala cuando el usuario pida "sacar clips", "hacer clips virales", "cortar el vídeo en shorts/reels", "subtítulos estilo TikTok" o pase un vídeo para recortar.
---

# Clips virales

Flujo: **conseguir el vídeo → transcribir → elegir momentos → cortar → textos para publicar**.

Scripts en `.claude/skills/clips-virales/scripts/` (rutas relativas a la raíz del repo).
Requisitos: `ffmpeg` y `pip install -r .claude/skills/clips-virales/requirements.txt`.
Usa el Python del entorno virtual si existe (`.venv/bin/python`).

## 1. Conseguir el vídeo

- Archivo local: úsalo tal cual. Trabaja en una carpeta `clips/<nombre-del-video>/`.
- URL (YouTube, TikTok, etc.): solo si el contenido es del usuario o tiene permiso para reutilizarlo; pregúntalo si no está claro. Descarga con:
  `yt-dlp -f "bv*[height<=1080]+ba/b" --merge-output-format mp4 -o "clips/<nombre>/original.%(ext)s" URL`

## 2. Transcribir

```bash
python .claude/skills/clips-virales/scripts/transcribir.py clips/<nombre>/original.mp4 --idioma es --modelo small
```

`small` va bien en CPU; `medium` o `large-v3` son más precisos pero más lentos. Genera
`original.transcripcion.json` (palabras con tiempos) y `original.transcripcion.txt` (frases con `[mm:ss]`).

## 3. Elegir los momentos (tu trabajo, no un script)

Lee el `.txt` completo y elige **3–8 momentos** (o los que pida el usuario). Criterios, en orden:

1. **Gancho en los primeros 2–3 s**: una pregunta, una afirmación fuerte, un número, un conflicto o una frase polémica. Si el mejor gancho va unos segundos después, empieza el clip ahí.
2. **Se entiende solo**, sin contexto previo. Nada de "como decía antes…".
3. **Una sola idea** con remate: historia con desenlace, consejo concreto, dato sorprendente, momento emocional o gracioso.
4. **Duración 20–60 s** (ideal 25–45). Corta al final de una frase, nunca a mitad de palabra; deja ~0.3 s de margen.

Presenta al usuario una tabla antes de cortar: nº, inicio–fin, duración, gancho (primera frase), por qué funciona, puntuación 1–10. Si el usuario ya dijo "hazlo todo", sigue sin esperar.

## 4. Cortar

```bash
python .claude/skills/clips-virales/scripts/cortar_clip.py clips/<nombre>/original.mp4 01:23.4 02:05.0 \
  clips/<nombre>/clip01.mp4 --transcripcion clips/<nombre>/original.transcripcion.json \
  --titulo "El error que me costó 10.000 €"
```

- `--titulo`: gancho en la parte superior durante los primeros 4 s (máx. ~6 palabras).
- `--x-centro 0.3`: mueve el encuadre si la persona no está centrada (0 = izquierda, 1 = derecha). Para comprobarlo, extrae un fotograma: `ffmpeg -ss 90 -i original.mp4 -frames:v 1 frame.jpg` y míralo.
- `--color "#00FF88"`: color de la palabra activa (por defecto amarillo). `--palabras-por-linea 2` para subtítulos más grandes.
- Si el vídeo ya es vertical, el recorte no cambia nada; se mantiene.

Después de cortar, extrae un fotograma de cada clip y míralo para verificar encuadre y subtítulos antes de darlo por bueno.

## 5. Textos para publicar

Para cada clip escribe en `clips/<nombre>/publicacion.md`:
- **Título / primera línea** (≤ 60 caracteres, con gancho).
- **Descripción** de 1–2 frases + llamada a la acción (seguir, comentar, guardar).
- **5–8 hashtags** mezclando amplios y de nicho, en el idioma del vídeo.

## Entrega

Lista los clips con duración y gancho, y envía los `.mp4` y `publicacion.md` al usuario. No subas vídeos al repositorio (`clips/` está en `.gitignore`).
