# Daily Active Users

## Scenario

Analyze the activity records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **users**: `id`, `signed_up_on`.
- **events**: `id`, `user_id`, `event_type`, `occurred_at`.

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, signed_up_on DATE NOT NULL);
CREATE TABLE events (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), event_type TEXT NOT NULL, occurred_at TIMESTAMP NOT NULL);
CREATE INDEX events_user_time ON events(user_id,occurred_at);
CREATE INDEX events_type_time ON events(event_type,occurred_at);
```

## Task

For each date with at least one event, return the count of distinct active users. Any event type counts. Duplicate events and multiple event types for the same user on a date count once. Order by activity_date.

## Required output

Return exactly these columns in this order:
- `activity_date`
- `active_users`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
