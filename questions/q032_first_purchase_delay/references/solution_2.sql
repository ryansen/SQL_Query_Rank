WITH p AS (
  SELECT DISTINCT ON (user_id)
    user_id,
    CAST(occurred_at AS DATE) AS day
  FROM events
  WHERE
    event_type = 'purchase'
  ORDER BY
    user_id,
    occurred_at,
    id
)
SELECT
  u.id AS user_id,
  p.day - u.signed_up_on AS days_to_purchase
FROM users AS u
JOIN p
  ON p.user_id = u.id
ORDER BY
  u.id;
