WITH days AS (
  SELECT DISTINCT
    user_id,
    CAST(occurred_at AS DATE) AS day
  FROM events
)
SELECT DISTINCT
  d.user_id
FROM days AS d
WHERE
  EXISTS(
    SELECT
      1
    FROM days AS n
    WHERE
      n.user_id = d.user_id AND n.day = d.day + 1
  )
  AND EXISTS(
    SELECT
      1
    FROM days AS n
    WHERE
      n.user_id = d.user_id AND n.day = d.day + 2
  )
ORDER BY
  d.user_id;
