SELECT
  e.id AS employee_id,
  e.salary
FROM employees AS e
WHERE
  e.salary > (
    SELECT
      AVG(salary)
    FROM employees AS p
    WHERE
      p.department_id = e.department_id
  )
ORDER BY
  e.id;
