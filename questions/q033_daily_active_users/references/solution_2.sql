SELECT
  day AS activity_date,
  COUNT(*) AS active_users
FROM (
  SELECT DISTINCT
    user_id,
    CAST(occurred_at AS DATE) AS day
  FROM events
) AS t
GROUP BY
  day
ORDER BY
  day;
