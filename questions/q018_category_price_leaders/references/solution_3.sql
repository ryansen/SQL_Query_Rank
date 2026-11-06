SELECT
  p.category,
  p.id AS product_id,
  p.price
FROM products AS p
WHERE
  NOT EXISTS(
    SELECT
      1
    FROM products AS h
    WHERE
      h.category = p.category AND h.price > p.price
  )
ORDER BY
  p.category,
  p.id;
