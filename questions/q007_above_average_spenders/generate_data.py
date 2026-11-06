"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "customers": {
        "cols": "id,name",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "Alex"
            ],
            [
                2,
                "Blair"
            ],
            [
                3,
                "Casey"
            ],
            [
                4,
                "Drew"
            ],
            [
                5,
                "Alex"
            ]
        ]
    },
    "orders": {
        "cols": "id,customer_id,region,amount,status,ordered_on",
        "ids": [
            0,
            1
        ],
        "rows": [
            [
                1,
                1,
                "East",
                100,
                "paid",
                "2024-01-01"
            ],
            [
                2,
                1,
                "East",
                50,
                "paid",
                "2024-02-01"
            ],
            [
                3,
                2,
                "East",
                150,
                "paid",
                "2024-01-02"
            ],
            [
                4,
                3,
                "West",
                75,
                "paid",
                "2024-02-01"
            ],
            [
                5,
                3,
                "West",
                200,
                "refunded",
                "2024-01-01"
            ],
            [
                6,
                4,
                "West",
                0,
                "paid",
                "2024-01-01"
            ],
            [
                7,
                2,
                "East",
                999,
                "pending",
                "2024-02-01"
            ],
            [
                8,
                5,
                "West",
                75,
                "paid",
                "2024-01-02"
            ]
        ]
    }
}


TABLES["customers"]["rows"].extend([[6, "No Orders"], [7, "Refund Only"]])
TABLES["orders"]["rows"].append([9, 7, "North", 500, "refunded", "2024-01-01"])


def generate(conn, size="medium"):
    copies = {"small": 1, "medium": 20, "large": 1000}[size]
    with conn.cursor() as cur:
        for table, spec in TABLES.items():
            rows = []
            for group in range(copies):
                for original in spec["rows"]:
                    row = list(original)
                    for index in spec["ids"]:
                        if row[index] is not None:
                            row[index] += group * 100
                    rows.append(tuple(row))
            placeholders = ", ".join(["%s"] * len(spec["cols"].split(",")))
            cur.executemany(
                "INSERT INTO " + table + " (" + spec["cols"] + ") VALUES (" + placeholders + ")",
                rows,
            )
