SELECT
  student_id
FROM enrollments
GROUP BY
  student_id
HAVING
  COUNT(*) = COUNT(CASE WHEN score >= 60 THEN 1 END)
ORDER BY
  student_id;
