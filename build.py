"""Build the portfolio site.

Run it from the project folder:

    uv run build.py

What it does
1. Renders the Jinja2 templates and data in templates/ into docs/.
2. Copies static/ (css, js, images) into docs/static/.
3. Copies any hand-written page in the project root that has no template yet, so docs/ is
   always a complete site while you convert pages one at a time.

Output files are flat, exactly like your current site (docs/index.html, docs/works_hobby.html ...),
so the htmx links such as hx-get="./works_hobby.html" keep working. Put page templates in
templates/, shared Jinja components in templates/components/, reusable macros in
templates/macros/, and content data in templates/data/.

Preview the result with:

    uv run python -m http.server -d docs 8000
"""

import shutil
import subprocess
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape

ROOT = Path(__file__).parent
TEMPLATES = ROOT / "templates"
OUTPUT = ROOT / "docs"


def copy_js_assets() -> None:
    js_dir = OUTPUT / "static" / "js"
    js_dir.mkdir(parents=True, exist_ok=True)
    assets = {
        "node_modules/htmx.org/dist/htmx.min.js": "htmx.min.js",
        "node_modules/htmx.org/LICENSE": "htmx-LICENSE.txt",
        "node_modules/typed.js/dist/typed.umd.js": "typed.umd.js",
        "node_modules/typed.js/LICENSE.txt": "typed-LICENSE.txt",
    }
    for source, filename in assets.items():
        shutil.copyfile(ROOT / source, js_dir / filename)


def main() -> None:
    env = Environment(
        loader=FileSystemLoader(TEMPLATES),
        autoescape=select_autoescape(("html", "xml")),
        trim_blocks=True,            # no blank line left behind by {% ... %} lines
        lstrip_blocks=True,
        keep_trailing_newline=True,
        undefined=StrictUndefined,   # a typo in a variable name is an error, not an empty string
    )
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    shutil.copytree(ROOT / "static", OUTPUT / "static")
    (OUTPUT / ".nojekyll").touch()

    # templates/index.html -> docs/index.html
    # templates/<page>.html -> docs/<page>.html
    jobs = {"index.html": "index.html"}
    for page in sorted(TEMPLATES.glob("*.html")):
        if page.name not in {"index.html", "base.html"}:
            jobs[page.name] = page.name

    for template_name, output_name in jobs.items():
        html = env.get_template(template_name).render()
        (OUTPUT / output_name).write_text(html, encoding="utf-8")
        print(f"  built   {output_name}")

    subprocess.run(["npm", "run", "build:css"], cwd=ROOT, check=True)
    copy_js_assets()

    # pages that are still hand-written
    built = set(jobs.values())
    for page in sorted(ROOT.glob("*.html")):
        if page.name not in built:
            shutil.copy(page, OUTPUT / page.name)
            print(f"  copied  {page.name}  (no template yet)")

    print(f"\nDone: {OUTPUT}")


if __name__ == "__main__":
    main()
