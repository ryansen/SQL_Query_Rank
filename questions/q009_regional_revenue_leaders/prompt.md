# Regional Revenue Leaders

## Scenario

Analyze the sales records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **customers**: `id`, `name`.
- **orders**: `id`, `customer_id`, `region`, `amount`, `status`, `ordered_on`.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), region TEXT NOT NULL, amount NUMERIC(10,2) NOT NULL, status TEXT NOT NULL CHECK(status IN ('paid','refunded','pending')), ordered_on DATE NOT NULL);
CREATE INDEX orders_customer_status ON orders(customer_id,status);
CREATE INDEX orders_region_date ON orders(region,ordered_on);
```

## Task

Find every customer tied for the highest paid revenue within each region. A customer may qualify in several regions. Include regions with paid orders only. Order by region, customer_id.

## Required output

Return exactly these columns in this order:
- `region`
- `customer_id`
- `total_revenue`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
