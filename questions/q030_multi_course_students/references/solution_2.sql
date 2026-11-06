SELECT DISTINCT
  student_id,
  course_count
FROM (
  SELECT
    student_id,
    COUNT(*) OVER (PARTITION BY student_id) AS course_count
  FROM enrollments
) AS t
WHERE
  course_count >= 2
ORDER BY
  course_count DESC,
  student_id;
