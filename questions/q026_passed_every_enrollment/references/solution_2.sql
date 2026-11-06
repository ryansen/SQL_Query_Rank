SELECT
  s.id AS student_id
FROM students AS s
WHERE
  EXISTS(
    SELECT
      1
    FROM enrollments AS e
    WHERE
      e.student_id = s.id
  )
  AND NOT EXISTS(
    SELECT
      1
    FROM enrollments AS e
    WHERE
      e.student_id = s.id AND (
        score < 60 OR score IS NULL
      )
  )
ORDER BY
  s.id;
