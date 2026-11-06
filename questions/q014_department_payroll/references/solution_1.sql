SELECT
  d.id AS department_id,
  COUNT(e.id) AS employee_count,
  CAST(COALESCE(SUM(e.salary), 0) AS BIGINT) AS total_salary
FROM departments AS d
LEFT JOIN employees AS e
  ON e.department_id = d.id
GROUP BY
  d.id
ORDER BY
  d.id;
