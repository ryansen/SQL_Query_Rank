"""Local, anonymous usage events and challenge funnels."""

from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4


@contextmanager
def connect():
    root = Path(os.getenv("QUERYRANK_HOME", Path.home() / ".queryrank"))
    root.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(str(root / "events.sqlite3"))
    db.execute("CREATE TABLE IF NOT EXISTS events (actor TEXT, challenge TEXT, event TEXT, day TEXT DEFAULT (date('now')))")
    db.execute("CREATE TABLE IF NOT EXISTS identity (actor TEXT)")
    if not db.execute("SELECT actor FROM identity").fetchone():
        db.execute("INSERT INTO identity VALUES (?)", (uuid4().hex,))
    db.commit()
    try:
        with db:
            yield db
    finally:
        db.close()


def track(event: str, challenge: str) -> None:
    if os.getenv("QUERYRANK_TRACKING", "1") == "0":
        return
    try:
        with connect() as db:
            actor = db.execute("SELECT actor FROM identity").fetchone()[0]
            db.execute("INSERT INTO events(actor, challenge, event) VALUES (?, ?, ?)", (actor, challenge, event))
    except (OSError, sqlite3.Error):
        pass  # Analytics must not interrupt practice.


def metrics() -> dict:
    with connect() as db:
        rows = db.execute("SELECT actor, challenge, event, day FROM events").fetchall()
    days = {}
    funnels = {}
    for actor, challenge, event, day in rows:
        days.setdefault(actor, set()).add(day)
        funnels.setdefault(challenge, {}).setdefault(event, set()).add(actor)
    result = []
    for challenge, events in sorted(funnels.items()):
        started = events.get("challenge_started", set())
        submitted = events.get("query_submitted", set())
        viewed = events.get("feedback_viewed", set())
        completed = events.get("challenge_completed", set())
        result.append({"challenge": challenge, "started": len(started), "submitted": len(submitted),
                       "feedback": len(viewed), "completed": len(completed),
                       "completion_rate": 100 * len(started & completed) / len(started) if started else 0,
                       "before_submit": len(started - submitted), "before_feedback": len(submitted - viewed),
                       "before_completion": len(viewed - completed)})
    return {"users": len(days), "returning_users": sum(len(d) > 1 for d in days.values()), "challenges": result}
