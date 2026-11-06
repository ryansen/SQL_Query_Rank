SELECT DISTINCT
  p.category
FROM products AS p
WHERE
  NOT EXISTS(
    SELECT
      1
    FROM movements AS m
    WHERE
      m.product_id = p.id
  )
ORDER BY
  p.category;
