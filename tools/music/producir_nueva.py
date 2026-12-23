"""Render de la banda sonora nueva, determinista y sin muestras externas.

python3 producir_nueva.py [temas], con NumPy, SciPy y ffmpeg. Reutiliza algunas voces de producir.py.
"""
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import ndimage, signal

from partitura_nueva import acordes, notas, temas
from producir import R, env, filt, hz, tau, time, voice as voz_clasica

SALIDA = Path(__file__).resolve().parents[2] / 'src/assets/music/nueva'
sin, exp = np.sin, np.exp


def parejo(a, nivel=0.25):
    """Lleva todas las voces a la misma sonoridad en su tramo más fuerte."""
    w = min(len(a), 2205)
    fuerte = np.sqrt(ndimage.uniform_filter1d(a.astype('f8') ** 2, w).max())
    return (a * (nivel / (fuerte + 1e-9))).astype('f')


def armonicos(m, d, cola, desafines, peso, vibrato=0.003, ritmo=5.1, tope=9500):
    f, t = hz(m), time(d + cola)
    a = np.zeros(len(t))
    for i, det in enumerate(desafines):
        p = tau * f * (1 + det) * t - f * vibrato / ritmo * np.cos(tau * ritmo * t + i) * (1 - exp(-t * 2.5))
        for k in range(1, max(2, min(24, int(tope / f))) + 1):
            a += sin(k * p + 1.7 * i * k) * peso(k, k * f, t)
    return t, a


@lru_cache(maxsize=900)
def cuerda(m, largo, caida, brillo):
    """Cuerda pulsada de Karplus-Strong, afinada con un retardo fraccionario."""
    P, s = R / hz(m), 0.5 - 0.35 * brillo
    L = int(P - s)
    frac = P - s - L
    rng = np.random.default_rng(1000 + m)
    pua = filt(rng.normal(size=int(P) + 2), 2200 + 6500 * brillo)
    pua = pua - np.roll(pua, int(P * 0.17)) - pua.mean()
    x = np.zeros(round(largo * R))
    x[: len(pua)] = pua[: len(x)]
    den = np.zeros(L + 3)
    den[0] = 1
    den[L:] -= 10 ** (-3 * P / R / caida) * np.convolve([1 - s, s], [1 - frac, frac])
    return signal.lfilter([1], den, x)


@lru_cache(maxsize=1400)
def voz(v, m, d):
    f = hz(m)
    if v == 'strings':
        t, a = armonicos(m, d, 0.5, [-0.006, 0.0008, 0.0055], lambda k, h, t: exp(-h / 4800) / k)
        a *= env(t, d, 0.03 if d < 0.3 else 0.1, 0.16)
    elif v == 'choir':
        formantes = [(620, 150, 1), (1080, 190, 0.55), (2650, 320, 0.22), (3400, 400, 0.1)]
        peso = lambda k, h, t: 0.03 / k + sum(g * exp(-(((h - c) / w) ** 2)) for c, w, g in formantes) / k**0.4
        t, a = armonicos(m, d, 0.7, [-0.008, 0, 0.007], peso, 0.005, 4.6, 5200)
        a *= env(t, d, 0.13, 0.24)
    elif v == 'brass':
        peso = lambda k, h, t: exp(-h / (650 + 3900 * (1 - exp(-t * 22)) * exp(-t * 1.1))) / k**0.75
        t, a = armonicos(m, d, 0.3, [-0.003, 0.0035], peso, 0.002, 5.4)
        a = np.tanh(0.9 * a) * env(t, d, 0.025, 0.07)
    elif v == 'cuerda':
        a = cuerda(m, d + 0.9, 3.4 if m < 70 else 2.8, 0.75)
        t = time(d + 0.9)[: len(a)]
        a = a[: len(t)] + 0.5 * filt(a[: len(t)], 260)
        a = a * env(t, d + 0.12, 0.001, 0.18)
    elif v in ('riff', 'muda'):
        muda = v == 'muda'
        largo = d + 0.12
        a = sum(g * cuerda(m + i, largo, 0.32 if muda else 3.5, 0.35 if muda else 0.8) for i, g in [(0, 1), (7, 0.85), (12, 0.5)])
        a = np.tanh(a / np.abs(a).max() * (7 if muda else 11))
        a = filt(filt(filt(a, 95, 'highpass'), 3900), 5200)
        t = time(largo)[: len(a)]
        a = a[: len(t)] * env(t, d, 0.002, 0.03)
    elif v == 'bajo':
        t = time(d + 0.12)
        p = tau * f * t
        a = sum(sin(k * p) * exp(-t * k * 1.6) / k**0.9 for k in range(1, 13))
        a = np.tanh(1.5 * a) + 0.75 * sin(p) + 0.12 * exp(-t * 90) * sin(9.1 * p)
        a *= env(t, d, 0.003, 0.035) * (0.65 + 0.35 * exp(-t * 6))
    else:
        a = voz_clasica(v, m, d)
    return parejo(a)


def parche(t, f, caida, golpe, tono=1.0, seco=60):
    """Parche afinado: cae de tono al golpear y suma el ruido de la mano o el palo."""
    rng = np.random.default_rng(int(f * 10))
    a = sin(tau * (f * t + tono * 0.6 * (1 - exp(-t * 42)))) * exp(-t * caida)
    a += 0.42 * sin(tau * 1.59 * f * t) * exp(-t * caida * 1.7) + 0.2 * sin(tau * 2.14 * f * t) * exp(-t * caida * 2.4)
    return a + golpe * filt(rng.normal(size=len(t)), 900, 'highpass') * exp(-t * seco)


@lru_cache(maxsize=160)
def golpe(v, j):
    rng = np.random.default_rng(100 * j + sum(map(ord, v)))
    t = time({'crash': 2.8, 'reversa': 1.9, 'impacto': 3, 'ride': 1.1, 'timbal': 1.6, 'campana': 1.6}.get(v, 0.6))
    ruido = rng.normal(size=len(t))
    if v == 'bombo':
        a = np.tanh(2.1 * sin(tau * (47 * t + 2.9 * (1 - exp(-t * 52)))) * exp(-t * 8)) + 0.3 * filt(ruido, 2500, 'highpass') * exp(-t * 260)
    elif v == 'caja':
        a = sin(tau * (186 * t + 0.8 * (1 - exp(-t * 70)))) * exp(-23 * t) + 0.45 * sin(tau * 331 * t) * exp(-30 * t)
        a = np.tanh(1.5 * a + filt(ruido, 1600, 'highpass') * (0.75 * exp(-15 * t) + 0.3 * exp(-70 * abs(t - 0.012))))
    elif v == 'aro':
        a = (sin(tau * 1720 * t) + 0.6 * sin(tau * 2510 * t) + 0.5 * sin(tau * 480 * t)) * exp(-75 * t)
    elif v == 'palma':
        a = sum(filt(ruido, [900, 5200], 'bandpass') * exp(-(95 + 30 * k) * np.abs(t - 0.004 - k * 0.0075 * (1 + 0.2 * j))) for k in range(3))
    elif v in ('chico', 'repique', 'piano'):
        f, c, g, tono = dict(chico=(392, 26, 0.35, 0.5), repique=(262, 17, 0.5, 0.8), piano=(98, 9, 0.3, 1.3))[v]
        a = parche(t, f * (1 + 0.012 * j), c, g, tono)
    elif v == 'madera':
        a = (sin(tau * 1120 * t) + 0.55 * sin(tau * 1840 * t)) * exp(-62 * t) + 0.1 * ruido * exp(-300 * t)
    elif v in ('tom', 'tomba'):
        a = parche(t, 118 if v == 'tom' else 76, 8, 0.28, 1.4)
    elif v == 'timbal':
        a = parche(t, 65.4, 3.2, 0.2, 0.7)
    elif v == 'tecla':
        a = filt(ruido, [1800, 7600], 'bandpass') * (exp(-260 * t) + 0.7 * exp(-300 * np.abs(t - 0.031))) + 0.25 * sin(tau * (980 + 90 * j) * t) * exp(-140 * t)
    elif v == 'campana':
        a = sum(sin(tau * 1975 * r * t) * exp(-(2.6 + 2 * r) * t) / r for r in [1, 2.76, 5.4])
    elif v == 'maraca':
        a = filt(ruido, 5200, 'highpass') * np.minimum(1, t / 0.012) * exp(-52 * t)
    elif v == 'impacto':
        a = 1.3 * sin(tau * (34 * t + 2.2 * (1 - exp(-t * 14)))) * exp(-t * 2.1) + 0.6 * filt(ruido, 700) * exp(-t * 5)
    else:
        a = filt(ruido, 6200 if v == 'hat' else 4200, 'highpass')
        a += sum(0.09 * sin(tau * h * t) for h in [5307, 6411, 7221, 8820, 9641])
        a *= exp(-t * dict(hat=62, abierto=12, crash=2.3, reversa=2.4, ride=5)[v])
        if v == 'ride':
            a += 0.5 * sin(tau * 3170 * t) * exp(-20 * t)
        if v == 'reversa':
            a = a[::-1]
    a = a * np.minimum(1, t * 2500) * np.minimum(1, (t[-1] - t) * 100)
    return (a / np.abs(a).max()).astype('f')


# Densidad de cada bloque.
NIVEL = dict(intro=1, a=2, b=2.7, a2=2.7, c=2, quiebre=0.4, subida=1.6, d=4, b2=3.5, union=4)
# Sonoridad de cada mitad de bloque, en dB.
SONORIDAD = dict(intro=(-20, -18), a=(-17, -16.8), b=(-16, -16), a2=(-16, -15.8), c=(-16.8, -16.5), quiebre=(-19.5, -19),
                 subida=(-18.5, -16), d=(-14.4, -14.4), b2=(-15, -14.7), union=(-14.4, -14.2))


def bateria(s, bloque, b, rng):
    """Golpes de un compás: instrumento, paso, volumen y paneo."""
    n, r, nivel = s['n'], s['ritmo'], NIVEL[bloque]
    lleno, out = nivel >= 3.5, []
    add = lambda v, x, vol, pan=0.0: out.append((v, x, vol, pan))
    if bloque == 'quiebre':
        if b % 2 == 0:
            add('timbal' if r == 'juicio' else 'tomba', 0, 0.2)
        for x in range(2, n, 4):
            add('maraca', x, 0.05, 0.35)
        return out
    if bloque == 'subida':
        # Redoble que se cierra: negras, corcheas y semicorcheas.
        paso = [4, 4, 4, 2, 2, 2, 1, 1][b]
        for x in range(0, n, paso):
            add('caja', x, 0.09 + 0.028 * b + (0.05 if x % 4 == 0 else 0), 0.05)
        for x in range(0, n, 4):
            add('bombo', x, 0.24 + 0.03 * b)
        return out
    # Percusión propia de cada tema, desde la introducción.
    fuerza = [0.75, 1, 1.15][(nivel >= 2) + lleno]
    if r == 'suave':
        for x in range(0, n, 2):
            add('maraca', x, 0.055 * fuerza * (1.4 if x % 4 else 1), 0.4)
        if nivel >= 2:
            add('aro', 8, 0.13, -0.25)
        if lleno:
            for x in (0, 4, 8, 12):
                add('ride', x, 0.06, 0.45)
    elif r == 'candombe':
        for x in range(n):
            if x % 4:
                add('chico', x, (0.15 if x % 4 == 1 else 0.09) * fuerza, 0.5)
            if x in (0, 3, 6, 10, 12):
                add('madera', x, 0.1 * fuerza, -0.55)
            if x in (0, 6, 8, 14):
                add('piano', x, (0.3 if x in (0, 8) else 0.2) * fuerza, -0.15)
            if x % 4 and rng.random() < (0.3 if nivel < 2 else 0.45):
                add('repique', x, rng.uniform(0.09, 0.19) * fuerza, 0.15)
    elif r == 'marea':
        for x in range(n):
            add('maraca', x, (0.1 if x % 3 == 0 else 0.045) * fuerza, 0.45)
        for x in (0, 4, 6, 9):
            add('madera', x, 0.075 * fuerza, -0.5)
        if nivel >= 2:
            for x in (3, 9, 11) if b % 2 else (3, 9):
                add('repique', x, 0.12 * fuerza, 0.2)
    elif r == 'oficina':
        for x in range(n):
            if rng.random() < 0.82:
                add('tecla', x, (0.15 if x in (0, 4, 8, 11) else 0.075) * fuerza, 0.45 if x % 2 else -0.45)
        if b % 2:
            add('campana', n - 2, 0.05 * fuerza, 0.6)
    elif r == 'neon':
        for x in range(0, n, 1 if nivel >= 2.5 else 2):
            add('hat', x, (0.09 if x % 4 == 2 else 0.05) * fuerza, -0.35)
        if nivel >= 2:
            for x in (4, 12):
                add('palma', x, 0.2 * fuerza, 0.12)
    elif r == 'juicio':
        add('timbal', 0, 0.36 * fuerza)
        for x in (10, 12, 14) if b % 2 else (8,):
            add('timbal', x, 0.2 * fuerza)
    elif r == 'palmas':
        for x in (4, 8, 12):
            add('palma', x, 0.26 * fuerza, -0.4)
        for x in (2, 6, 7, 10, 14, 15) if b % 2 else (2, 6, 10, 14):
            add('palma', x, 0.14 * fuerza, 0.5)
        for x in (0, 3, 6, 8, 11, 14):
            add('piano', x, 0.2 * fuerza, 0.05)
            if x % 2:
                add('repique', x + 1, 0.13 * fuerza, -0.1)
    if nivel < 2:
        return out
    # Batería común: acentos, fantasmas y remates.
    bombos = [0, 4, 8, 12] if lleno and r == 'neon' else list(s['kick'])
    if lleno and r in ('juicio', 'palmas') and b % 2:
        bombos = list(range(0, n))
    for x in bombos:
        add('bombo', x, (0.62 if x == 0 else 0.5) * (0.62 if len(bombos) == n and x % 2 else 1) * (0.8 if r == 'suave' else 1))
    for x in s['snare']:
        if r != 'suave' or nivel >= 2.5 or b > 3:
            add('caja', x, 0.42 if lleno else 0.34, 0.06)
    if nivel >= 2.5:
        for x in (s['snare'][0] + 3, s['snare'][-1] - 1):
            if x < n and x not in s['snare']:
                add('caja', x, 0.07, -0.12)
    if r != 'neon':
        for x in range(0, n, 2):
            add('abierto' if x == n - 2 and b % 2 else 'hat', x, (0.1 if x % 4 else 0.07) * (1.15 if lleno else 0.9), -0.38)
    if lleno:
        for x in range(0, n, 4):
            add('ride', x, 0.075, 0.42)
        if b % 4 == 0:
            add('crash', 0, 0.2, 0.3 if b else -0.3)
    elif b == 0:
        add('crash', 0, 0.14, 0.25)
    if b == 3 or b == 7:
        largo = 3 if b == 3 else min(8, n // 2)
        for j in range(largo):
            v = ['caja', 'caja', 'tom', 'tom', 'tom', 'tomba', 'tomba', 'tomba'][j * 8 // largo]
            add(v, n - largo + j, (0.16 + 0.03 * j) * (1.1 if lleno else 0.85), -0.5 + j / largo)
    return out


def escala_de(s):
    return {m % 12 for p in 'abcd' for c in s[p] for m, _ in notas(c) if m}


def debajo(m, escala, acorde):
    """Segunda voz: tercera o cuarta por debajo, primero si pertenece al acorde."""
    opciones = [m - k for k in (3, 4, 5) if (m - k) % 12 in escala]
    return next((x for x in opciones if x % 12 in acorde), opciones[0] if opciones else m - 12)


def adornar(linea, escala):
    """Notas de paso en las repeticiones, para que el tema no vuelva igual."""
    out = []
    for i, (m, d) in enumerate(linea):
        sig = next((x for x, _ in linea[i + 1:] if x), None)
        if m and sig and d >= 4 and abs(sig - m) >= 3:
            paso = [x for x in range(min(m, sig) + 1, max(m, sig)) if x % 12 in escala]
            cerca = sorted(paso, key=lambda x: abs(x - sig))[:2][::-1]
            out += [(m, d - len(cerca))] + [(x, 1) for x in cerca]
        else:
            out.append((m, d))
    return out


def render(i):
    s = temas[i]
    n, step, bloques = s['n'], 15 / s['bpm'], s['forma'].split()
    barras = 8 * len(bloques)
    N = round(barras * n * step * R)
    rng = np.random.default_rng(700 + i)
    musica, ritmo, sala, eco = [np.zeros((2, N), dtype='f') for _ in range(4)]
    bombos = np.zeros(N, dtype='f')
    escala, V = escala_de(s), s['voces']

    def put(bus, a, at, vol, pan=0.0, send=0.1, dub=0.0):
        ini = round(at * R) % N
        for ch, amp in enumerate([np.sqrt(1 - pan), np.sqrt(1 + pan)]):
            for pista, k in [(bus, 1), (sala, send), (eco, dub)]:
                if k:
                    z, l = a * (vol * amp * k), min(len(a), N - ini)
                    pista[ch, ini:ini + l] += z[:l]
                    if len(a) > l:
                        pista[ch, : len(a) - l] += z[l:]

    contra_previa = 64
    for barra in range(barras):
        k, b = divmod(barra, 8)
        bloque, inicio = bloques[k], barra * n * step
        parte = dict(intro='a', a2='a', b2='b', union='d', subida='b', quiebre='a').get(bloque, bloque)
        nivel, lleno = NIVEL[bloque], NIVEL[bloque] >= 3.5
        acorde = s['motivo_acordes'][b] if bloque == 'quiebre' else acordes[s['acordes'][parte][b]]
        siguiente = acordes[s['acordes'][parte][(b + 1) % 8]][0]
        raiz, *voces = acorde
        while raiz < 28:
            raiz += 12
        if bloque == 'subida':
            raiz = acordes[s['acordes']['a'][7]][0]
        pcs = {x % 12 for x in voces}

        def tocar(v, m, x, largo, vol, pan=0.0, send=0.22, dub=0.0):
            vivo = rng.uniform(0.92, 1.06)
            en = inicio + step * x + rng.uniform(0, 0.006)
            put(musica, voz(v, int(m), round(largo * step, 3)), en, vol * vivo, pan, send, dub)

        # Colchón: el timbre cambia según el bloque.
        capa = dict(intro=['pad'], a=['pad'], a2=['pad'], b=['strings'], c=['pad', 'choir'], quiebre=['strings', 'choir'],
                    subida=['strings'], d=['strings', 'choir'], b2=['strings'], union=['strings', 'choir'])[bloque]
        for j, m in enumerate(voces):
            for l, v in enumerate(capa):
                tocar(v, m + 12 * (l and lleno), j * 0.08, n - 0.15, (0.058 if len(capa) == 1 else 0.046), [-0.6, 0.55, -0.25, 0.35][j], 0.4)
        # Base rítmica armónica en los bloques tranquilos.
        if bloque in ('a', 'c', 'quiebre') or i in (0, 2):
            for j, m in enumerate(voces[:3]):
                tocar(V['base'], m, j * 0.22, n * 0.7, 0.05, -0.3, 0.34, 0.1)
        # Bajo, con nota de aproximación al acorde que viene.
        if bloque != 'intro' or b >= 4:
            pasos = [0, n // 2] if bloque in ('quiebre', 'intro') else list(range(0, n, 2)) if bloque == 'subida' else s['bass']
            for j, x in enumerate(pasos):
                fin = pasos[j + 1] if j + 1 < len(pasos) else n
                m = raiz + (12 if j % 3 == 2 else 0)
                if j == len(pasos) - 1 and j and b % 2 and siguiente != acorde[0] and nivel >= 2:
                    m = siguiente + (1 if siguiente < raiz else -1)
                    m += 12 if m < 28 else 0
                tocar('bajo', m, x, (fin - x) * 0.86, 0.15 if i else 0.12, 0, 0.02)
        # Arpegio, y una segunda capa más rápida en el estribillo.
        if bloque != 'quiebre':
            for j, g in enumerate(s['arp']):
                if 2 * j >= n or (bloque == 'intro' and b < 4 and j % 2):
                    continue
                m = voces[g] + (12 if voces[g] < 60 or bloque in ('subida', 'c') else 0)
                tocar(V['arp'], m, 2 * j, 1.7, 0.062 if j % 2 else 0.08, 0.55 if j % 2 else -0.5, 0.34, 0.25)
        if lleno or (bloque == 'subida' and b >= 4):
            for x in range(1, n, 2):
                tocar(V['arp'], voces[(x // 2 + b) % 4] + 12, x, 0.9, 0.04, -0.62 if x % 4 == 1 else 0.62, 0.3, 0.2)
        if bloque == 'subida':
            for x in range(0, n, 2):
                tocar('strings', voces[(x // 2) % 4] + 12 * (b // 4), x, 1.5, 0.05 + 0.007 * b, 0.25 if x % 4 else -0.25, 0.3)

        # Melodía y su segunda voz.
        if bloque == 'quiebre':
            linea = s['motivo'][b]
        elif bloque == 'subida':
            linea = []
        elif bloque == 'intro':
            linea = notas(s['a'][b - 4])[:3] if b >= 4 else []
        else:
            linea = notas(s[parte][b])
            if bloque in ('a2', 'b2'):
                linea = adornar(linea, escala)
        lider = V['a'] if bloque in ('intro', 'a2') else 'cuerda' if bloque == 'quiebre' else V[parte]
        fuerza = dict(intro=0.13, a=0.25, a2=0.25, b=0.24, c=0.25, quiebre=0.24, d=0.26, b2=0.25, union=0.24, subida=0)[bloque]
        x = 0
        for m, d in linea:
            if m:
                acento = 1 if x == 0 else 0.84 if d <= 2 else 0.95
                pulsada = lider == 'cuerda'
                tocar(lider, m, x, d * 0.95, fuerza * acento * (1.7 if pulsada else 1), -0.05, 0.36, 0.26)
                if pulsada:
                    # La cuerda se apaga rápido: otra voz sostiene la nota.
                    tocar('keys' if bloque == 'quiebre' else 'guitar' if i == 6 else 'glass', m, x, d * 0.95, fuerza * acento * 0.62, 0.12, 0.36, 0.2)
                if bloque in ('b', 'd', 'b2') and d >= 2 and i:
                    tocar(lider, debajo(m, escala, pcs), x, d * 0.95, fuerza * 0.42, 0.42, 0.34, 0.1)
                if lleno and d >= 4:
                    tocar('brass' if i in (3, 4) else 'strings', m - 12, x, d * 0.9, 0.1, -0.4, 0.34)
                if bloque == 'quiebre' and d >= 4:
                    tocar('glass', m + 12, x + 2, 2, 0.05, 0.5, 0.5, 0.35)
            x += d
        # En el cierre vuelve el tema del principio, por debajo del estribillo.
        if bloque == 'union':
            x = 0
            for m, d in notas(s['a'][b]):
                if m:
                    tocar(V['a'], m - (12 if m > 74 else 0), x, d * 0.95, 0.15, 0.45, 0.34, 0.2)
                x += d
        # Contracanto en blancas: notas del acorde, por movimiento contrario.
        if bloque in ('a2', 'b2', 'c'):
            alturas = [m for m, d in linea for _ in range(d)]
            for x in (0, n // 2):
                arriba, luego = alturas[x], alturas[min(n - 1, x + n // 2 - 1)]
                rumbo = (luego or 0) - (arriba or 0)
                costo = lambda c: abs(c - contra_previa) + 5 * (arriba is not None and c % 12 == arriba % 12) + 3 * ((c - contra_previa) * rumbo > 0) + 2 * (c == contra_previa)
                contra_previa = min([c for c in range(54, 75) if c % 12 in pcs], key=costo)
                tocar(V['contra'], contra_previa, x, n / 2 - 0.3, 0.12, 0.38, 0.36, 0.08)
        # Guitarras en doble toma: apagadas en las vueltas y abiertas en el estribillo.
        if i and bloque in ('b', 'a2', 'd', 'b2', 'union'):
            v, golpes = ('muda' if bloque == 'a2' else 'riff'), s['riff']
            for j, x in enumerate(golpes):
                largo = ((golpes + [n])[j + 1] - x) * (0.9 if v == 'riff' else 0.5)
                for pan in (-0.75, 0.75):
                    tocar(v, raiz + 12, x + (0.07 if pan > 0 else 0), largo, (0.085 if lleno else 0.062) * (0.75 if i == 2 else 1), pan, 0.12)
        # Metales en los cortes del estribillo.
        if lleno and i in (3, 4, 5) and b % 2:
            for x in (n - 4, n - 2):
                for j, m in enumerate(voces[1:]):
                    tocar('brass', m, x, 1.4, 0.055, [-0.3, 0, 0.3][j], 0.3)
        # Rasgueo de guitarra en el duelo.
        if i == 6 and bloque in ('intro', 'a', 'c', 'quiebre'):
            for x in (0, 6, 8, 14):
                for j, m in enumerate(voces):
                    tocar('cuerda', m, x + j * 0.13, 2, 0.05, 0.35, 0.25)

        for v, x, vol, pan in bateria(s, bloque, b, rng):
            en = inicio + step * x + (rng.uniform(0, 0.004) if x else 0)
            put(ritmo, golpe(v, int(rng.integers(3))), en, vol * rng.uniform(0.9, 1.06), pan, 0.03 if v == 'bombo' else 0.2)
            if v == 'bombo':
                bombos[round(en * R) % N] += min(1, vol * 1.6)
        # Costuras entre bloques.
        proximo = bloques[(k + 1) % len(bloques)]
        if b == 7 and proximo != 'quiebre':
            put(ritmo, golpe('reversa', 0), inicio + n * step - 1.9, 0.13 if NIVEL[proximo] > 2 else 0.07, -0.2, 0.3)
        if b == 0 and bloque in ('d', 'quiebre', 'intro') and i:
            put(ritmo, golpe('impacto', 0), inicio, 0.4 if bloque == 'd' else 0.24, 0, 0.3)

    # Sala estéreo con cola circular, para que el final enlace con el principio.
    for c in range(2):
        t = time(2.5)
        ir = filt(filt(rng.normal(size=len(t)), 6800), 230, 'highpass') * exp(-3.1 * t) * (t > 0.018)
        ir /= np.linalg.norm(ir)
        mojada = signal.oaconvolve(sala[c], ir.astype('f'))
        musica[c] += mojada[:N]
        musica[c, : len(mojada) - N] += mojada[N:]
        for j in range(1, 5):
            musica[c] += np.roll(eco[(c + j) % 2], round((step * 3 * j + c * 0.013) * R)) * 0.58**j
    # El bombo abre lugar en la mezcla.
    hueco = np.minimum(1, signal.lfilter([1], [1, -exp(-1 / (0.09 * R))], bombos))
    mezcla = musica * (1 - 0.2 * hueco) + ritmo * 0.4
    mezcla = np.stack([filt(x, 30, 'highpass') for x in mezcla])
    mezcla += 0.3 * np.stack([filt(x, [1700, 6000], 'bandpass') for x in mezcla])
    mezcla = np.stack([filt(x, 13500) for x in mezcla])
    # La introducción se abre de a poco.
    pos = np.arange(N) / N * len(bloques)
    abre = np.clip(pos * 1.15, 0.25, 1)
    mezcla = mezcla * abre + np.stack([filt(x, 900) for x in mezcla]) * (1 - abre)
    puntos = []
    for k, x in enumerate(bloques):
        for mitad in (0, 1):
            de, hasta = (k + mitad / 2) / len(bloques), (k + (mitad + 1) / 2) / len(bloques)
            tramo = mezcla[:, int(de * N):int(hasta * N)]
            g = 10 ** (SONORIDAD[x][mitad] / 20) / np.sqrt(np.mean(tramo.mean(0) ** 2))
            puntos += [(de * len(bloques) + 0.004, g), (hasta * len(bloques) - 0.004, g)]
    # Dentro de un bloque la ganancia se desliza. Entre bloques cambia en el primer golpe.
    suave = [(x, g) for j, (x, g) in enumerate(puntos) if j % 4 in (0, 3)]
    mezcla *= np.interp(pos, *zip(*suave))
    # Mismo volumen que la banda clásica, con limitador.
    mezcla *= 0.17 / np.sqrt(np.mean(mezcla**2))
    mezcla = np.tanh(mezcla * 1.15) / 1.15
    pico = ndimage.maximum_filter1d(np.abs(mezcla).max(0), 441)
    freno = ndimage.uniform_filter1d(np.minimum(1, 0.8 / np.maximum(pico, 1e-6)), 441)
    mezcla *= freno
    mezcla *= min(0.86 / np.abs(mezcla).max(), 0.157 / np.sqrt(np.mean(mezcla**2)))
    borde = np.linspace(0, 1, 128)
    mezcla[:, :128] *= borde
    mezcla[:, -128:] *= borde[::-1]
    print(s['name'], round(N / R, 1), 's', bloques.index('d') / len(bloques), flush=True)
    SALIDA.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', 'pipe:0', '-metadata', 'title=' + s['name'],
         '-metadata', 'album=HODOR · La Barbacoa · Nueva', '-b:a', '144k', str(SALIDA / f'{i}.mp3')],
        input=mezcla.T.astype('<f4').tobytes(), check=True,
    )
    voz.cache_clear()
    cuerda.cache_clear()


if __name__ == '__main__':
    for i in map(int, sys.argv[1:]) if sys.argv[1:] else range(len(temas)):
        render(i)
