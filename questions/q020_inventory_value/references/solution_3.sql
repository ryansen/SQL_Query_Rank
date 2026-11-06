SELECT
  p.category,
  SUM(
    p.price * COALESCE(
      (
        SELECT
          SUM(quantity)
        FROM movements AS m
        WHERE
          m.product_id = p.id
      ),
      0
    )
  ) AS inventory_value
FROM products AS p
GROUP BY
  p.category
ORDER BY
  p.category;
