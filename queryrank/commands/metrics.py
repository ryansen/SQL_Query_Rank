"""Usage dashboard for the local installation."""

import json

import typer
from rich.console import Console
from rich.table import Table

from queryrank.core.analytics import metrics as read_metrics

app = typer.Typer()


@app.command()
def metrics(json_output: bool = typer.Option(False, "--json", help="Export aggregate metrics as JSON")):
    """Show completion, return usage, and challenge drop-off counts."""
    data = read_metrics()
    if json_output:
        typer.echo(json.dumps(data, indent=2))
        return
    console = Console()
    users = data["users"]
    returning = data["returning_users"]
    console.print(f"Local users: {users} | Returning on another UTC day: {returning} ({100 * returning / users if users else 0:.0f}%)")
    table = Table(title="Challenge funnel (unique local users)")
    for label in ("Challenge", "Started", "Submitted", "Feedback", "Completed", "Completion", "No submit", "No feedback", "Not complete"):
        table.add_column(label)
    for row in data["challenges"]:
        table.add_row(row["challenge"], *(str(row[k]) for k in ("started", "submitted", "feedback", "completed")),
                      f"{row['completion_rate']:.0f}%", *(str(row[k]) for k in ("before_submit", "before_feedback", "before_completion")))
    console.print(table)
    console.print("Drop-offs are unfinished to date, not confirmed abandonment. Feedback means displayed.")
