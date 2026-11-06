SELECT
  p.id AS product_id,
  CAST(COALESCE(SUM(m.quantity), 0) AS BIGINT) AS stock
FROM products AS p
LEFT JOIN movements AS m
  ON m.product_id = p.id
GROUP BY
  p.id
ORDER BY
  p.id;
