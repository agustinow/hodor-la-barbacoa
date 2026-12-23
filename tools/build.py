"""Arma Hodor-Contraataque.html, un único archivo que funciona sin servidor ni conexión."""
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / 'src'
mime = {'.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.wav': 'audio/wav'}


def text(name):
    return (src / name).read_text(encoding='utf-8')


def inline(match):
    file = src / match[0]
    return f'data:{mime[file.suffix]};base64,' + base64.b64encode(file.read_bytes()).decode()


html = text('index.html')
html = re.sub(r'\s*<link rel="manifest"[^>]*>', '', html)
html = re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>', lambda m: f'<style>\n{text(m[1])}</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: f'<script>\n{text(m[1])}</script>', html)
html = re.sub(r'assets/[\w./-]+\.(?:webp|png|woff2|mp3|wav)', inline, html)
# Las licencias de las tipografías viajan con el archivo.
licenses = ''.join(f'<!--{f.read_text(encoding="utf-8")}-->\n' for f in sorted((src / 'assets/fonts').glob('*.txt')))
html = html.replace('</html>', licenses + '</html>')

out = root / 'Hodor-Contraataque.html'
out.write_text(html, encoding='utf-8')
print(f'{out.name} · {out.stat().st_size / 1e6:.0f} MB')
