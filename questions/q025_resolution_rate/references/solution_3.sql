SELECT
  t.id AS team_id,
  COALESCE(
    (
      SELECT
        ROUND(
          CAST(100 * AVG(CASE WHEN NOT resolved_at IS NULL THEN 1.0 ELSE 0.0 END) AS DECIMAL),
          2
        )
      FROM tickets AS k
      WHERE
        k.team_id = t.id
    ),
    0.00
  ) AS resolved_pct
FROM teams AS t
ORDER BY
  t.id;
