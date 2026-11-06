SELECT
  t.id AS team_id,
  COUNT(k.id) FILTER(WHERE
    k.resolved_at IS NULL) AS open_count
FROM teams AS t
LEFT JOIN tickets AS k
  ON k.team_id = t.id
GROUP BY
  t.id
ORDER BY
  t.id;
