"""Schema for q009_regional_revenue_leaders."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), region TEXT NOT NULL, amount NUMERIC(10,2) NOT NULL, status TEXT NOT NULL CHECK(status IN ('paid','refunded','pending')), ordered_on DATE NOT NULL);
        CREATE INDEX orders_customer_status ON orders(customer_id,status);
        CREATE INDEX orders_region_date ON orders(region,ordered_on);
    """)
