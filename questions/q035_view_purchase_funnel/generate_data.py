"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "users": {
        "cols": "id,signed_up_on",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "2024-01-01"
            ],
            [
                2,
                "2024-01-01"
            ],
            [
                3,
                "2024-01-02"
            ],
            [
                4,
                "2024-01-01"
            ],
            [
                5,
                "2024-01-03"
            ]
        ]
    },
    "events": {
        "cols": "id,user_id,event_type,occurred_at",
        "ids": [
            0,
            1
        ],
        "rows": [
            [
                1,
                1,
                "login",
                "2024-01-01 09:00:00"
            ],
            [
                2,
                1,
                "view",
                "2024-01-01 09:01:00"
            ],
            [
                3,
                1,
                "purchase",
                "2024-01-01 09:02:00"
            ],
            [
                4,
                1,
                "login",
                "2024-01-02 09:00:00"
            ],
            [
                5,
                1,
                "login",
                "2024-01-03 09:00:00"
            ],
            [
                6,
                2,
                "purchase",
                "2024-01-01 08:00:00"
            ],
            [
                7,
                2,
                "view",
                "2024-01-01 10:00:00"
            ],
            [
                8,
                2,
                "login",
                "2024-01-03 09:00:00"
            ],
            [
                9,
                3,
                "view",
                "2024-01-02 09:00:00"
            ],
            [
                10,
                3,
                "view",
                "2024-01-02 09:00:00"
            ],
            [
                11,
                4,
                "login",
                "2024-01-01 23:59:00"
            ],
            [
                12,
                4,
                "login",
                "2024-01-02 00:00:00"
            ],
            [
                13,
                4,
                "login",
                "2024-01-04 00:00:00"
            ]
        ]
    }
}


TABLES["events"]["rows"].append([90, 3, "purchase", "2024-01-02 09:00:00"])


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
