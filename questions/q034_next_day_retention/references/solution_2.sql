WITH r AS (
  SELECT DISTINCT
    e.user_id
  FROM events AS e
  JOIN users AS u
    ON e.user_id = u.id
  WHERE
    CAST(e.occurred_at AS DATE) = u.signed_up_on + 1
)
SELECT
  u.signed_up_on AS signup_date,
  COUNT(*) AS signup_count,
  COUNT(r.user_id) AS retained_count,
  ROUND(CAST(100.0 * COUNT(r.user_id) / COUNT(*) AS DECIMAL), 2) AS retained_pct
FROM users AS u
LEFT JOIN r
  ON r.user_id = u.id
GROUP BY
  u.signed_up_on
ORDER BY
  u.signed_up_on;
