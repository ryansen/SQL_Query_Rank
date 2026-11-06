SELECT
  e.id AS employee_id,
  e.manager_id
FROM employees AS e
WHERE
  EXISTS(
    SELECT
      1
    FROM employees AS m
    WHERE
      m.id = e.manager_id AND m.salary < e.salary
  )
ORDER BY
  e.id;
