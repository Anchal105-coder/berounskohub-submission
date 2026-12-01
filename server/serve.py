# Local web server for the website, with gzip like production.
# It also answers /api/gemini (see gemini.py).
# Run in the project root:  python server/serve.py
# Then open  http://localhost:8000   (stop with Ctrl+C)
import gzip
import io
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

sys.dont_write_bytecode = True  # no __pycache__ folder in the project
import gemini

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
PORT = 8000
if len(sys.argv) > 1:
    PORT = int(sys.argv[1])
COMPRESS = ('.html', '.css', '.js', '.json', '.svg', '.xml', '.txt', '.webmanifest')


class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    # File types sent to the browser
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({
        '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.html': 'text/html; charset=utf-8',
        '.json': 'application/json; charset=utf-8',
        '.webmanifest': 'application/manifest+json',
        '.woff2': 'font/woff2',
        '.webp': 'image/webp',
    })

    def do_GET(self):
        if self.path.split('?')[0] == gemini.ENDPOINT:
            gemini.answer_get(self)
        else:
            super().do_GET()

    def do_POST(self):
        if self.path.split('?')[0] == gemini.ENDPOINT:
            gemini.answer_post(self)
        else:
            self.send_error(404)

    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            path = os.path.join(path, 'index.html')

        accepts_gzip = 'gzip' in self.headers.get('Accept-Encoding', '')
        is_text_file = path.endswith(COMPRESS) and os.path.isfile(path)
        if not accepts_gzip or not is_text_file:
            return super().send_head()

        with open(path, 'rb') as file:
            body = gzip.compress(file.read())
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Vary', 'Accept-Encoding')
        self.end_headers()
        return io.BytesIO(body)

    def log_message(self, message, *args):
        pass


class Server(ThreadingHTTPServer):
    # Stop a second server from using a busy port (Windows)
    allow_reuse_address = os.name != 'nt'


if __name__ == '__main__':
    try:
        server = Server(('127.0.0.1', PORT), partial(Handler, directory=SITE))
    except OSError:
        sys.exit('Port ' + str(PORT) + ' is already in use. A server may still be running: stop it first (Ctrl+C in its terminal).')
    print('Berounsko Hub is running at  http://localhost:' + str(PORT) + '   (Ctrl+C to stop)')
    if gemini.load_key():
        print('AI: on, a Gemini key was found.')
    else:
        print('AI: off, no Gemini key (see "AI features" in README.md). The site answers from its own data.')
    sys.stdout.flush()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('Stopped.')
