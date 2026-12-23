"""Atelier, sur cet ordinateur seulement : python3 -I atelier/serveur.py puis http://localhost:8766/atelier.html?go"""
import http.server, os, re
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '..', 'public', 'img')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a): super().__init__(*a, directory=ICI)
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_POST(s):
        m = re.fullmatch(r'/img/([a-z0-9-]+\.(?:webp|png|json))', s.path)
        if m:
            with open(os.path.join(IMG, m[1]), 'wb') as f: f.write(s.rfile.read(int(s.headers['Content-Length'])))
        s.send_response(200 if m else 400); s.end_headers()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8766), H).serve_forever()
