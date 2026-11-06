SELECT
  team_id,
  ROUND(CAST(AVG(EXTRACT(EPOCH FROM (
    resolved_at - opened_at
  )) / 60) AS DECIMAL), 2) AS avg_minutes
FROM tickets
WHERE
  NOT resolved_at IS NULL
GROUP BY
  team_id
ORDER BY
  team_id;
