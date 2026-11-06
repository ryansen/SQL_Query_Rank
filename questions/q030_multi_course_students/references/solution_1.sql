SELECT
  student_id,
  COUNT(*) AS course_count
FROM enrollments
GROUP BY
  student_id
HAVING
  COUNT(*) >= 2
ORDER BY
  course_count DESC,
  student_id;
