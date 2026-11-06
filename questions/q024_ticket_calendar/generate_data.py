"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "teams": {
        "cols": "id,name",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "Platform"
            ],
            [
                2,
                "Billing"
            ],
            [
                3,
                "Quiet"
            ]
        ]
    },
    "tickets": {
        "cols": "id,team_id,priority,opened_at,resolved_at",
        "ids": [
            0,
            1
        ],
        "rows": [
            [
                1,
                1,
                "high",
                "2024-01-01 10:00:00",
                "2024-01-01 11:00:00"
            ],
            [
                2,
                1,
                "low",
                "2024-01-01 10:00:00",
                None
            ],
            [
                3,
                2,
                "high",
                "2024-01-02 12:00:00",
                "2024-01-02 14:00:00"
            ],
            [
                4,
                2,
                "high",
                "2024-01-01 10:00:00",
                None
            ],
            [
                5,
                2,
                "high",
                "2024-01-03 00:00:00",
                None
            ],
            [
                6,
                1,
                "low",
                "2024-01-02 12:00:00",
                "2024-01-02 12:00:00"
            ]
        ]
    }
}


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
