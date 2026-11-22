# Luca Cavallotto — Portfolio

Personal portfolio presenting my background, technical skills, and personal,
high school, and university software projects.

**Website:** [lucacavallotto.github.io](https://lucacavallotto.github.io/)

## Overview

A static React single-page application built with Vite and published on GitHub
Pages. Content comes from local JSON files bundled at build time. The site has
no backend, runtime data fetching, analytics, CSS framework, or external icon CDN.

The profile covers my MSc in Computer Engineering at Politecnico di Torino,
specializing in Artificial Intelligence and Data Analytics, alongside my
Computer Science background and interests in technology, motorsport, and running.

## Pages and features

- **Home:** introduction, animated profile phrases, social links, a project of
  the day, and a featured-project carousel with pause, arrows, indicators, and
  touch swipe. Daily project selection is deterministic and calculated when the
  page mounts; featured projects exclude the project of the day.
- **Skills:** technical skills, education, experience, languages, and interests.
- **Projects:** text search; category, language, and year filters; alphabetical,
  newest, oldest, and category sorting; and a visible result count.
- **Project details:** description, category, language, release date, optional
  external links, and a **Copy project link** action. If clipboard access fails,
  the page offers a selectable URL for manual copying.
- **Appearance:** responsive layouts, automatic light/dark colors following the
  system preference, category badges, and monochrome SVG project icons.
- **Accessibility support:** skip-to-content control, visible keyboard focus,
  keyboard-operated filter dropdowns, inert collapsed filter content, status
  announcements, and reduced-motion preferences for typing and autoplay.

Routes use `HashRouter` so direct links work on GitHub Pages without a server
fallback:

| Page | Route |
| --- | --- |
| Home | `#/` |
| Skills | `#/skills` |
| Projects | `#/projects` |
| Project detail | `#/project/:id` |

Search and filter state is stored inside the hash route's query string, for
example `#/projects?tag=Personal&lang=JavaScript&sort=newest`. Opening a project
from the list preserves that route for the return link, with scroll restoration.
Unknown project IDs redirect to the catalogue; other unknown routes show a 404 page.

## Technology

| Area | Implementation |
| --- | --- |
| UI | React 19 |
| Routing | React Router 7 |
| Development and build | Vite 7 with the React plugin |
| Styling | Plain CSS, custom properties, Flexbox, and Grid |
| Content | Local JSON files |
| Icons | Local Phosphor Fill SVGs and inline interface SVGs |
| Hosting | GitHub Pages through GitHub Actions |

## Local development

Use **Node.js 22.12+** and npm. The current Vite toolchain also supports Node
20.19+, but the deployment workflow uses Node 22.

```bash
git clone https://github.com/LucaCavallotto/lucacavallotto.github.io.git
cd lucacavallotto.github.io
npm ci
npm run dev
```

Open the local URL printed by Vite. Run the development server rather than opening
`index.html` directly; the source uses JSX and module imports processed by Vite.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the versions recorded in `package-lock.json` |
| `npm run dev` | Start the development server with hot reloading |
| `npm run build` | Generate the production site in `dist/` |
| `npm run preview` | Serve an existing production build locally |

To inspect the production build, run `npm run build` followed by `npm run preview`.
`dist/` is generated output; make changes in the source files.

## Updating content

| Content | Source |
| --- | --- |
| Project catalogue and links | `src/data/projects.json` |
| Skills, education, experience, languages, interests | `src/data/skills.json` |
| Animated profile phrases | `src/data/phrases.json` |
| Home introduction | `src/pages/Home.jsx` |
| Social links and navigation | `src/lib/constants.js` |
| SEO and social preview metadata | `index.html` |
| Browser title template | `src/hooks/useDocumentTitle.js` |

### Add or edit a project

Add an entry to `src/data/projects.json`, using this structure:

```json
{
  "id": "example-project",
  "title": "Example Project",
  "type": "app",
  "icon": "gear",
  "tag": "Personal",
  "language": "JavaScript",
  "release_date": "2026-01-15",
  "description_short": "A short summary for the project card.",
  "description_long": "A fuller description for the project detail page.",
  "links": [
    {
      "text": "View on GitHub",
      "url": "https://github.com/LucaCavallotto/example-project"
    },
    {
      "type": "live",
      "url": "https://lucacavallotto.github.io/example-project/"
    }
  ]
}
```

- Keep `id` unique and stable: it forms the public detail URL. Renaming a title
  does not require changing its ID or breaking previously shared links.
- Use `YYYY-MM-DD` for `release_date`; the UI displays `DD/MM/YYYY`.
- Use `type: "website"` for **Open Website**. Live links on other project types
  display **Open App**. A live link is identified by `type: "live"` on that link.
- Other links display their `text`. **View on GitHub** uses the secondary link
  style; link styles are defined in `src/lib/projects.js`.
- Set `links: []` when there are no public destinations. The detail page still
  includes Copy project link, using the portfolio's public domain.
- Category colors are defined for `Personal` (green), `High School` (yellow),
  `BSc` (red), and `MSc` (blue), with separate light/dark palettes. New categories
  use a neutral badge until a color is added in `src/styles/home.css`.
- Filter options and counts are derived from the catalogue automatically.

### Project icons

Use an icon name rather than an emoji. Available names are `folder`, `gear`,
`person-simple-run`, `brain`, `crown`, `newspaper`, `drop`, and `wallet`.
Missing or unrecognized names fall back to `folder`.

Assets are stored in `src/assets/icons/phosphor/` and registered in
`src/components/project/ProjectIcon.jsx`. CSS masks inherit the surrounding text
color, including the dark theme. Vite bundles these local assets; small SVGs may
be inlined into the build. There are no external icon requests at runtime.

To add an icon, save the official Phosphor Fill SVG in that directory and register
its import in `ProjectIcon.jsx`. Keep the upstream license with the assets.

## Source structure

```text
.github/workflows/deploy.yml   Build and deploy to GitHub Pages
index.html                    HTML shell, metadata, favicons
public/                       Static favicons copied into the build
src/
  main.jsx                    React mount, styles, legacy URL normalization
  App.jsx                     Shared layout and routes
  assets/icons/phosphor/      Project SVGs, provenance, MIT license
  components/
    layout/                   Navigation, footer, social links, interface icons
    project/                  Cards, filters, carousel, icons, links, clipboard action
    skills/                   Skill lists and education/experience timelines
  data/                       Project, skill, and profile phrase JSON
  hooks/                      Carousel, typing, swipe, media, scroll, page titles
  lib/                        Constants and project filtering/selection helpers
  pages/                      Home, Skills, Projects, ProjectDetail, NotFound
  styles/                     Shared and page-specific CSS
```

## Verification

There is currently no automated test suite or lint script. Before committing:

```bash
npm run build
git diff --check
```

Also check the affected behavior in the browser:

- Narrow mobile and desktop layouts, light/dark themes, and long project titles.
- Keyboard navigation, collapsed filters, dropdown selection, and focus visibility.
- Search, combined filters, sorting, empty results, counts, and returning from details.
- Carousel controls and reduced-motion behavior.
- Project detail URLs, external destinations, and clipboard success/failure behavior.

A successful build checks bundling; it does not replace these interaction checks.

## Deployment

The repository is a GitHub user site served from the domain root, so Vite's
`base` is `/`. Configure GitHub Pages to use **GitHub Actions**.

A push to `main` triggers `.github/workflows/deploy.yml`. It installs dependencies
with `npm ci`, builds on Node 22, uploads `dist/`, and deploys with the official
GitHub Pages actions. The workflow also supports manual runs. Deployments use
`concurrency: pages` with `cancel-in-progress: false`.

Creating a local commit does not deploy the site. Publishing requires pushing
to `main` or running the workflow manually.

## Credits and usage

Project icons are from [Phosphor Icons](https://github.com/phosphor-icons/core),
used under the [included MIT license](src/assets/icons/phosphor/LICENSE).

Portfolio code is available to read and learn from. Personal text, project
descriptions, and imagery are not licensed for reuse. The Phosphor MIT license
applies to those icon assets, not to the repository as a whole.
