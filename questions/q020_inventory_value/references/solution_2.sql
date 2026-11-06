WITH stock AS (
  SELECT
    product_id,
    SUM(quantity) AS units
  FROM movements
  GROUP BY
    product_id
)
SELECT
  p.category,
  SUM(COALESCE(s.units, 0) * p.price) AS inventory_value
FROM products AS p
LEFT JOIN stock AS s
  ON s.product_id = p.id
GROUP BY
  p.category
ORDER BY
  p.category;
