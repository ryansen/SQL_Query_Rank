SELECT
  m.id AS manager_id,
  COUNT(r.id) AS report_count
FROM employees AS m
JOIN employees AS r
  ON r.manager_id = m.id
GROUP BY
  m.id
HAVING
  COUNT(r.id) >= 2
ORDER BY
  report_count DESC,
  m.id;
