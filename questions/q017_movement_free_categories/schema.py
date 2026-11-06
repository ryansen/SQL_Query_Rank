"""Schema for q017_movement_free_categories."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price NUMERIC(10,2) NOT NULL, reorder_level INTEGER NOT NULL);
        CREATE TABLE movements (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL, moved_on DATE NOT NULL);
        CREATE INDEX movements_product ON movements(product_id);
    """)
