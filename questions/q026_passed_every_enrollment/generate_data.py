"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "students": {
        "cols": "id,name",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "Ali"
            ],
            [
                2,
                "Bea"
            ],
            [
                3,
                "Cy"
            ],
            [
                4,
                "Dot"
            ],
            [
                5,
                "Eli"
            ]
        ]
    },
    "courses": {
        "cols": "id,title",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "SQL"
            ],
            [
                2,
                "Python"
            ],
            [
                3,
                "Unused"
            ]
        ]
    },
    "enrollments": {
        "cols": "student_id,course_id,score",
        "ids": [
            0,
            1
        ],
        "rows": [
            [
                1,
                1,
                90
            ],
            [
                1,
                2,
                80
            ],
            [
                2,
                1,
                90
            ],
            [
                2,
                2,
                50
            ],
            [
                3,
                1,
                None
            ],
            [
                4,
                2,
                60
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
