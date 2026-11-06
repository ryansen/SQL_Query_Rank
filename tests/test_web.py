import unittest
from unittest.mock import patch

from queryrank.web import evaluate, validate_query


class WebTests(unittest.TestCase):
    def test_accepts_select_and_cte(self):
        validate_query("SELECT 1")
        validate_query("WITH q AS (SELECT 1 AS n) SELECT n FROM q")

    def test_rejects_writes_and_multiple_statements(self):
        for sql in ("DELETE FROM customers", "SELECT 1; SELECT 2", "SELECT * INTO backup FROM customers",
                    "WITH q AS (DELETE FROM customers RETURNING *) SELECT * FROM q"):
            with self.subTest(sql=sql), self.assertRaises(ValueError):
                validate_query(sql)

    def test_invalid_inputs_never_connect(self):
        with patch("queryrank.web.psycopg.connect") as connect:
            for data in ({"question": "missing"}, {"question":"q004_latest_purchase", "sql":"SELECT 1", "runs":0},
                         {"question":"q004_latest_purchase", "sql":"DROP TABLE customers"}):
                with self.assertRaises(ValueError):
                    evaluate(data)
            connect.assert_not_called()
