SELECT
  e.course_id,
  e.student_id,
  e.score
FROM enrollments AS e
JOIN (
  SELECT
    course_id,
    MAX(score) AS score
  FROM enrollments
  GROUP BY
    course_id
) AS m
  USING (course_id, score)
ORDER BY
  course_id,
  student_id;
