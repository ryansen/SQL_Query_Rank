SELECT
  student_id
FROM enrollments
EXCEPT
SELECT
  student_id
FROM enrollments
WHERE
  score < 60 OR score IS NULL
ORDER BY
  student_id;
