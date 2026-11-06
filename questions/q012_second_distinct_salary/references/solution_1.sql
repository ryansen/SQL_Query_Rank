SELECT DISTINCT
  department_id,
  salary
FROM (
  SELECT
    department_id,
    salary,
    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS r
  FROM employees
) AS t
WHERE
  r = 2
ORDER BY
  department_id;
