"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "products": {
        "cols": "id,name,category,price,reorder_level",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "Pen",
                "Office",
                2,
                5
            ],
            [
                2,
                "Pad",
                "Office",
                5,
                3
            ],
            [
                3,
                "Book",
                "Office",
                5,
                2
            ],
            [
                4,
                "Cable",
                "Tech",
                10,
                2
            ],
            [
                5,
                "Adapter",
                "Tech",
                20,
                4
            ],
            [
                6,
                "Mouse",
                "Tech",
                20,
                1
            ]
        ]
    },
    "movements": {
        "cols": "id,product_id,quantity,moved_on",
        "ids": [
            0,
            1
        ],
        "rows": [
            [
                1,
                1,
                10,
                "2024-01-01"
            ],
            [
                2,
                1,
                -7,
                "2024-01-02"
            ],
            [
                3,
                2,
                3,
                "2024-01-01"
            ],
            [
                4,
                3,
                0,
                "2024-01-01"
            ],
            [
                5,
                4,
                10,
                "2024-01-01"
            ],
            [
                6,
                4,
                -10,
                "2024-01-02"
            ],
            [
                7,
                5,
                2,
                "2024-01-01"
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
