# Ungraded Work per Student

## Scenario

Analyze the learning records described below. IDs, rather than names, identify records; names can repeat.

## Schema

- **students**: `id`, `name`.
- **courses**: `id`, `title`.
- **enrollments**: `student_id`, `course_id`, `score`.

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE enrollments (student_id INTEGER NOT NULL REFERENCES students(id), course_id INTEGER NOT NULL REFERENCES courses(id), score INTEGER CHECK(score BETWEEN 0 AND 100), PRIMARY KEY(student_id,course_id));
CREATE INDEX enrollments_course_score ON enrollments(course_id,score);
```

## Task

Return every student with the number of enrollments still ungraded (score IS NULL). Students without enrollments must have 0, not 1. Order by student_id.

## Required output

Return exactly these columns in this order:
- `student_id`
- `ungraded_count`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
