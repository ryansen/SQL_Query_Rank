# Team Resolution Percentage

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

Return every team's resolved-ticket percentage among all its tickets. A resolved ticket has non-NULL resolved_at. Teams without tickets return 0.00. Multiply by 100 and round the final percentage to 2 decimals. Order by team_id.

## Required output

Return exactly these columns in this order:
- `team_id`
- `resolved_pct`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
