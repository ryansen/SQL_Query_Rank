WITH u AS (
  SELECT
    student_id,
    COUNT(*) AS n
  FROM enrollments
  WHERE
    score IS NULL
  GROUP BY
    student_id
)
SELECT
  s.id AS student_id,
  COALESCE(u.n, 0) AS ungraded_count
FROM students AS s
LEFT JOIN u
  ON u.student_id = s.id
ORDER BY
  s.id;
