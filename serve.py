"""Local preview server with correct MIME types for ES modules, GLB, and WebP."""
import http.server
import mimetypes
import socketserver

PORT = 8080

mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('model/gltf-binary', '.glb')
mimetypes.add_type('image/webp', '.webp')

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.css': 'text/css',
        '.glb': 'model/gltf-binary',
        '.gltf': 'model/gltf+json',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
    }

    def end_headers(self):
        # Avoid stale caching while iterating locally
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

if __name__ == '__main__':
    with socketserver.TCPServer(('0.0.0.0', PORT), Handler) as httpd:
        print(f'Serving ROV webpage at http://127.0.0.1:{PORT}/ (and on your local Wi-Fi IP)')
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nServer stopped.')

