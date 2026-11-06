SELECT DISTINCT ON (customer_id) customer_id, id AS purchase_id, purchased_on, amount FROM purchases ORDER BY customer_id, purchased_on DESC, id DESC;
