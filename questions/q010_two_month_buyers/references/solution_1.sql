SELECT
  customer_id
FROM orders
WHERE
  status = 'paid'
  AND ordered_on >= CAST('2024-01-01' AS DATE)
  AND ordered_on < CAST('2024-03-01' AS DATE)
GROUP BY
  customer_id
HAVING
  COUNT(DISTINCT EXTRACT(MONTH FROM ordered_on)) = 2
ORDER BY
  customer_id;
