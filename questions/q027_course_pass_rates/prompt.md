# Course Pass Rates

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

Return every course's pass percentage, where score >=60 passes and NULL is ungraded and counts as not passed. Denominator is all enrollments in the course. Empty courses have 0.00 percent. Round the final percentage to 2 decimals. Order by course_id.

## Required output

Return exactly these columns in this order:
- `course_id`
- `pass_pct`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
