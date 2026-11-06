"""Seeded purchase data with inactive customers, date ties and zero amounts."""
import random
from datetime import date, timedelta


def generate(conn, size="medium"):
    n = {"small": 50, "medium": 1000, "large": 20000}[size]
    rng = random.Random(42)
    customers = [(i, "Customer " + str(i % 17)) for i in range(1, n + 1)]
    purchases = []
    for cid in range(1, n + 1):
        if cid % 5 == 0:
            continue
        for offset in range(rng.randint(1, 12)):
            purchases.append((len(purchases) + 1, cid, date(2024, 1, 1) + timedelta(days=offset // 2), rng.randrange(10000) / 100))
    purchases.append((len(purchases) + 1, 1, date(2025, 1, 1), 0))
    with conn.cursor() as cur:
        cur.executemany("INSERT INTO customers VALUES (%s, %s)", customers)
        cur.executemany("INSERT INTO purchases VALUES (%s, %s, %s, %s)", purchases)
