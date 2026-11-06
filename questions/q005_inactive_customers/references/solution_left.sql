SELECT c.id AS customer_id, c.name AS customer_name FROM customers c LEFT JOIN purchases p ON p.customer_id = c.id WHERE p.id IS NULL ORDER BY c.id;
