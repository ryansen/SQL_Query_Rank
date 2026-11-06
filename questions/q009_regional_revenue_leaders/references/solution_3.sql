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
  *
FROM t
WHERE
  NOT EXISTS(
    SELECT
      1
    FROM t AS b
    WHERE
      b.region = t.region AND b.total_revenue > t.total_revenue
  )
ORDER BY
  region,
  customer_id;
