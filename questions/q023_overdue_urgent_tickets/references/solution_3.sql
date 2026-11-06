WITH urgent AS (
  SELECT
    *
  FROM tickets
  WHERE
    priority = 'high' AND resolved_at IS NULL
)
SELECT
  id AS ticket_id,
  team_id,
  opened_at
FROM urgent
WHERE
  opened_at + INTERVAL '24 HOURS' < CAST('2024-01-04 00:00:00' AS TIMESTAMP)
ORDER BY
  opened_at,
  id;
