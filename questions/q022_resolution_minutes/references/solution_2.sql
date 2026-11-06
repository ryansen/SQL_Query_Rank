WITH durations AS (
  SELECT
    team_id,
    EXTRACT(EPOCH FROM (
      resolved_at - opened_at
    )) / 60 AS minutes
  FROM tickets
  WHERE
    NOT resolved_at IS NULL
)
SELECT
  team_id,
  ROUND(SUM(minutes) / COUNT(*), 2) AS avg_minutes
FROM durations
GROUP BY
  team_id
ORDER BY
  team_id;
