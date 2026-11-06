WITH m AS (
  SELECT
    department_id,
    MAX(salary) AS salary
  FROM employees
  GROUP BY
    department_id
)
SELECT
  e.department_id,
  MAX(e.salary) AS salary
FROM employees AS e
JOIN m
  ON m.department_id = e.department_id
WHERE
  e.salary < m.salary
GROUP BY
  e.department_id
ORDER BY
  e.department_id;
