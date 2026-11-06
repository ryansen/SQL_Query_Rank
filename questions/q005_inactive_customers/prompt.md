# Customers Without Purchases

## Schema

- customers: id INTEGER PRIMARY KEY, name TEXT NOT NULL.
- purchases: id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), purchased_on DATE NOT NULL, amount NUMERIC(10,2) NOT NULL.
- Index: (customer_id, purchased_on DESC, id DESC).

## Task

Return customers with no purchases. Output customer_id and customer_name, ordered by customer_id ascending. Customers with a zero-value purchase are active and must be excluded.

Include fewer rows when fewer customers qualify. Names may repeat. Dates may tie.
