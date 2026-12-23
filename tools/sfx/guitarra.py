"""Arma src/assets/sfx/guitarra.wav con notas reales de guitarra y piano, y muestra las tablas para takes.js.

Uso: python3 tools/sfx/guitarra.py <carpeta con los .flac de FreePats>. Necesita numpy y ffmpeg.
"""
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

R = 44100
salida = Path(__file__).resolve().parents[2] / 'src/assets/sfx/guitarra.wav'
# Una cada tercera menor: ninguna nota se estira más de un tono y medio.
notas = {41: 'F2_s1_01', 45: 'A2_s2_01', 48: 'C3_s2_02', 52: 'E3_s3_01', 55: 'G3_s4_01', 59: 'B3_s5_01', 64: 'E4_s6_01',
         67: 'G4_s6_01', 71: 'B4_s6_01', 74: 'D5_s6_01', 80: 'G#5_s6_03'}
# El piano de Enzo suena una octava arriba.
piano = {63: 'D#4vH', 66: 'F#4vH', 69: 'A4vH', 72: 'C5vH', 75: 'D#5vH', 78: 'F#5vH', 81: 'A5vH', 84: 'C6vH', 87: 'D#6vH'}
junto, tablas, pos = [], {'guitar': [], 'piano': []}, 0
for instrumento, midi, nombre in [('guitar', *q) for q in notas.items()] + [('piano', *q) for q in piano.items()]:
    largo = 1.7 if instrumento == 'guitar' else 1.0
    raw = subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-i', str(Path(sys.argv[1]) / f'{nombre}.flac'),
                          '-f', 'f32le', '-ac', '1', '-ar', str(R), 'pipe:1'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, '<f4').astype(float)
    inicio = max(0, int(np.argmax(abs(a) > abs(a).max() * 0.06)) - 60)
    a = a[inicio:inicio + int(largo * R)].copy()
    a[:60] *= np.linspace(0, 1, 60)
    baja = int(0.5 * R)
    a[-baja:] *= np.cos(np.linspace(0, np.pi / 2, baja)) ** 2
    # Mismo cuerpo para todas, medido en el primer cuarto de segundo.
    a *= min(0.16 / np.sqrt(np.mean(a[:R // 4] ** 2)), 0.95 / abs(a).max())
    tablas[instrumento].append([midi, round(pos / R, 4), round(len(a) / R, 3)])
    junto += [a, np.zeros(int(0.03 * R))]
    pos += len(a) + int(0.03 * R)
todo = np.concatenate(junto)
with wave.open(str(salida), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(R)
    w.writeframes((np.clip(todo, -1, 1) * 32767).astype('<i2').tobytes())
print(json.dumps(tablas))
print(f'{len(todo) / R:.1f}s {salida.stat().st_size / 1e6:.2f} MB, pico {abs(todo).max():.2f}', file=sys.stderr)
