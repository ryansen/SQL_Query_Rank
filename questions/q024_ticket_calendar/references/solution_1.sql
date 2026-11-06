SELECT
  CAST(d AS DATE) AS opened_on,
  COUNT(t.id) AS ticket_count
FROM GENERATE_SERIES(CAST('2024-01-01' AS TIMESTAMP), CAST('2024-01-05' AS TIMESTAMP), INTERVAL '1 DAY') AS d
LEFT JOIN tickets AS t
  ON t.opened_at >= d AND t.opened_at < d + INTERVAL '1 DAY'
GROUP BY
  d
ORDER BY
  d;
