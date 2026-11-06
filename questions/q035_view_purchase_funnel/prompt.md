# Viewed Before Purchasing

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

Return users with a view event followed strictly later by a purchase event. Events at the same timestamp do not qualify as ordered. A purchase before the first view does not qualify unless another purchase follows a view. Return each user once, ordered by user_id.

## Required output

Return exactly these columns in this order:
- `user_id`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
