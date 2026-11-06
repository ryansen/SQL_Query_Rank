SELECT
  customer_id,
  total_revenue
FROM (
  SELECT
    customer_id,
    SUM(amount) AS total_revenue,
    AVG(SUM(amount)) OVER () AS average
  FROM orders
  WHERE
    status = 'paid'
  GROUP BY
    customer_id
) AS t
WHERE
  total_revenue > average
ORDER BY
  customer_id;
