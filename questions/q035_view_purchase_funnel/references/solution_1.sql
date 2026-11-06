SELECT
  u.id AS user_id
FROM users AS u
WHERE
  EXISTS(
    SELECT
      1
    FROM events AS v
    WHERE
      v.user_id = u.id
      AND v.event_type = 'view'
      AND EXISTS(
        SELECT
          1
        FROM events AS p
        WHERE
          p.user_id = u.id AND p.event_type = 'purchase' AND p.occurred_at > v.occurred_at
      )
  )
ORDER BY
  u.id;
