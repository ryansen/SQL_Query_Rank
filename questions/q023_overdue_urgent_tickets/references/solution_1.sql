SELECT
  id AS ticket_id,
  team_id,
  opened_at
FROM tickets
WHERE
  priority = 'high'
  AND resolved_at IS NULL
  AND opened_at < CAST('2024-01-03 00:00:00' AS TIMESTAMP)
ORDER BY
  opened_at,
  id;
