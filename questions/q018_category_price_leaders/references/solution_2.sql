SELECT
  p.category,
  p.id AS product_id,
  p.price
FROM products AS p
JOIN (
  SELECT
    category,
    MAX(price) AS price
  FROM products
  GROUP BY
    category
) AS m
  USING (category, price)
ORDER BY
  category,
  p.id;
