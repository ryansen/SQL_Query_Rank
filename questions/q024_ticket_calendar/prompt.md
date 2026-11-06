# Ticket Counts Including Quiet Days

## Scenario

Analyze the support records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **teams**: `id`, `name`.
- **tickets**: `id`, `team_id`, `priority`, `opened_at`, `resolved_at`.

```sql
CREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE tickets (id INTEGER PRIMARY KEY, team_id INTEGER NOT NULL REFERENCES teams(id), priority TEXT NOT NULL, opened_at TIMESTAMP NOT NULL, resolved_at TIMESTAMP, CHECK(resolved_at IS NULL OR resolved_at >= opened_at));
CREATE INDEX tickets_team_resolution ON tickets(team_id,resolved_at);
CREATE INDEX tickets_opened ON tickets(opened_at);
```

## Task

Return every date from 2024-01-01 through 2024-01-05 inclusive with the number of tickets opened that day, across all teams. Include zero days. Output opened_on as DATE, ordered ascending.

## Required output

Return exactly these columns in this order:
- `opened_on`
- `ticket_count`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
