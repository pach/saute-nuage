"""Sert le jeu sur le Wi-Fi, port 8765, en demandant au téléphone de toujours vérifier s'il a la dernière version."""
import http.server, os
RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'public')
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.js': 'text/javascript'}
    def __init__(s, *a): super().__init__(*a, directory=RACINE)
    def end_headers(s): s.send_header('Cache-Control', 'public, max-age=31536000, immutable' if '?v=' in s.path else 'no-cache'); super().end_headers()
http.server.ThreadingHTTPServer(('0.0.0.0', 8765), H).serve_forever()
