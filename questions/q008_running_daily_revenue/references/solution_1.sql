SELECT
  ordered_on,
  SUM(amount) AS daily_revenue,
  SUM(SUM(amount)) OVER (ORDER BY ordered_on ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_revenue
FROM orders
WHERE
  status = 'paid'
GROUP BY
  ordered_on
ORDER BY
  ordered_on;
