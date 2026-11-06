SELECT DISTINCT
  category
FROM products
WHERE
  id IN (
    SELECT
      id
    FROM products
    EXCEPT
    SELECT
      product_id
    FROM movements
  )
ORDER BY
  category;
