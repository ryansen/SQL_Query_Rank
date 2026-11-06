SELECT DISTINCT
  e.department_id,
  e.salary
FROM employees AS e
WHERE
  (
    SELECT
      COUNT(DISTINCT h.salary)
    FROM employees AS h
    WHERE
      h.department_id = e.department_id AND h.salary > e.salary
  ) = 1
ORDER BY
  e.department_id;
