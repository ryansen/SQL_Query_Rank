SELECT
  customer_id
FROM orders
WHERE
  status = 'paid'
  AND ordered_on >= CAST('2024-01-01' AS DATE)
  AND ordered_on < CAST('2024-02-01' AS DATE)
INTERSECT
SELECT
  customer_id
FROM orders
WHERE
  status = 'paid'
  AND ordered_on >= CAST('2024-02-01' AS DATE)
  AND ordered_on < CAST('2024-03-01' AS DATE)
ORDER BY
  customer_id;
