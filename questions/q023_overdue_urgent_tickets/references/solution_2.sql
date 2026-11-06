SELECT
  id AS ticket_id,
  team_id,
  opened_at
FROM tickets
WHERE
  priority = 'high'
  AND resolved_at IS NULL
  AND CAST('2024-01-04 00:00:00' AS TIMESTAMP) - opened_at > INTERVAL '24 HOURS'
ORDER BY
  opened_at,
  id;
