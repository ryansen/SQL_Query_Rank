"""Loopback-only QueryRank application server."""

from __future__ import annotations

import json
import secrets
import threading
from dataclasses import asdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from uuid import uuid4

import psycopg
from psycopg import sql as pgsql
from sqlglot import exp, parse

from queryrank.core.analytics import metrics, track
from queryrank.core.benchmark import benchmark_query, benchmark_references
from queryrank.core.db import get_dsn
from queryrank.core.executor import compare_against_references
from queryrank.core.explain import explain_query
from queryrank.core.linter import lint_query
from queryrank.core.questions import get_question, list_questions
from queryrank.core.scoring import QueryScore, rank_solutions

LOCK = threading.Lock()
ASSETS = Path(__file__).parent / "static"


def validate_query(sql):
    statements = [s for s in parse(sql, read="postgres") if s is not None]
    if len(statements) != 1 or not isinstance(statements[0], exp.Query):
        raise ValueError("Enter one SELECT query, optionally with a WITH clause.")
    forbidden = (exp.Insert, exp.Update, exp.Delete, exp.Create, exp.Drop, exp.Into)
    if any(isinstance(node, forbidden) for node in statements[0].walk()):
        raise ValueError("Only read-only queries are supported.")


def evaluate(data):
    question = get_question(data.get("question", ""))
    if question is None:
        raise ValueError("Choose an available challenge.")
    text = data.get("sql", "")
    if not isinstance(text, str) or not text.strip() or len(text) > 50000:
        raise ValueError("Enter a SQL query of up to 50,000 characters.")
    validate_query(text)
    size = data.get("size", "small")
    runs = data.get("runs", 3)
    if size not in {"small", "medium", "large"} or type(runs) is not int or not 1 <= runs <= 20:
        raise ValueError("Choose a valid dataset and 1 to 20 benchmark runs.")
    track("query_submitted", question.id)
    # A private schema keeps browser evaluations separate from CLI practice data.
    schema = "qr_" + uuid4().hex
    with LOCK, psycopg.connect(get_dsn(), autocommit=True, connect_timeout=5) as conn:
        conn.execute(pgsql.SQL("CREATE SCHEMA {}").format(pgsql.Identifier(schema)))
        try:
            conn.execute(pgsql.SQL("SET search_path TO {}, public").format(pgsql.Identifier(schema)))
            conn.execute("SET statement_timeout = '30s'")
            question.setup_schema(conn)
            question.generate_data(conn, size)
            conn.execute("ANALYZE")
            with conn.transaction():
                conn.execute("SET TRANSACTION READ ONLY")
                correct, reason, rows = compare_against_references(conn, text, question.references)
                bench = benchmark_query(conn, text, runs)
                refs = benchmark_references(conn, {p.stem: p.read_text(encoding="utf-8") for p in question.references}, runs)
                plan = explain_query(conn, text)
            warnings = lint_query(text)
            best = min(refs.values(), key=lambda b: b.median_ms, default=None)
            score = QueryScore(correct, bench, best, plan, warnings).compute()
            ref_times = {name: b.median_ms for name, b in refs.items()}
            rank, total = rank_solutions(bench.median_ms, ref_times)
            if correct:
                track("challenge_completed", question.id)
            return {"correct": correct, "reason": reason, "rows": rows[:100], "row_count": len(rows),
                    "median_ms": bench.median_ms, "references": ref_times, "rank": rank, "total": total,
                    "score": score.total, "grade": score.grade, "plan": plan.summary_lines(),
                    "analysis": plan.analysis_lines(), "lint": [asdict(w) for w in warnings]}
        finally:
            conn.execute(pgsql.SQL("DROP SCHEMA {} CASCADE").format(pgsql.Identifier(schema)))


def serve(port=8766):
    token = secrets.token_urlsafe(32)

    class Handler(BaseHTTPRequestHandler):
        def reply(self, status, value, content_type="application/json"):
            body = json.dumps(value, default=str).encode() if content_type == "application/json" else value
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; frame-ancestors 'none'")
            self.end_headers()
            self.wfile.write(body)

        def allowed(self):
            return self.headers.get("Host") in {f"127.0.0.1:{port}", f"localhost:{port}"}

        def do_GET(self):
            if not self.allowed():
                return self.reply(403, {"error": "Local requests only."})
            if self.path == "/api/bootstrap":
                return self.reply(200, {"token": token, "questions": [{**asdict(q.config), "prompt": q.prompt,
                    "schema": (q.path / "schema.py").read_text(encoding="utf-8"),
                    "solutions": [{"name": p.stem.replace("solution_", ""), "sql": p.read_text(encoding="utf-8")} for p in q.references]} for q in list_questions()]})
            if self.path == "/api/metrics":
                return self.reply(200, metrics())
            assets = {"/": ("index.html", "text/html; charset=utf-8"), "/app.js": ("app.js", "application/javascript"),
                      "/app.css": ("app.css", "text/css"), "/logo.svg": ("logo.svg", "image/svg+xml")}
            if self.path in assets:
                name, mime = assets[self.path]
                return self.reply(200, (ASSETS / name).read_bytes(), mime)
            self.reply(404, {"error": "Not found"})

        def do_POST(self):
            if not self.allowed() or not secrets.compare_digest(self.headers.get("X-QueryRank-Token", ""), token):
                return self.reply(403, {"error": "Invalid local session."})
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 60000:
                    raise ValueError("Request is too large or empty.")
                data = json.loads(self.rfile.read(length))
                if not isinstance(data, dict):
                    raise ValueError("Expected a JSON object.")
                if self.path == "/api/evaluate":
                    return self.reply(200, evaluate(data))
                if self.path == "/api/event":
                    if data.get("event") not in {"challenge_started", "feedback_viewed"} or get_question(data.get("question", "")) is None:
                        raise ValueError("Invalid event.")
                    track(data["event"], data["question"])
                    return self.reply(200, {"ok": True})
                return self.reply(404, {"error": "Not found"})
            except (ValueError, TypeError) as exc:
                self.reply(400, {"error": str(exc)})
            except psycopg.OperationalError:
                self.reply(503, {"error": "PostgreSQL is unavailable. Start Docker and run docker compose up -d, then retry."})
            except psycopg.Error as exc:
                self.reply(400, {"error": exc.diag.message_primary or "PostgreSQL could not execute this query."})
            except Exception:
                self.reply(500, {"error": "Evaluation failed. Check the local server output and challenge files."})

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"QueryRank app: http://127.0.0.1:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    serve()
