"""Run the game on this PC: python serve.py, then open http://localhost:8000"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    # Windows can report .js as plain text, which browsers refuse to run.
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".webmanifest": "application/manifest+json",
        ".woff2": "font/woff2",
    }


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
print(f"Phonics Search: http://localhost:{port}  (Ctrl+C to stop)")
try:
    ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=Path(__file__).parent)).serve_forever()
except KeyboardInterrupt:
    pass
