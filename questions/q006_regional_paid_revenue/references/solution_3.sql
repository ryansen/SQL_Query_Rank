SELECT DISTINCT
  region,
  SUM(amount) OVER (PARTITION BY region) AS total_revenue
FROM orders
WHERE
  status = 'paid'
ORDER BY
  total_revenue DESC,
  region;
