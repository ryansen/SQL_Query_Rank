"""Deterministic edge-case fixtures, scaled as independent ID groups."""

TABLES = {
    "departments": {
        "cols": "id,name",
        "ids": [
            0
        ],
        "rows": [
            [
                1,
                "Engineering"
            ],
            [
                2,
                "Operations"
            ],
            [
                3,
                "Empty"
            ]
        ]
    },
    "employees": {
        "cols": "id,name,department_id,salary,manager_id",
        "ids": [
            0,
            2,
            4
        ],
        "rows": [
            [
                1,
                "Ari",
                1,
                100,
                None
            ],
            [
                2,
                "Bo",
                1,
                120,
                1
            ],
            [
                3,
                "Cam",
                1,
                120,
                1
            ],
            [
                4,
                "Dee",
                1,
                80,
                1
            ],
            [
                5,
                "Em",
                2,
                90,
                None
            ],
            [
                6,
                "Fox",
                2,
                90,
                5
            ],
            [
                7,
                "Gray",
                2,
                60,
                5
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
