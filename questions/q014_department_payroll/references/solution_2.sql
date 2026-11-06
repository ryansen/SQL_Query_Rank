WITH t AS (
  SELECT
    department_id,
    COUNT(*) AS employee_count,
    SUM(salary) AS total_salary
  FROM employees
  GROUP BY
    department_id
)
SELECT
  d.id AS department_id,
  COALESCE(t.employee_count, 0) AS employee_count,
  COALESCE(t.total_salary, 0) AS total_salary
FROM departments AS d
LEFT JOIN t
  ON t.department_id = d.id
ORDER BY
  d.id;
