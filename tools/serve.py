"""Servidor local. Sin caché, para que el navegador nunca mezcle scripts de versiones distintas."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

src = Path(__file__).resolve().parent.parent / 'src'


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        # Al abrir la página descarta lo que haya quedado de antes. No toca las partidas guardadas.
        if self.path.split('?')[0] in ('/', '/index.html'):
            self.send_header('Clear-Site-Data', '"cache"')
        super().end_headers()

    def send_head(self):
        del self.headers['If-Modified-Since']
        return super().send_head()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
print(f'http://localhost:{port}', flush=True)
ThreadingHTTPServer(('', port), partial(Handler, directory=str(src))).serve_forever()
