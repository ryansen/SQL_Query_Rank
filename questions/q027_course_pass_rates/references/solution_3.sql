SELECT
  c.id AS course_id,
  COALESCE(
    (
      SELECT
        ROUND(CAST(100 * AVG(CASE WHEN score >= 60 THEN 1.0 ELSE 0.0 END) AS DECIMAL), 2)
      FROM enrollments AS e
      WHERE
        e.course_id = c.id
    ),
    0.00
  ) AS pass_pct
FROM courses AS c
ORDER BY
  c.id;
