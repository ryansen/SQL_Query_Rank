WITH t AS (
  SELECT
    p.id,
    p.reorder_level,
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
)
SELECT
  id AS product_id,
  reorder_level - stock AS needed_units
FROM t
WHERE
  stock < reorder_level
ORDER BY
  id;
