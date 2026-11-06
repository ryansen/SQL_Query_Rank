# Latest Purchase per Customer

## Schema

- customers: id INTEGER PRIMARY KEY, name TEXT NOT NULL.
- purchases: id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), purchased_on DATE NOT NULL, amount NUMERIC(10,2) NOT NULL.
- Index: (customer_id, purchased_on DESC, id DESC).

## Task

Return the latest purchase for each customer who has purchases. Break purchase-date ties by the highest purchase id. Output customer_id, purchase_id, purchased_on, amount, ordered by customer_id ascending.

Include fewer rows when fewer customers qualify. Names may repeat. Dates may tie.
