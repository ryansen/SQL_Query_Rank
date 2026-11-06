SELECT
  e.id AS employee_id,
  e.manager_id
FROM employees AS e
WHERE
  salary > (
    SELECT
      salary
    FROM employees AS m
    WHERE
      m.id = e.manager_id
  )
ORDER BY
  e.id;
