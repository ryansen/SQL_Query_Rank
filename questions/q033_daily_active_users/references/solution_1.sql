SELECT
  CAST(occurred_at AS DATE) AS activity_date,
  COUNT(DISTINCT user_id) AS active_users
FROM events
GROUP BY
  CAST(occurred_at AS DATE)
ORDER BY
  activity_date;
