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
  d.ordered_on,
  d.daily_revenue,
  SUM(p.daily_revenue) AS running_revenue
FROM daily AS d
JOIN daily AS p
  ON p.ordered_on <= d.ordered_on
GROUP BY
  d.ordered_on,
  d.daily_revenue
ORDER BY
  d.ordered_on;
