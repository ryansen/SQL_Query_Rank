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
), m AS (
  SELECT
    region,
    MAX(total_revenue) AS revenue
  FROM t
  GROUP BY
    region
)
SELECT
  t.*
FROM t
JOIN m
  ON t.region = m.region AND t.total_revenue = m.revenue
ORDER BY
  region,
  customer_id;
