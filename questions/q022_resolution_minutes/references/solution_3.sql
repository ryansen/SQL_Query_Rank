SELECT DISTINCT
  team_id,
  ROUND(
    CAST(AVG(EXTRACT(EPOCH FROM (
      resolved_at - opened_at
    )) / 60) OVER (PARTITION BY team_id) AS DECIMAL),
    2
  ) AS avg_minutes
FROM tickets
WHERE
  NOT resolved_at IS NULL
ORDER BY
  team_id;
