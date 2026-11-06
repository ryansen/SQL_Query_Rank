SELECT
  d.id AS department_id,
  (
    SELECT
      COUNT(*)
    FROM employees AS e
    WHERE
      e.department_id = d.id
  ) AS employee_count,
  COALESCE(
    (
      SELECT
        SUM(salary)
      FROM employees AS e
      WHERE
        e.department_id = d.id
    ),
    0
  ) AS total_salary
FROM departments AS d
ORDER BY
  d.id;
