"""Arma src/assets/sfx/ataques.wav con grabaciones reales CC0 y muestra la tabla de cortes para takes.js.

Uso: python3 tools/sfx/ataques.py <carpeta con las grabaciones>. Necesita numpy, scipy y ffmpeg.
El origen de cada archivo está en src/assets/sfx/CREDITOS.txt.
"""
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

R = 44100
fuentes = Path(sys.argv[1])
salida = Path(__file__).resolve().parents[2] / 'src/assets/sfx/ataques.wav'
K, G, S = 'casino/Audio/', 'romper/bfh1_glass_', 'swosh/swosh-'
RPG = 'rpg/RPG Sound Pack/'


def capa(archivo, desde, largo, nivel=1.0, en=0.0, hp=60, lp=None, tono=1.0):
    return dict(archivo=archivo, desde=desde, largo=largo, nivel=nivel, en=en, hp=hp, lp=lp, tono=tono)


# Cada toma es una lista de capas: archivo, inicio, duración, nivel, retraso y filtros.
tomas = {
    'finger': [[capa('bsb/0483.mp3', t, 0.16, hp=300), capa(RPG + 'battle/swing3.wav', 0.02, 0.12, 0.35, 0.004, tono=1.5)]
               for t in (1.155, 2.315, 3.405, 11.265)],
    'bottle': [[capa(S + w + '.flac', 0.04, 0.24, 0.55, tono=1.2, hp=150), capa('bsb/0487.mp3', t, 0.34, 0.8, 0.02, hp=400)]
               for w, t in (('17', 0.155), ('21', 0.875), ('17', 2.405), ('21', 3.115), ('17', 4.725))],
    'smash': [[capa(G + f'breaking_0{n}.ogg', 0, 0.6, hp=120)] for n in (1, 2, 3, 5)],
    'airsoft': [[capa('bsb/0482.mp3', t, 0.24, hp=90)] for t in (0.195, 0.875, 1.565)],
    'rifle': [[capa(f'bsb/{n}.mp3', 0.065, 0.55, hp=40)] for n in (2853, 2854)],
    'shout': [[capa('voz/345078.mp3', 0.02, 0.24, hp=90)], [capa('voz/345078.mp3', 0.02, 0.24, hp=90, tono=0.94)]],
    'hey': [[capa('voz/345083.mp3', 0.105, 0.36, hp=90)]],
    'card': [[capa(K + f'card-slide-{n}.ogg', t, 0.2, hp=150)] for n, t in ((1, 0.14), (2, 0.05), (3, 0.06), (4, 0.075), (6, 0.16), (5, 0.105))],
    'toss': [[capa(K + f'dice-throw-{n}.ogg', t, 0.32, hp=120)] for n, t in ((1, 0.03), (2, 0), (3, 0.05))],
    'click': [],
    'photo': [[capa('photo.ogg', 0.11, 0.7, hp=100)], [capa('bsb/0307.mp3', 0.02, 0.4, hp=100)]],
    'whip': [[capa(S + n + '.flac', t, 0.26, hp=80, tono=1.15)] for n, t in (('05', 0.03), ('17', 0.03), ('21', 0.05), ('13', 0.09))],
    'lash': [[capa(S + '05.flac', 0.03, 0.2, 0.5, hp=80, tono=1.2), capa(f'bsb/{n}.mp3', t, 0.4, 1, 0.06, hp=120)]
             for n, t in ((2949, 0.255), (2950, 0.225), (2951, 0.295), (2962, 0.6))],
    'yarn': [[capa(RPG + 'inventory/cloth.wav', 0.02, 0.28)], [capa(RPG + 'inventory/cloth-heavy.wav', 0.02, 0.26)],
             [capa(RPG + 'inventory/cloth.wav', 0.02, 0.28, tono=1.15)]],
    'kick': [[capa('bsb/1044.mp3', t, 0.3, hp=45)] for t in (0.3, 2.41, 5.22, 7.97, 10.71)],
}


def leer(archivo, _memo={}):
    if archivo not in _memo:
        raw = subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-i', str(fuentes / archivo), '-f', 'f32le', '-ac', '1',
                              '-ar', str(R), 'pipe:1'], capture_output=True, check=True).stdout
        _memo[archivo] = np.frombuffer(raw, '<f4').astype(float)
    return _memo[archivo]


def cortar(c):
    a = leer(c['archivo'])[int(c['desde'] * R):int((c['desde'] + c['largo'] * c['tono']) * R)]
    if c['tono'] != 1:
        a = signal.resample(a, int(len(a) / c['tono']))
    a = signal.sosfilt(signal.butter(2, c['hp'], 'hp', fs=R, output='sos'), a)
    if c['lp']:
        a = signal.sosfilt(signal.butter(2, c['lp'], 'lp', fs=R, output='sos'), a)
    n, sube = len(a), int(0.0015 * R)
    a[:sube] *= np.linspace(0, 1, sube)
    baja = int(n * 0.45)
    a[-baja:] *= np.cos(np.linspace(0, np.pi / 2, baja)) ** 2
    return a / (abs(a).max() + 1e-9) * c['nivel']


def peso(f):
    f = np.maximum(f, 1)
    return 12194**2 * f**4 / ((f**2 + 20.6**2) * np.sqrt((f**2 + 107.7**2) * (f**2 + 737.9**2)) * (f**2 + 12194**2)) * 1.2589


def volumen(a):
    w = np.fft.irfft(np.fft.rfft(a) * peso(np.fft.rfftfreq(len(a), 1 / R)), len(a))
    n = int(0.06 * R)
    return np.sqrt(np.convolve(w**2, np.ones(n) / n).max())


def mezclar(capas):
    partes = [(int(c['en'] * R), cortar(c)) for c in capas]
    out = np.zeros(max(i + len(a) for i, a in partes))
    for i, a in partes:
        out[i:i + len(a)] += a
    return out


# Un disparo de ráfaga dura poco: se separan los golpes de espejo de la réflex.
rafaga = leer('bsb/2392.mp3')
e = np.sqrt(np.convolve(rafaga**2, np.ones(441) / 441, 'same'))
picos, _ = signal.find_peaks(e, height=e.max() * 0.35, distance=int(0.11 * R))
print('ráfaga', [round(x / R, 3) for x in picos], file=sys.stderr)
tomas['click'] = [[capa('bsb/2392.mp3', max(0, x / R - 0.012), 0.17, hp=130)] for x in picos[1:7]]

junto, tabla = [], {}
pos = 0
for nombre, lista in tomas.items():
    tabla[nombre] = []
    for capas in lista:
        a = mezclar(capas)
        # Mismo volumen percibido en todas las tomas, sin tocar los picos: recortarlos ensucia la grabación.
        ganancia = min(0.07 / volumen(a), 0.95 / abs(a).max())
        a *= ganancia
        tabla[nombre].append([round(pos / R, 4), round(len(a) / R, 3)])
        print(f"{nombre:8} {len(a) / R:.2f}s vol {20 * np.log10(volumen(a)):.1f} pico {abs(a).max():.2f}", file=sys.stderr)
        junto += [a, np.zeros(int(0.03 * R))]
        pos += len(a) + int(0.03 * R)
todo = np.concatenate(junto)
with wave.open(str(salida), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(R)
    w.writeframes((np.clip(todo, -1, 1) * 32767).astype('<i2').tobytes())
print(json.dumps(tabla))
print(f'{salida.name} {len(todo) / R:.1f}s {salida.stat().st_size / 1e6:.2f} MB', file=sys.stderr)
