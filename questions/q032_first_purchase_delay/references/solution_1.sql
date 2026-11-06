SELECT
  u.id AS user_id,
  CAST(MIN(e.occurred_at) AS DATE) - u.signed_up_on AS days_to_purchase
FROM users AS u
JOIN events AS e
  ON e.user_id = u.id AND e.event_type = 'purchase'
GROUP BY
  u.id,
  u.signed_up_on
ORDER BY
  u.id;
