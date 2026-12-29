# Nahid Mubin Portfolio

This is a personal project owned by Nahid Mubin. No use, copying, modification,
distribution, or derivative work is permitted without prior written permission.
See [LICENSE](LICENSE) for the full terms.

This is a static site. Jinja2 renders the page templates, Tailwind CSS is compiled at build time,
and HTMX loads the generated HTML fragments in the browser. GitHub Pages serves the output; no
Python server is needed in production.

## Build and preview

Install [uv](https://docs.astral.sh/uv/) and Node.js 22 or newer, then run:

```sh
npm ci
uv sync --locked
uv run build.py
uv run python -m http.server -d docs 8000
```

Open <http://localhost:8000>. Page templates live directly under `templates/`; `base.html` defines
the shared page shell, and `index.html` extends it. Reusable UI lives in `templates/components/`,
Jinja macros in `templates/macros/` and template data in `templates/data/`. The build writes the
ready-to-publish site to `docs/`. This folder is generated locally and is not committed; GitHub
Actions builds and deploys it from the source files.
Hobby and professional work entries and their modal details are combined in
`templates/data/hobby_works_data.html` and `templates/data/professional_works_data.html`.
Detail content uses named fields such as `overview`, `how_it_works`, `credits`, `results`, and
`gallery`; external links are stored in each entry's `links` array.
Certificate cards and their details, along with navigation links, are defined in
`templates/data/`. Shared work-card and detail markup lives in
`templates/macros/hobby_works_card.html`, `templates/macros/professional_works_card.html`,
and `templates/macros/work_detail.html`; certificate cards use
`templates/macros/certificates_card.html`. Awards remain in the page template because their layout
differs from the shared work cards.
Poppins and Comic Neue are bundled in `static/fonts/` under the SIL Open Font License, with the
licenses included alongside the font files. HTMX and Typed.js are installed locally through npm
and copied, with their license files, into `docs/static/js/`; the deployed pages do not load
these libraries from a CDN.

## GitHub Pages deployment

In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub
Actions**. Pushing to `main` runs `.github/workflows/pages.yml`, which installs the build
dependencies, generates the site in `docs/`, and deploys it to GitHub Pages. You can also start a
deployment manually from the workflow's **Actions** page.

The site uses relative asset and HTMX URLs, so it works both on a user/organization site and on a
project site hosted under a repository path.
