WITH counts AS (
  SELECT
    CAST(opened_at AS DATE) AS day,
    COUNT(*) AS n
  FROM tickets
  GROUP BY
    CAST(opened_at AS DATE)
)
SELECT
  CAST(d AS DATE) AS opened_on,
  COALESCE(c.n, 0) AS ticket_count
FROM GENERATE_SERIES(CAST('2024-01-01' AS TIMESTAMP), CAST('2024-01-05' AS TIMESTAMP), INTERVAL '1 DAY') AS d
LEFT JOIN counts AS c
  ON c.day = CAST(d AS DATE)
ORDER BY
  d;
