SELECT
  c.id AS course_id,
  COALESCE(
    ROUND(
      CAST(100.0 * COUNT(e.student_id) FILTER(WHERE
        e.score >= 60) / NULLIF(COUNT(e.student_id), 0) AS DECIMAL),
      2
    ),
    0.00
  ) AS pass_pct
FROM courses AS c
LEFT JOIN enrollments AS e
  ON e.course_id = c.id
GROUP BY
  c.id
ORDER BY
  c.id;
