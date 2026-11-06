SELECT
  p.id AS product_id,
  CAST((
    p.reorder_level - COALESCE(SUM(m.quantity), 0)
  ) AS BIGINT) AS needed_units
FROM products AS p
LEFT JOIN movements AS m
  ON m.product_id = p.id
GROUP BY
  p.id,
  p.reorder_level
HAVING
  COALESCE(SUM(m.quantity), 0) < p.reorder_level
ORDER BY
  p.id;
