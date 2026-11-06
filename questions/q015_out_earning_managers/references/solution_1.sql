SELECT
  e.id AS employee_id,
  e.manager_id
FROM employees AS e
JOIN employees AS m
  ON e.manager_id = m.id
WHERE
  e.salary > m.salary
ORDER BY
  e.id;
