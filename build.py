from pathlib import Path
import re,base64
d=Path('src')
s=(d/'index.html').read_text()
s=s.replace('  <link rel="manifest" href="game.webmanifest">','')
for f in d.glob('*.js'):
 s=s.replace(f'<script src="{f.name}"></script>','<script>\n'+f.read_text()+'\n</script>')
for pat,m in [('*.png','image/png'),('*.woff2','font/woff2')]:
 for f in d.glob(pat):
  s=s.replace(f.name,f'data:{m};base64,'+base64.b64encode(f.read_bytes()).decode())
for f in (d/'music').glob('*.mp3'):
 s=s.replace('music/'+f.name,'data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode())
for f in d.glob('*.txt'):s=s.replace('</html>','<!--'+f.read_text()+'-->\n</html>')
Path('Hodor-Contraataque.html').write_text(s)
