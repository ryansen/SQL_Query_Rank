"""QueryRank - PostgreSQL SQL practice and query evaluation CLI."""

import typer
from rich.console import Console
from queryrank.commands import metrics

from queryrank.commands import (
    auth,
    challenge,
    evaluate,
)

app = typer.Typer(
    name="queryrank",
    help="[bold cyan]QueryRank[/] — Practice SQL. Measure efficiency. Rank your queries.",
    rich_markup_mode="rich",
    no_args_is_help=True,
)

console = Console()

# Register command groups
app.add_typer(auth.app, name=None)          # login, profile
app.add_typer(challenge.app, name=None)     # generate, list, start
app.add_typer(evaluate.app, name=None)      # submit, explain, benchmark
app.add_typer(metrics.app, name=None)


def main() -> None:
    app()


@app.command()
def web(port: int = typer.Option(8766, min=1024, max=65535)):
    """Launch the QueryRank browser app."""
    from queryrank.web import serve
    serve(port)


if __name__ == "__main__":
    main()
