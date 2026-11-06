WITH days AS (
  SELECT DISTINCT
    user_id,
    CAST(occurred_at AS DATE) AS day
  FROM events
)
SELECT DISTINCT
  a.user_id
FROM days AS a
JOIN days AS b
  ON b.user_id = a.user_id AND b.day = a.day + 1
JOIN days AS c
  ON c.user_id = a.user_id AND c.day = a.day + 2
ORDER BY
  a.user_id;
