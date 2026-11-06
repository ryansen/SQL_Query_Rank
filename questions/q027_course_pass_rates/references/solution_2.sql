WITH p AS (
  SELECT
    course_id,
    ROUND(
      CAST(100.0 * SUM(CASE WHEN score >= 60 THEN 1 ELSE 0 END) / COUNT(*) AS DECIMAL),
      2
    ) AS pct
  FROM enrollments
  GROUP BY
    course_id
)
SELECT
  c.id AS course_id,
  COALESCE(p.pct, 0.00) AS pass_pct
FROM courses AS c
LEFT JOIN p
  ON p.course_id = c.id
ORDER BY
  c.id;
