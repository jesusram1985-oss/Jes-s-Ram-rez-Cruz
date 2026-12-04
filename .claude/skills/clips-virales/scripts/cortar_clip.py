"""Corta un clip vertical 9:16 con subtítulos estilo TikTok (palabra activa resaltada).

Uso:
    python cortar_clip.py VIDEO INICIO FIN SALIDA.mp4 --transcripcion t.json
        [--titulo "Texto del gancho"] [--x-centro 0.5] [--sin-subs]
        [--color "#FFE600"] [--palabras-por-linea 3]

INICIO y FIN en segundos (83.5) o mm:ss (01:23.5).
--x-centro: posición horizontal del encuadre (0 = izquierda, 1 = derecha) si la
persona no está en el centro.
"""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

W, H = 1080, 1920


def segundos(t: str) -> float:
    partes = [float(x) for x in t.split(":")]
    total = 0.0
    for x in partes:
        total = total * 60 + x
    return total


def ass_time(t: float) -> str:
    t = max(t, 0)
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f"{int(h)}:{int(m):02d}:{s:05.2f}"


def ass_color(hex_rgb: str) -> str:
    h = hex_rgb.lstrip("#")
    return f"&H00{h[4:6]}{h[2:4]}{h[0:2]}".upper()


def escapar(texto: str) -> str:
    return texto.replace("\\", "").replace("{", "(").replace("}", ")")


def generar_ass(palabras, ini, fin, titulo, color, por_linea) -> str:
    activo = ass_color(color)
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,DejaVu Sans,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,6,3,2,60,60,560,1
Style: Titulo,DejaVu Sans,70,&H00FFFFFF,&H00FFFFFF,&H00000000,&HC0000000,-1,0,0,0,100,100,0,0,3,18,0,8,70,70,200,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    if titulo:
        ev.append(f"Dialogue: 1,{ass_time(0)},{ass_time(min(4.0, fin - ini))},Titulo,,0,0,0,,{escapar(titulo.upper())}")

    sel = [p for p in palabras if p["e"] > ini and p["s"] < fin and p["w"]]
    for i in range(0, len(sel), por_linea):
        grupo = sel[i : i + por_linea]
        for j, p in enumerate(grupo):
            s = p["s"] - ini
            e = (grupo[j + 1]["s"] if j + 1 < len(grupo) else p["e"]) - ini
            texto = " ".join(
                (f"{{\\c{activo}}}{escapar(q['w']).upper()}{{\\c&H00FFFFFF&}}" if k == j else escapar(q["w"]).upper())
                for k, q in enumerate(grupo)
            )
            ev.append(f"Dialogue: 0,{ass_time(s)},{ass_time(max(e, s + 0.05))},Sub,,0,0,0,,{texto}")
    return cab + "\n".join(ev) + "\n"


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("inicio")
    p.add_argument("fin")
    p.add_argument("salida")
    p.add_argument("--transcripcion")
    p.add_argument("--titulo", default="")
    p.add_argument("--x-centro", type=float, default=0.5)
    p.add_argument("--sin-subs", action="store_true")
    p.add_argument("--color", default="#FFE600")
    p.add_argument("--palabras-por-linea", type=int, default=3)
    a = p.parse_args()

    ini, fin = segundos(a.inicio), segundos(a.fin)
    if fin <= ini:
        raise SystemExit("FIN debe ser mayor que INICIO")

    xc = min(max(a.x_centro, 0.0), 1.0)
    # Recorte 9:16 del centro elegido, escalado a 1080x1920.
    filtros = [
        f"crop='min(iw,ih*9/16)':ih:'min(max(iw*{xc}-min(iw,ih*9/16)/2,0),iw-min(iw,ih*9/16))':0",
        f"scale={W}:{H}:force_original_aspect_ratio=increase",
        f"crop={W}:{H}",
        "setsar=1",
    ]

    with tempfile.TemporaryDirectory() as tmp:
        if not a.sin_subs and (a.transcripcion or a.titulo):
            palabras = json.loads(Path(a.transcripcion).read_text())["palabras"] if a.transcripcion else []
            ass = Path(tmp) / "subs.ass"
            ass.write_text(generar_ass(palabras, ini, fin, a.titulo, a.color, a.palabras_por_linea), encoding="utf-8")
            filtros.append(f"ass={ass}")

        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-ss", f"{ini}", "-to", f"{fin}", "-i", a.video,
            "-vf", ",".join(filtros),
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
            "-movflags", "+faststart",
            a.salida,
        ]
        subprocess.run(cmd, check=True)
    print(f"Clip listo: {a.salida} ({fin - ini:.1f} s)")


if __name__ == "__main__":
    main()
