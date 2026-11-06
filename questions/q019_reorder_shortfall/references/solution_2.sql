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
  p.reorder_level - COALESCE(t.stock, 0) AS needed_units
FROM products AS p
LEFT JOIN t
  ON t.product_id = p.id
WHERE
  COALESCE(t.stock, 0) < p.reorder_level
ORDER BY
  p.id;
