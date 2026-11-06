SELECT
  region,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS total_revenue
FROM orders
GROUP BY
  region
HAVING
  COUNT(CASE WHEN status = 'paid' THEN 1 END) > 0
ORDER BY
  total_revenue DESC,
  region;
