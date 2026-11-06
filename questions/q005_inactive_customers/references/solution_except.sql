SELECT id AS customer_id, name AS customer_name FROM customers EXCEPT SELECT c.id, c.name FROM customers c JOIN purchases p ON p.customer_id = c.id ORDER BY customer_id;
