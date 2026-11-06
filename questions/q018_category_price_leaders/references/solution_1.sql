SELECT
  category,
  id AS product_id,
  price
FROM (
  SELECT
    p.*,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY price DESC) AS r
  FROM products AS p
) AS t
WHERE
  r = 1
ORDER BY
  category,
  id;
