SELECT
  u.id AS user_id,
  p.day - u.signed_up_on AS days_to_purchase
FROM users AS u
CROSS JOIN LATERAL (
  SELECT
    CAST(occurred_at AS DATE) AS day
  FROM events
  WHERE
    user_id = u.id AND event_type = 'purchase'
  ORDER BY
    occurred_at,
    id
  LIMIT 1
) AS p
ORDER BY
  u.id;
