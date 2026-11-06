WITH counts AS (
  SELECT
    team_id,
    COUNT(*) AS open_count
  FROM tickets
  WHERE
    resolved_at IS NULL
  GROUP BY
    team_id
)
SELECT
  t.id AS team_id,
  COALESCE(c.open_count, 0) AS open_count
FROM teams AS t
LEFT JOIN counts AS c
  ON c.team_id = t.id
ORDER BY
  t.id;
