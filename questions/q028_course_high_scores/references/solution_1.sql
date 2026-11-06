SELECT
  course_id,
  student_id,
  score
FROM (
  SELECT
    e.*,
    DENSE_RANK() OVER (PARTITION BY course_id ORDER BY score DESC) AS r
  FROM enrollments AS e
  WHERE
    NOT score IS NULL
) AS t
WHERE
  r = 1
ORDER BY
  course_id,
  student_id;
