"""Export only public challenge content and synthetic datasets; never load .env."""

from __future__ import annotations

import gzip
import json
import sys
from dataclasses import asdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from queryrank.core.questions import list_questions


class Recorder:
    def __init__(self):
        self.operations = []

    def cursor(self):
        return self

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False

    def execute(self, statement, parameters=None):
        self.operations.append({"sql": statement, "params": parameters or []})

    def executemany(self, statement, rows):
        self.operations.append({"sql": statement, "rows": list(rows)})


def export(output=ROOT / ".pages-data"):
    output.mkdir(exist_ok=True)
    catalog = []
    for question in list_questions():
        if "TODO" in question.prompt or not question.references:
            print("Skipping unfinished challenge:", question.id)
            continue
        schema = Recorder()
        question.setup_schema(schema)
        catalog.append({**asdict(question.config), "prompt": question.prompt,
                        "schema_sql": ";\n".join(op["sql"] for op in schema.operations),
                        "solutions": [{"name": p.stem.replace("solution_", ""), "sql": p.read_text(encoding="utf-8")} for p in question.references]})
        for size in ("small", "medium", "large"):
            data = Recorder()
            question.generate_data(data, size)
            payload = json.dumps({"schema": schema.operations, "data": data.operations}, default=str, separators=(",", ":")).encode()
            (output / f"{question.id}-{size}.json.gz").write_bytes(gzip.compress(payload, mtime=0))
    (output / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=True), encoding="utf-8")
    print(f"Exported {len(catalog)} public challenges; no environment or runtime files copied.")


if __name__ == "__main__":
    export()
