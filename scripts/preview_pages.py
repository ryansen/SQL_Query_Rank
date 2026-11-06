"""Preview the public artifact at the same subpath used by GitHub Pages."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        prefix = "/SQL_Query_Rank/"
        if not self.path.startswith(prefix):
            self.send_error(404)
            return
        self.path = "/" + self.path[len(prefix):]
        super().do_GET()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1] / "dist"
    server = ThreadingHTTPServer(("127.0.0.1", 8767), partial(Handler, directory=str(root)))
    print("Pages preview: http://127.0.0.1:8767/SQL_Query_Rank/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
