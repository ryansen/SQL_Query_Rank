SELECT
  e.id AS employee_id,
  e.salary
FROM employees AS e
JOIN (
  SELECT
    department_id,
    AVG(salary) AS average
  FROM employees
  GROUP BY
    department_id
) AS a
  USING (department_id)
WHERE
  e.salary > a.average
ORDER BY
  e.id;
