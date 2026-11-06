SELECT
  e.course_id,
  e.student_id,
  e.score
FROM enrollments AS e
WHERE
  NOT e.score IS NULL
  AND NOT EXISTS(
    SELECT
      1
    FROM enrollments AS h
    WHERE
      h.course_id = e.course_id AND h.score > e.score
  )
ORDER BY
  e.course_id,
  e.student_id;
