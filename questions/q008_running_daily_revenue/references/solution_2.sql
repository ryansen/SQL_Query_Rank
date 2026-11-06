WITH daily AS (
  SELECT
    ordered_on,
    SUM(amount) AS daily_revenue
  FROM orders
  WHERE
    status = 'paid'
  GROUP BY
    ordered_on
)
SELECT
  ordered_on,
  daily_revenue,
  SUM(daily_revenue) OVER (ORDER BY ordered_on) AS running_revenue
FROM daily
ORDER BY
  ordered_on;
