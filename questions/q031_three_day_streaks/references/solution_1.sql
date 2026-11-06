WITH days AS (
  SELECT DISTINCT
    user_id,
    CAST(occurred_at AS DATE) AS day
  FROM events
), islands AS (
  SELECT
    user_id,
    day - CAST((
      ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day)
    ) AS INT) AS island
  FROM days
)
SELECT DISTINCT
  user_id
FROM islands
GROUP BY
  user_id,
  island
HAVING
  COUNT(*) >= 3
ORDER BY
  user_id;
