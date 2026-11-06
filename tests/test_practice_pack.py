"""PostgreSQL integration checks; set QUERYRANK_TEST_DSN to a disposable database."""

import os
import unittest
from datetime import date, datetime
from decimal import Decimal

import psycopg
from psycopg import sql

from queryrank.core.questions import list_questions


EXPECTED = {
    6: [("East", 300), ("West", 150)],
    7: [(1, 150), (2, 150)],
    8: [("2024-01-01", 100, 100), ("2024-01-02", 225, 325), ("2024-02-01", 125, 450)],
    9: [("East", 1, 150), ("East", 2, 150), ("West", 3, 75), ("West", 5, 75)],
    10: [(1,)],
    11: [(2, 120), (3, 120), (5, 90), (6, 90)],
    12: [(1, 100), (2, 60)],
    13: [(1, 3), (5, 2)],
    14: [(1, 4, 420), (2, 3, 240), (3, 0, 0)],
    15: [(2, 1), (3, 1)],
    16: [(1, 3), (2, 3), (3, 0), (4, 0), (5, 2), (6, 0)],
    17: [("Tech",)],
    18: [("Office", 2, 5), ("Office", 3, 5), ("Tech", 5, 20), ("Tech", 6, 20)],
    19: [(1, 2), (3, 2), (4, 2), (5, 2), (6, 1)],
    20: [("Office", 21), ("Tech", 40)],
    21: [(1, 1), (2, 2), (3, 0)],
    22: [(1, 30), (2, 120)],
    23: [(4, 2, "2024-01-01 10:00:00")],
    24: [("2024-01-01", 3), ("2024-01-02", 2), ("2024-01-03", 1), ("2024-01-04", 0), ("2024-01-05", 0)],
    25: [(1, Decimal("66.67")), (2, Decimal("33.33")), (3, 0)],
    26: [(1,), (4,)],
    27: [(1, Decimal("66.67")), (2, Decimal("66.67")), (3, 0)],
    28: [(1, 1, 90), (1, 2, 90), (2, 1, 80)],
    29: [(1, 0), (2, 0), (3, 1), (4, 0), (5, 0)],
    30: [(1, 2), (2, 2)],
    31: [(1,)],
    32: [(1, 0), (2, 0)],
    33: [("2024-01-01", 3), ("2024-01-02", 3), ("2024-01-03", 2), ("2024-01-04", 1)],
    34: [("2024-01-01", 3, 2, Decimal("66.67")), ("2024-01-02", 1, 0, 0), ("2024-01-03", 1, 0, 0)],
    35: [(1,)],
}


def normalized(rows):
    return [tuple(str(v) if isinstance(v, (date, datetime)) else v for v in row) for row in rows]


@unittest.skipUnless(os.getenv("QUERYRANK_TEST_DSN"), "Set QUERYRANK_TEST_DSN for PostgreSQL integration")
class PracticePackTests(unittest.TestCase):
    def test_targeted_boundaries(self):
        questions = {int(q.id[1:4]): q for q in list_questions()}
        cases = [
            (6, "INSERT INTO orders VALUES (90,1,'North',500,'pending','2024-01-01')", EXPECTED[6]),
            (10, "INSERT INTO orders VALUES (90,5,'West',1,'paid','2024-03-01')", EXPECTED[10]),
            (12, "INSERT INTO employees VALUES (90,'Only Salary',3,90,NULL),(91,'Same Salary',3,90,NULL)", EXPECTED[12]),
            (17, "INSERT INTO movements VALUES (90,6,0,'2024-01-01')", []),
            (23, "INSERT INTO tickets VALUES (90,1,'high','2024-01-02 23:59:59',NULL)",
             [(4, 2, "2024-01-01 10:00:00"), (90, 1, "2024-01-02 23:59:59")]),
            (35, "INSERT INTO events VALUES (91,3,'purchase','2024-01-02 09:00:00')", EXPECTED[35]),
        ]
        with psycopg.connect(os.environ["QUERYRANK_TEST_DSN"], autocommit=True) as conn:
            for number, mutation, expected in cases:
                with self.subTest(question=number), conn.transaction():
                    q = questions[number]
                    conn.execute("CREATE SCHEMA test_boundary")
                    conn.execute("SET LOCAL search_path TO test_boundary")
                    q.setup_schema(conn)
                    q.generate_data(conn, "small")
                    conn.execute(mutation)
                    for ref in q.references:
                        self.assertEqual(normalized(conn.execute(ref.read_text()).fetchall()), expected)
                    conn.execute("DROP SCHEMA test_boundary CASCADE")

    def test_all_references_and_sizes(self):
        questions = [q for q in list_questions() if 6 <= int(q.id.split("_")[0][1:]) <= 35]
        self.assertEqual(len(questions), 30)
        with psycopg.connect(os.environ["QUERYRANK_TEST_DSN"], autocommit=True) as conn:
            for q in questions:
                number = int(q.id.split("_")[0][1:])
                self.assertEqual(len(q.references), 3)
                for size in ("small", "medium", "large"):
                    with self.subTest(question=q.id, size=size), conn.transaction():
                        schema = "test_" + q.id
                        conn.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
                        conn.execute(sql.SQL("SET LOCAL search_path TO {}").format(sql.Identifier(schema)))
                        conn.execute("SET LOCAL statement_timeout = '20s'")
                        q.setup_schema(conn)
                        q.generate_data(conn, size)
                        conn.execute("ANALYZE")
                        answers = []
                        for ref in q.references:
                            cur = conn.execute(ref.read_text(encoding="utf-8"))
                            answers.append((tuple(c.name for c in cur.description), normalized(cur.fetchall())))
                        self.assertEqual(answers[0], answers[1], q.id)
                        self.assertEqual(answers[0], answers[2], q.id)
                        section = q.prompt.split("## Required output", 1)[1]
                        columns = tuple(line.split("`")[1] for line in section.splitlines() if line.startswith("- `"))
                        self.assertEqual(answers[0][0], columns, q.id)
                        if size == "small":
                            self.assertEqual(answers[0][1], EXPECTED[number], q.id)
                        conn.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))
