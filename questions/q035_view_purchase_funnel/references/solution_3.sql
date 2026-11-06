SELECT
  user_id
FROM events
GROUP BY
  user_id
HAVING
  MIN(occurred_at) FILTER(WHERE
    event_type = 'view') < MAX(occurred_at) FILTER(WHERE
    event_type = 'purchase')
ORDER BY
  user_id;
