# Students Taking Multiple Courses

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

Return students enrolled in at least two distinct courses, regardless of whether scores are graded. Output student_id and course_count, ordered by course_count descending then student_id.

## Required output

Return exactly these columns in this order:
- `student_id`
- `course_count`

Use PostgreSQL. Do not add extra output columns. Numeric values must follow the stated rounding rules. Larger datasets contain additional independent groups with distinct IDs; do not hardcode IDs or expected counts.
