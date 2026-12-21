#!/usr/bin/env python3
"""Small standard-library-only static server for the local browser fixtures."""

from __future__ import annotations

import argparse
import gzip
import hashlib
import html
import mimetypes
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
UNIT = "答😀e\u0301é—\n"
BIG = UNIT * 20000


def parse_accept_encoding(header: str | None) -> dict[str, float]:
    prefs: dict[str, float] = {}
    for part in (header or "").split(","):
        bits = [item.strip() for item in part.split(";") if item.strip()]
        if not bits:
            continue
        coding = bits[0].lower()
        q = 1.0
        for parameter in bits[1:]:
            key, sep, value = parameter.partition("=")
            if sep and key.strip().lower() == "q":
                try:
                    q = float(value.strip())
                    if not 0.0 <= q <= 1.0:
                        q = 0.0
                except ValueError:
                    q = 0.0
        prefs[coding] = q
    return prefs


def wants_gzip(header: str | None) -> bool:
    prefs = parse_accept_encoding(header)
    if "gzip" in prefs:
        return prefs["gzip"] > 0.0
    return prefs.get("*", 0.0) > 0.0


def expected_sri() -> str:
    data = (ROOT / "fixtures" / "hashed.js").read_bytes()
    import base64
    return "sha384-" + base64.b64encode(hashlib.sha384(data).digest()).decode("ascii")


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path: str) -> str:
        raw = unquote(urlsplit(path).path).lstrip("/")
        candidate = (ROOT / raw).resolve()
        try:
            candidate.relative_to(ROOT)
        except ValueError:
            return str(ROOT / "__path_outside_root__")
        return str(candidate)

    def guess_type(self, path: str) -> str:
        if path.endswith(".js"):
            return "text/javascript"
        if path.endswith(".html"):
            return "text/html; charset=utf-8"
        return mimetypes.guess_type(path)[0] or "application/octet-stream"

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def do_GET(self) -> None:
        path = Path(self.translate_path(self.path))
        if not path.is_file():
            self.send_error(404, "File not found")
            return

        body = path.read_bytes()
        content_type = self.guess_type(str(path))
        if path.name == "csp.html":
            text = body.decode("utf-8")
            text = text.replace("{{SRI}}", expected_sri())
            text = text.replace("{{BIG}}", html.escape(BIG))
            text = text.replace("{{CP}}", str(len(BIG)))
            text = text.replace("{{U16}}", str(len(BIG.encode("utf-16-le")) // 2))
            text = text.replace("{{BYTES}}", str(len(BIG.encode("utf-8"))))
            body = text.encode("utf-8")

        use_gzip = wants_gzip(self.headers.get("Accept-Encoding"))
        if use_gzip and len(body) >= 256:
            body = gzip.compress(body)
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Vary", "Accept-Encoding")
        if use_gzip and len(body) >= 20:
            # The body is compressed only in this branch.
            try:
                gzip.decompress(body)
                is_gzip = True
            except OSError:
                is_gzip = False
            if is_gzip:
                self.send_header("Content-Encoding", "gzip")
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Serving {ROOT} at http://{args.host}:{args.port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
