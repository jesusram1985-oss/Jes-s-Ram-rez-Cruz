"""Transcribe un vídeo con marcas de tiempo por palabra (faster-whisper).

Uso:
    python transcribir.py VIDEO [--modelo small] [--idioma es] [--salida transcripcion.json]

Genera:
    <salida>.json  palabras con inicio/fin (lo usa cortar_clip.py)
    <salida>.txt   transcripción por frases con [mm:ss], para elegir momentos
"""

import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel


def mmss(t: float) -> str:
    return f"{int(t // 60):02d}:{t % 60:05.2f}"


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("--modelo", default="small", help="tiny, base, small, medium, large-v3")
    p.add_argument("--idioma", default=None, help="es, en… (vacío = autodetectar)")
    p.add_argument("--salida", default=None)
    a = p.parse_args()

    salida = Path(a.salida or Path(a.video).with_suffix(".transcripcion.json"))
    model = WhisperModel(a.modelo, device="auto", compute_type="auto")
    segmentos, info = model.transcribe(a.video, language=a.idioma, word_timestamps=True, vad_filter=True)

    palabras, lineas = [], []
    for s in segmentos:
        lineas.append(f"[{mmss(s.start)} - {mmss(s.end)}] {s.text.strip()}")
        for w in s.words or []:
            palabras.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})

    salida.write_text(json.dumps({"idioma": info.language, "palabras": palabras}, ensure_ascii=False))
    salida.with_suffix(".txt").write_text("\n".join(lineas), encoding="utf-8")
    print(f"Idioma: {info.language} · {len(palabras)} palabras")
    print(f"JSON: {salida}\nTexto: {salida.with_suffix('.txt')}")


if __name__ == "__main__":
    main()
