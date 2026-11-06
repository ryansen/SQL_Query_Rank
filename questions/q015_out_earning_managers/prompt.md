# Employees Earning More Than Their Manager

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

Find employees whose salary is strictly higher than their direct manager's. Exclude employees without a manager. Return employee_id and manager_id, ordered by employee_id.

## Required output

Return exactly these columns in this order:
- `employee_id`
- `manager_id`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
