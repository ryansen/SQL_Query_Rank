WITH totals AS (
  SELECT
    customer_id,
    SUM(amount) AS total_revenue
  FROM orders
  WHERE
    status = 'paid'
  GROUP BY
    customer_id
)
SELECT
  *
FROM totals
WHERE
  total_revenue > (
    SELECT
      AVG(total_revenue)
    FROM totals
  )
ORDER BY
  customer_id;
