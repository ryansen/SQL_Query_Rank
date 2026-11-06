"""Fail closed on likely secrets; report paths and rule names, never secret values."""

from __future__ import annotations

import argparse
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULES = {
    "OpenAI-style key": rb"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}",
    "GitHub token": rb"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})",
    "AWS access key": rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "private key": rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----",
    "credential assignment": rb'''(?i)(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*["']?\s*[:=]\s*["']([A-Za-z0-9_+/=-]{20,})["']''',
    "credential URL": rb"(?i)(?:postgres(?:ql)?|mysql)://[^\s:/]+:([^\s@]{16,})@",
}


def forbidden_path(path):
    p = Path(path)
    name = p.name.lower()
    return ((name == ".env" or name.startswith(".env.")) and name != ".env.example"
            or p.suffix.lower() in {".pem", ".key", ".p12", ".pfx", ".sqlite", ".sqlite3", ".db"}
            or any(part in {".aws", ".ssh", ".practice-postgres"} for part in p.parts)
            or name in {"credentials.json", "profile.json", "events.sqlite3"})


def findings(path, data):
    found = ["private file"] if forbidden_path(path) else []
    found.extend(name for name, pattern in RULES.items() if re.search(pattern, data))
    return found


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def scan(staged=False, history=False, directory=None):
    issues = set()
    if directory:
        base = Path(directory).resolve()
        for path in base.rglob("*"):
            if path.is_symlink():
                issues.add((str(path.relative_to(base)), "symlink in public artifact"))
            elif path.is_file():
                for rule in findings(str(path.relative_to(base)), path.read_bytes()):
                    issues.add((str(path.relative_to(base)), rule))
    elif staged:
        for raw in git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split(b"\0"):
            if raw:
                path = raw.decode()
                for rule in findings(path, git("show", ":" + path)):
                    issues.add((path, rule))
    else:
        for raw in git("ls-files", "--cached", "--others", "--exclude-standard", "-z").split(b"\0"):
            if raw:
                path = raw.decode()
                file = ROOT / path
                if file.is_file():
                    for rule in findings(path, file.read_bytes()):
                        issues.add((path, rule))
        # Also inspect indexed content: an ignored secret might already be staged.
        issues.update(scan(staged=True))
    if history:
        for line in git("rev-list", "--objects", "--all").decode().splitlines():
            sha, _, path = line.partition(" ")
            if path and git("cat-file", "-t", sha).strip() == b"blob":
                for rule in findings(path, git("cat-file", "blob", sha)):
                    issues.add(("history:" + path, rule))
    return issues


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--staged", action="store_true")
    parser.add_argument("--history", action="store_true")
    parser.add_argument("--directory")
    args = parser.parse_args()
    issues = scan(**vars(args))
    for path, rule in sorted(issues):
        print(f"BLOCKED: {path} ({rule})")
    print("Secret scan passed." if not issues else "Remove credentials before publishing; rotate exposed credentials.")
    raise SystemExit(bool(issues))
