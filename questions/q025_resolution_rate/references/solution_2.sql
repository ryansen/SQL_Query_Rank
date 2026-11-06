WITH c AS (
  SELECT
    team_id,
    ROUND(CAST(100.0 * COUNT(resolved_at) / COUNT(*) AS DECIMAL), 2) AS pct
  FROM tickets
  GROUP BY
    team_id
)
SELECT
  t.id AS team_id,
  COALESCE(c.pct, 0.00) AS resolved_pct
FROM teams AS t
LEFT JOIN c
  ON c.team_id = t.id
ORDER BY
  t.id;
