WITH t AS (
  SELECT
    region,
    customer_id,
    SUM(amount) AS total_revenue
  FROM orders
  WHERE
    status = 'paid'
  GROUP BY
    region,
    customer_id
)
SELECT
  region,
  customer_id,
  total_revenue
FROM (
  SELECT
    t.*,
    DENSE_RANK() OVER (PARTITION BY region ORDER BY total_revenue DESC) AS r
  FROM t
) AS x
WHERE
  r = 1
ORDER BY
  region,
  customer_id;
