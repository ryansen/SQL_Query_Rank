SELECT
  p.id AS product_id,
  COALESCE(
    (
      SELECT
        SUM(quantity)
      FROM movements AS m
      WHERE
        m.product_id = p.id
    ),
    0
  ) AS stock
FROM products AS p
ORDER BY
  p.id;
