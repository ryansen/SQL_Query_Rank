"""Schema for q012_second_distinct_salary."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, department_id INTEGER NOT NULL REFERENCES departments(id), salary INTEGER NOT NULL, manager_id INTEGER REFERENCES employees(id));
        CREATE INDEX employees_department_salary ON employees(department_id,salary);
        CREATE INDEX employees_manager ON employees(manager_id);
    """)
