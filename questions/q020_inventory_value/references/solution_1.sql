SELECT
  p.category,
  COALESCE(SUM(m.quantity * p.price), 0) AS inventory_value
FROM products AS p
LEFT JOIN movements AS m
  ON m.product_id = p.id
GROUP BY
  p.category
ORDER BY
  p.category;
