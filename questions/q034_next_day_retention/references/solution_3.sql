WITH r AS (
  SELECT
    u.id,
    u.signed_up_on,
    MAX(CASE WHEN CAST(e.occurred_at AS DATE) = u.signed_up_on + 1 THEN 1 ELSE 0 END) AS retained
  FROM users AS u
  LEFT JOIN events AS e
    ON e.user_id = u.id
  GROUP BY
    u.id,
    u.signed_up_on
)
SELECT
  signed_up_on AS signup_date,
  COUNT(*) AS signup_count,
  CAST(SUM(retained) AS BIGINT) AS retained_count,
  ROUND(100.0 * SUM(retained) / COUNT(*), 2) AS retained_pct
FROM r
GROUP BY
  signed_up_on
ORDER BY
  signed_up_on;
