SELECT DISTINCT
  v.user_id
FROM events AS v
JOIN events AS p
  ON p.user_id = v.user_id AND p.occurred_at > v.occurred_at
WHERE
  v.event_type = 'view' AND p.event_type = 'purchase'
ORDER BY
  v.user_id;
