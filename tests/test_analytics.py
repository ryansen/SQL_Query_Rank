import os
import tempfile
import unittest
from unittest.mock import patch

from queryrank.core.analytics import connect, metrics, track


class AnalyticsTests(unittest.TestCase):
    def test_funnel_deduplicates_retries_and_counts_return_days(self):
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, {"QUERYRANK_HOME": root, "QUERYRANK_TRACKING": "1"}):
            track("challenge_started", "q1")
            track("challenge_started", "q1")
            track("query_submitted", "q1")
            data = metrics()
            self.assertEqual(data["challenges"][0]["started"], 1)
            self.assertEqual(data["challenges"][0]["before_feedback"], 1)
            track("feedback_viewed", "q1")
            track("challenge_completed", "q1")
            with connect() as db:
                db.execute("UPDATE events SET day = '2020-01-01' WHERE event = 'challenge_started'")
            data = metrics()
            self.assertEqual(data["challenges"][0]["completion_rate"], 100)
            self.assertEqual(data["returning_users"], 1)

    def test_opt_out_writes_nothing(self):
        with tempfile.TemporaryDirectory() as root, patch.dict(os.environ, {"QUERYRANK_HOME": root, "QUERYRANK_TRACKING": "0"}):
            track("challenge_started", "q1")
            self.assertEqual(os.listdir(root), [])
