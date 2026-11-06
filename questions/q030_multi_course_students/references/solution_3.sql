SELECT
  s.id AS student_id,
  COUNT(e.course_id) AS course_count
FROM students AS s
JOIN enrollments AS e
  ON e.student_id = s.id
GROUP BY
  s.id
HAVING
  COUNT(e.course_id) >= 2
ORDER BY
  course_count DESC,
  s.id;
