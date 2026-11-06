SELECT
  s.id AS student_id,
  (
    SELECT
      COUNT(*)
    FROM enrollments AS e
    WHERE
      e.student_id = s.id AND score IS NULL
  ) AS ungraded_count
FROM students AS s
ORDER BY
  s.id;
