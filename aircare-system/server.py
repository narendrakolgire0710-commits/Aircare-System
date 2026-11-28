"""
AirCare - Smart Air Pollution Monitoring System
Lightweight HTTP Development Server
"""

import http.server
import socketserver
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Enable CORS and disable aggressive caching for dev testing
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        super().end_headers()

def main():
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print("=" * 65)
        print(f" AirCare – Smart Air Pollution Monitoring & Awareness Platform")
        print(f" Academic EVS Engineering College Project Server")
        print("=" * 65)
        print(f" Server running at: http://localhost:{PORT}")
        print(f" Document Root:     {DIRECTORY}")
        print("=" * 65)
        print(" Press Ctrl+C to terminate the server.\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server cleanly...")
            httpd.shutdown()

if __name__ == '__main__':
    main()
