SELECT
  t.id AS team_id,
  COALESCE(
    ROUND(CAST(100.0 * COUNT(k.resolved_at) / NULLIF(COUNT(k.id), 0) AS DECIMAL), 2),
    0.00
  ) AS resolved_pct
FROM teams AS t
LEFT JOIN tickets AS k
  ON k.team_id = t.id
GROUP BY
  t.id
ORDER BY
  t.id;
