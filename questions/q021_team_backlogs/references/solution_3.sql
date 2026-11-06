SELECT
  t.id AS team_id,
  (
    SELECT
      COUNT(*)
    FROM tickets AS k
    WHERE
      k.team_id = t.id AND k.resolved_at IS NULL
  ) AS open_count
FROM teams AS t
ORDER BY
  t.id;
