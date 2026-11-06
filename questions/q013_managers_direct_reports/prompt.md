# Managers with Multiple Direct Reports

## Scenario

Analyze the staffing records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **departments**: `id`, `name`.
- **employees**: `id`, `name`, `department_id`, `salary`, `manager_id`.

```sql
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES departments(id), salary INTEGER NOT NULL, manager_id INTEGER REFERENCES employees(id));
CREATE INDEX employees_department_salary ON employees(department_id,salary);
CREATE INDEX employees_manager ON employees(manager_id);
```

## Task

Return managers with at least two direct reports and count those reports. Count only one reporting level, including reports in other departments. Order by report_count descending, then manager_id.

## Required output

Return exactly these columns in this order:
- `manager_id`
- `report_count`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
