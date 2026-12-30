from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
root=Path(__file__).parent/'dist'
with ThreadingHTTPServer(('127.0.0.1',8211),partial(SimpleHTTPRequestHandler,directory=str(root))) as server:
 print('NEXUS http://127.0.0.1:8211 — Ctrl+C to stop')
 webbrowser.open('http://127.0.0.1:8211')
 server.serve_forever()
