SELECT
  day AS activity_date,
  COUNT(*) AS active_users
FROM (
  SELECT
    user_id,
    CAST(occurred_at AS DATE) AS day,
    ROW_NUMBER() OVER (PARTITION BY user_id, CAST(occurred_at AS DATE) ORDER BY id) AS r
  FROM events
) AS t
WHERE
  r = 1
GROUP BY
  day
ORDER BY
  day;
