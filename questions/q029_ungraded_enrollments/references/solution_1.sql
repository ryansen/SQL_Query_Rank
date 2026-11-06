SELECT
  s.id AS student_id,
  COUNT(e.course_id) FILTER(WHERE
    e.score IS NULL) AS ungraded_count
FROM students AS s
LEFT JOIN enrollments AS e
  ON e.student_id = s.id
GROUP BY
  s.id
ORDER BY
  s.id;
