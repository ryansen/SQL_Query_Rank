# Running Paid Revenue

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

Return each date with paid orders, its paid revenue, and cumulative paid revenue through that date. Aggregate same-day orders before accumulating. Do not fill missing dates. Order by ordered_on.

## Required output

Return exactly these columns in this order:
- `ordered_on`
- `daily_revenue`
- `running_revenue`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
