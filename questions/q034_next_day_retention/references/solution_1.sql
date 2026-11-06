WITH r AS (
  SELECT
    u.id,
    u.signed_up_on,
    EXISTS(
      SELECT
        1
      FROM events AS e
      WHERE
        e.user_id = u.id
        AND e.occurred_at >= u.signed_up_on + 1
        AND e.occurred_at < u.signed_up_on + 2
    ) AS retained
  FROM users AS u
)
SELECT
  signed_up_on AS signup_date,
  COUNT(*) AS signup_count,
  COUNT(*) FILTER(WHERE
    retained) AS retained_count,
  ROUND(CAST(100.0 * COUNT(*) FILTER(WHERE
    retained) / COUNT(*) AS DECIMAL), 2) AS retained_pct
FROM r
GROUP BY
  signed_up_on
ORDER BY
  signed_up_on;
