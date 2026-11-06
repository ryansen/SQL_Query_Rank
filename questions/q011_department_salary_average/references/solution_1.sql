SELECT
  id AS employee_id,
  salary
FROM (
  SELECT
    e.*,
    AVG(salary) OVER (PARTITION BY department_id) AS average
  FROM employees AS e
) AS x
WHERE
  salary > average
ORDER BY
  id;
