SELECT
  c.id AS customer_id
FROM customers AS c
WHERE
  EXISTS(
    SELECT
      1
    FROM orders AS o
    WHERE
      o.customer_id = c.id
      AND status = 'paid'
      AND ordered_on >= CAST('2024-01-01' AS DATE)
      AND ordered_on < CAST('2024-02-01' AS DATE)
  )
  AND EXISTS(
    SELECT
      1
    FROM orders AS o
    WHERE
      o.customer_id = c.id
      AND status = 'paid'
      AND ordered_on >= CAST('2024-02-01' AS DATE)
      AND ordered_on < CAST('2024-03-01' AS DATE)
  )
ORDER BY
  c.id;
