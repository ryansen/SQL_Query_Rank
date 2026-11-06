"""Schema for q026_passed_every_enrollment."""


def create_schema(conn):
    conn.execute("""
        CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
        CREATE TABLE enrollments (student_id INTEGER NOT NULL REFERENCES students(id), course_id INTEGER NOT NULL REFERENCES courses(id), score INTEGER CHECK(score BETWEEN 0 AND 100), PRIMARY KEY(student_id,course_id));
        CREATE INDEX enrollments_course_score ON enrollments(course_id,score);
    """)
