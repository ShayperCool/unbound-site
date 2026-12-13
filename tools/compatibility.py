"""Keep the server-rendered feature table in sync with compatibility.json."""
import argparse
import json
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / "unity-compatibility/index.html"


def render(feature):
    name, status, scope, url = (
        escape(feature[key]) for key in ("area", "status", "scope", "source")
    )
    if status not in ("Supported", "Partial", "Unsupported") or not url.startswith("https://github.com/ShayperCool/unbound/"):
        raise ValueError(feature)
    return f'''        <tr>
          <th scope="row"><a href="{url}">{name}</a></th>
          <td data-status="{status}">{status}</td>
          <td>{scope}</td>
        </tr>'''


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = json.loads((root / "compatibility.json").read_text())
    html = page.read_text()
    start, end = "      <tbody>\n", "      </tbody>"
    top, bottom = html.split(start)
    _, tail = bottom.split(end)
    rows = "\n".join(render(row) for row in data["features"])
    updated = top + start + rows + "\n" + end + tail
    if args.check:
        if updated != html:
            raise SystemExit("Run python3 tools/compatibility.py and commit the updated table.")
    else:
        page.write_text(updated)
