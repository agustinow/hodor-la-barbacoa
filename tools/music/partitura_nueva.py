"""HODOR. Banda sonora nueva. Parte de los temas de partitura.py y les suma desarrollo.

Cada bloque ocupa ocho compases, en semicorcheas. `a` y `b` son las melodías originales,
`c` es una sección nueva y `d` el estribillo, escrito sobre los acordes de `a` para que
las dos melodías puedan sonar juntas. `quiebre` recuerda el motivo del menú en otro tono.
"""
from partitura import temas as originales, acordes as base

acordes = dict(base, EM=[28, 52, 56, 59, 64])
viejos = {t['name']: t for t in originales}


def compas(texto):
    return texto.split()


def partes(nombre, c, d, acordes_c, cambios=()):
    t = viejos[nombre]
    juntos = t['chords'].split()
    for i, nuevo in cambios:
        juntos[i] = nuevo
    return dict(
        name=nombre, bpm=t['bpm'], n=t['n'], kick=t['kick'], snare=t['snare'], bass=t['bass'], arp=t['arp'],
        a=t['a'], b=t['b'], c=c, d=d,
        acordes=dict(a=juntos[:8], b=juntos[8:], c=compas(acordes_c), d=juntos[:8]),
    )


temas = [
    dict(
        partes(
            'Última conexión',
            c=[
                '70:4 74:2 75:2 79:6 77:2', '77:4 74:4 70:6 72:2', '76:4 79:4 84:4 79:4', '81:6 77:2 74:8',
                '79:4 75:4 74:2 75:2 79:4', '81:6 79:2 77:4 72:4', '74:3 77:1 82:6 81:2 79:4', '76:4 73:4 69:6 -:2',
            ],
            d=[
                '74:4 77:4 81:6 79:2', '77:6 76:2 72:4 69:4', '79:6 76:2 74:4 72:4', '74:8 77:4 81:4',
                '82:2 81:6 77:4 74:4', '76:6 72:2 69:4 76:4', '79:3 77:1 74:4 70:4 74:4', '73:6 76:2 81:8',
            ],
            acordes_c='Eb Bb C D Eb F G A7',
        ),
        forma='intro a b c d union',
        voces=dict(a='keys', b='glass', c='strings', d='cuerda', contra='choir', arp='glass', base='keys'),
        ritmo='suave', transporte=0,
    ),
    dict(
        partes(
            'Ceniza en el patio',
            c=[
                '72:3 71:1 69:4 76:4 72:4', '77:4 76:2 72:2 69:6 72:2', '76:4 79:4 84:4 83:2 79:2', '83:6 79:2 74:8',
                '81:3 79:1 76:4 72:4 76:4', '81:4 77:4 76:2 77:2 81:4', '79:4 76:2 71:2 67:4 71:4', '75:6 69:2 66:4 -:4',
            ],
            d=[
                '76:3 79:1 83:6 81:2 79:4', '78:2 79:2 76:4 71:6 74:2', '77:6 76:2 72:4 69:4', '71:4 76:4 79:6 78:2',
                '79:3 76:1 74:4 76:4 79:4', '77:6 74:2 81:4 77:4', '83:4 79:2 78:2 76:4 74:4', '75:4 78:4 83:6 -:2',
            ],
            acordes_c='A F C GM A F E B7',
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='cuerda', b='guitar', c='strings', d='guitar', contra='strings', arp='cuerda', base='keys'),
        ritmo='candombe', riff=[0, 3, 6, 11], transporte=2,
    ),
    dict(
        partes(
            'Salitre en los cables',
            c=[
                '77:3 75:1 73:2 80:6', '75:4 72:2 68:6', '70:2 73:2 78:2 77:4 75:2', '73:6 70:4 73:2',
                '80:3 78:1 77:2 84:4 80:2', '82:4 80:2 75:6', '78:4 77:2 73:4 70:2', '69:4 72:2 75:4 -:2',
            ],
            d=[
                '77:4 80:2 85:4 84:2', '82:6 78:2 77:2 73:2', '80:4 77:2 73:4 75:2', '72:6 75:2 80:4',
                '82:4 80:2 77:4 73:2', '78:6 82:2 85:4', '87:4 85:2 82:4 78:2', '81:6 77:4 -:2',
            ],
            acordes_c='Db Ab Ebm Gb Db Ab Gb F7',
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='glass', b='guitar', c='cuerda', d='strings', contra='choir', arp='cuerda', base='keys'),
        ritmo='marea', riff=[0, 6], transporte=-4,
    ),
    dict(
        partes(
            'Experiencia excluyente',
            c=[
                '69:4 73:2 78:4 76:2 73:2', '76:4 75:2 73:4 68:4', '69:2 74:2 77:4 81:4 77:2', '76:6 73:2 69:4 -:2',
                '78:4 81:2 85:4 81:4', '83:6 78:2 75:4 71:2', '76:2 80:2 83:4 80:4 76:2', '78:4 75:4 72:2 68:4',
            ],
            d=[
                '80:4 76:2 73:2 75:4 76:2', '80:3 81:1 80:2 76:4 73:4', '81:4 80:2 76:4 73:2 76:2', '78:4 75:2 72:4 68:4',
                '73:2 76:2 80:4 85:4 83:2', '83:4 78:2 75:4 78:4', '85:4 81:2 80:2 76:4 73:2', '84:4 80:4 75:2 -:4',
            ],
            acordes_c='Fs Cs D Ad Fs B EM Gs7',
            cambios=[(10, 'EM')],
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='mallet', b='organ', c='strings', d='brass', contra='organ', arp='mallet', base='mallet'),
        ritmo='oficina', riff=[0, 4, 8, 12], transporte=-1,
    ),
    dict(
        partes(
            'Micrófono abierto',
            c=[
                '74:4 77:2 81:2 79:4 77:4', '76:6 72:2 69:8', '72:2 77:2 81:4 79:2 77:2 76:4', '79:6 76:2 72:4 74:4',
                '77:4 81:2 86:2 84:4 81:4', '84:6 81:2 76:8', '74:4 77:4 82:4 81:4', '80:4 76:4 71:4 -:4',
            ],
            d=[
                '76:3 79:1 84:4 83:2 81:2 76:4', '77:4 81:4 84:6 81:2', '79:3 76:1 79:4 76:4 79:4', '83:6 81:2 79:4 74:4',
                '84:4 83:2 81:2 76:6 81:2', '81:2 77:2 76:4 72:4 77:4', '77:3 81:1 86:4 84:4 81:4', '80:4 83:4 76:6 -:2',
            ],
            acordes_c='D A F C D A Bb E7',
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='pulse', b='guitar', c='brass', d='guitar', contra='strings', arp='pulse', base='keys'),
        ritmo='neon', riff=[0, 7, 10], transporte=7 - 12,
    ),
    dict(
        partes(
            'Apelación final',
            c=[
                '74:3 70:1 67:4 74:4 79:4', '76:6 72:2 67:4 72:4', '77:3 76:1 72:4 77:4 81:4', '82:6 81:2 77:8',
                '79:4 82:4 86:4 82:2 79:2', '87:4 86:2 82:2 79:6 75:2', '76:4 81:4 85:4 81:4', '79:4 76:4 73:4 -:4',
            ],
            d=[
                '74:4 77:2 81:2 86:4 81:4', '82:6 79:2 75:8', '77:4 81:4 84:2 82:2 81:4', '79:4 76:4 73:4 76:4',
                '82:6 81:2 77:4 74:4', '79:2 82:2 86:4 82:4 79:4', '81:6 79:2 76:4 74:4', '73:4 76:2 79:2 81:4 -:4',
            ],
            acordes_c='G C F Bb G Eb A7 A7',
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='organ', b='guitar', c='choir', d='guitar', contra='choir', arp='cuerda', base='organ'),
        ritmo='juicio', riff=[0, 2, 5, 8, 13], transporte=0,
    ),
    # El duelo de Las Caras. Cadencia andaluza, palmas y guitarra.
    dict(
        name='Chat, clipead esto', bpm=152, n=16,
        kick=[0, 3, 6, 8, 11, 14], snare=[4, 12], bass=[0, 2, 3, 6, 8, 10, 11, 14], arp=[0, 1, 2, 3, 2, 1, 3, 2],
        a=[
            '76:2 77:1 76:1 72:4 69:4 72:4', '74:2 76:1 74:1 71:4 67:4 71:4', '72:2 74:1 72:1 69:4 65:4 69:4', '68:4 71:2 74:2 76:6 -:2',
            '81:3 79:1 76:4 84:4 81:4', '83:3 81:1 79:4 74:4 79:4', '81:2 79:1 77:1 76:4 77:4 72:4', '76:2 77:2 76:2 74:2 71:4 68:4',
        ],
        b=[
            '77:6 76:2 72:4 77:4', '79:6 77:2 74:4 71:4', '76:4 81:4 84:6 81:2', '83:2 84:2 83:2 81:2 76:8',
            '81:4 77:4 84:4 81:4', '83:4 79:4 86:4 83:4', '80:4 83:2 86:2 88:4 86:4', '88:2 86:2 83:2 80:2 76:4 -:4',
        ],
        c=[
            '74:4 77:4 81:6 79:2', '76:4 72:4 69:8', '74:3 77:1 82:4 81:4 77:4', '80:6 76:2 71:8',
            '86:4 81:4 77:4 81:4', '84:6 83:2 81:4 76:4', '77:2 76:2 77:2 81:2 84:4 81:4', '83:4 80:4 76:4 -:4',
        ],
        d=[
            '69:2 76:2 81:4 79:2 81:2 84:4', '83:4 79:2 77:2 79:4 74:4', '81:4 77:2 76:2 77:4 72:4', '80:3 81:1 80:2 77:2 76:4 71:4',
            '84:4 83:2 81:2 88:4 84:4', '86:4 83:2 81:2 79:4 83:4', '84:2 83:2 81:2 79:2 77:4 81:4', '80:2 83:2 86:2 83:2 80:4 -:4',
        ],
        acordes=dict(
            a=compas('A GM F EM A GM F EM'), b=compas('F GM A A F GM EM EM'),
            c=compas('D A Bb EM D A F EM'), d=compas('A GM F EM A GM F EM'),
        ),
        forma='intro a b a2 c quiebre subida d b2 union',
        voces=dict(a='cuerda', b='guitar', c='strings', d='guitar', contra='pulse', arp='pulse', base='cuerda'),
        ritmo='palmas', riff=[0, 3, 6, 8, 11, 14], transporte=7 - 12,
    ),
]


def notas(compas):
    """Pares (altura o None, duración)."""
    return [(None if a == '-' else int(a), int(b)) for a, b in (x.split(':') for x in compas.split())]


def ajustar(compas, n):
    """Lleva un compás de 16 a otra medida sin perder notas ni pasarse."""
    pares = notas(compas)
    ideal = [d * n / 16 for _, d in pares]
    largo = [max(1, int(x)) for x in ideal]
    while sum(largo) < n:
        k = max(range(len(largo)), key=lambda i: ideal[i] - largo[i])
        largo[k] += 1
    while sum(largo) > n:
        k = max(range(len(largo)), key=lambda i: largo[i] - ideal[i] if largo[i] > 1 else -9)
        largo[k] -= 1
    return [(m, d) for (m, _), d in zip(pares, largo)]


# El motivo del menú, transportado al tono de cada piso.
for t in temas:
    menu = viejos['Última conexión']
    t['motivo'] = [[(m and m + t['transporte'], d) for m, d in ajustar(c, t['n'])] for c in menu['a']]
    t['motivo_acordes'] = [[x + t['transporte'] for x in acordes[k]] for k in menu['chords'].split()[:8]]


def revisar():
    """Medidas completas y choques de semitono entre melodía y acorde, o entre `a` y `d`."""
    for t in temas:
        for parte in 'abcd':
            assert len(t[parte]) == 8 and len(t['acordes'][parte]) == 8, (t['name'], parte)
            for i, c in enumerate(t[parte]):
                assert sum(d for _, d in notas(c)) == t['n'], (t['name'], parte, i, c)
                acorde = {x % 12 for x in acordes[t['acordes'][parte][i]]}
                for m, d in notas(c):
                    if m and d >= 4 and m % 12 not in acorde and (m - 1) % 12 in acorde:
                        print('roce', t['name'], parte, i + 1, m, 'sobre', t['acordes'][parte][i])
        for i in range(8):
            lineas = []
            for parte in 'ad':
                fila = []
                for m, d in notas(t[parte][i]):
                    fila += [m] * d
                lineas.append(fila)
            choque = sum(1 for x, y in zip(*lineas) if x and y and (x - y) % 12 in (1, 11))
            if choque > 2:
                print('choque a+d', t['name'], i + 1, choque, 'pasos')


if __name__ == '__main__':
    revisar()
