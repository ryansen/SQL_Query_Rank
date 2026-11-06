import unittest

from scripts.check_secrets import findings, forbidden_path


class SecretChecks(unittest.TestCase):
    def test_detects_keys_without_echoing_values(self):
        token = b"sk-" + b"a" * 35
        result = findings("example.txt", token)
        self.assertIn("OpenAI-style key", result)
        self.assertNotIn(token.decode(), str(result))

    def test_rejects_private_files_but_allows_template(self):
        for name in (".env", ".env.production", "events.sqlite3", "id.key", ".aws/credentials"):
            self.assertTrue(forbidden_path(name), name)
        self.assertFalse(forbidden_path(".env.example"))
        self.assertEqual(findings(".env.example", b"# OPENAI_API_KEY=\n"), [])
