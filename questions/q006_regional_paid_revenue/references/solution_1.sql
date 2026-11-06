SELECT
  region,
  SUM(amount) AS total_revenue
FROM orders
WHERE
  status = 'paid'
GROUP BY
  region
ORDER BY
  total_revenue DESC,
  region;
