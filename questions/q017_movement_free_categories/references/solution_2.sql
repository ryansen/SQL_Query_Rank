SELECT DISTINCT
  p.category
FROM products AS p
LEFT JOIN movements AS m
  ON m.product_id = p.id
WHERE
  m.id IS NULL
ORDER BY
  p.category;
