"""Schema for q005_inactive_customers."""

def create_schema(conn):
    conn.execute("CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
    conn.execute("CREATE TABLE purchases (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), purchased_on DATE NOT NULL, amount NUMERIC(10,2) NOT NULL)")
    conn.execute("CREATE INDEX purchases_customer_date ON purchases(customer_id, purchased_on DESC, id DESC)")
