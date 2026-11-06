SELECT
  manager_id,
  COUNT(*) AS report_count
FROM employees
WHERE
  NOT manager_id IS NULL
GROUP BY
  manager_id
HAVING
  COUNT(*) >= 2
ORDER BY
  report_count DESC,
  manager_id;
