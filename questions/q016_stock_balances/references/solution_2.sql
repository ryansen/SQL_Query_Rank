WITH t AS (
  SELECT
    product_id,
    SUM(quantity) AS stock
  FROM movements
  GROUP BY
    product_id
)
SELECT
  p.id AS product_id,
  COALESCE(t.stock, 0) AS stock
FROM products AS p
LEFT JOIN t
  ON t.product_id = p.id
ORDER BY
  p.id;
