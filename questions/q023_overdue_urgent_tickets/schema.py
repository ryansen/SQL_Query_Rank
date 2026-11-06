"""Schema for q023_overdue_urgent_tickets."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE tickets (id INTEGER PRIMARY KEY, team_id INTEGER NOT NULL REFERENCES teams(id), priority TEXT NOT NULL, opened_at TIMESTAMP NOT NULL, resolved_at TIMESTAMP, CHECK(resolved_at IS NULL OR resolved_at >= opened_at));
        CREATE INDEX tickets_team_resolution ON tickets(team_id,resolved_at);
        CREATE INDEX tickets_opened ON tickets(opened_at);
    """)
