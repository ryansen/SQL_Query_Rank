SELECT DISTINCT
  manager_id,
  report_count
FROM (
  SELECT
    manager_id,
    COUNT(*) OVER (PARTITION BY manager_id) AS report_count
  FROM employees
  WHERE
    NOT manager_id IS NULL
) AS t
WHERE
  report_count >= 2
ORDER BY
  report_count DESC,
  manager_id;
