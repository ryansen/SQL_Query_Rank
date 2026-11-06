WITH totals AS (
  SELECT
    customer_id,
    SUM(amount) AS total_revenue
  FROM orders
  WHERE
    status = 'paid'
  GROUP BY
    customer_id
), average AS (
  SELECT
    SUM(total_revenue) / COUNT(*) AS value
  FROM totals
)
SELECT
  t.*
FROM totals AS t
CROSS JOIN average AS a
WHERE
  t.total_revenue > a.value
ORDER BY
  customer_id;
