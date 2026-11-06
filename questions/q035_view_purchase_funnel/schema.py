"""Schema for q035_view_purchase_funnel."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE users (id INTEGER PRIMARY KEY, signed_up_on DATE NOT NULL);
        CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), event_type TEXT NOT NULL, occurred_at TIMESTAMP NOT NULL);
        CREATE INDEX events_user_time ON events(user_id,occurred_at);
        CREATE INDEX events_type_time ON events(event_type,occurred_at);
    """)
