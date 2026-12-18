# Servidor local só para a captura das artes de divulgação (não mexe no jogo).
# Serve a raiz do repositório (para o HTML de captura importar o código do jogo da pasta "Rio Futevôlei 5.0")
# e aceita POST /salvar?arquivo=<nome.png> para gravar as capturas em fonte/atletas/ (ou fonte/assets/ com pasta=assets).
#   python servidor.py 8790
import http.server, os, sys, urllib.parse, base64

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
FONTE = os.path.abspath(os.path.join(AQUI, '..'))

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RAIZ, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        q = urllib.parse.parse_qs(u.query)
        if u.path != '/salvar' or 'arquivo' not in q:
            self.send_error(404); return
        nome = os.path.basename(q['arquivo'][0])
        pasta = {'assets': 'assets'}.get(q.get('pasta', ['atletas'])[0], 'atletas')
        n = int(self.headers.get('Content-Length', 0))
        corpo = self.rfile.read(n).decode('ascii')
        if corpo.startswith('data:'):
            corpo = corpo.split(',', 1)[1]
        destino = os.path.join(FONTE, pasta, nome)
        with open(destino, 'wb') as f:
            f.write(base64.b64decode(corpo))
        self.send_response(200); self.end_headers(); self.wfile.write(b'ok')

    def log_message(self, *a):
        pass

porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
http.server.ThreadingHTTPServer(('127.0.0.1', porta), H).serve_forever()
