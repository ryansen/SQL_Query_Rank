# Inventory Value by Category

## Scenario

Analyze the inventory records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **products**: `id`, `name`, `category`, `price`, `reorder_level`.
- **movements**: `id`, `product_id`, `quantity`, `moved_on`.

```sql
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price NUMERIC(10,2) NOT NULL, reorder_level INTEGER NOT NULL);
CREATE TABLE movements (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL, moved_on DATE NOT NULL);
CREATE INDEX movements_product ON movements(product_id);
```

## Task

For every category sum each product's stock multiplied by its current price. Products with no movements contribute zero. Do not round intermediate values. Order by category.

## Required output

Return exactly these columns in this order:
- `category`
- `inventory_value`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
