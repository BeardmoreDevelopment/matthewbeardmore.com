# matthewbeardmore.com

Personal site. Astro (static, multi-page), plain CSS, and a small amount of bundled client-side TypeScript. No UI framework, no runtime dependencies and no requests to any other site: the two fonts (Fraunces and Victor Mono) are served from `src/fonts/`.

The site is drawn as a code editor. Each page is a "file" in a source tree: the file tree and the tabs are the navigation (ordinary links), the page content is typeset on numbered lines, and a preview pane beside it shows an ASCII 3D model for that page.

## Pages

| URL | Shown as | File |
| --- | --- | --- |
| `/` | `README.md` | `src/pages/index.astro` |
| `/experience/` | `experience/experience.log` | `src/pages/experience/index.astro` |
| `/experience/<slug>/` | `experience/<Role>.cls` or `.py` | `src/pages/experience/[slug].astro`, one page per role in `src/data/roles.ts` |
| `/skills/` | `skills.yml` | `src/pages/skills.astro` |
| `/about/` | `about.md` | `src/pages/about.astro` |
| `/contact/` | `contact.sh` | `src/pages/contact.astro` |
| `/cv/` | A plain document, not part of the editor | `src/pages/cv.astro`, printed to `public/Matthew-Beardmore-CV.pdf` |
| 404 | `404.log` | `src/pages/404.astro` |

Every page uses `src/layouts/Editor.astro` (head, title bar, tabs, file tree, minimap, preview pane, status bar, footer). The file names and the tree come from `src/lib/files.ts`.

## Editing copy

- `src/data/roles.ts`: work history. Add a role here and it gets a page, a file in the tree, a tab when open, a node in the career graph and newer/older links. Each role also names its file (`file`) and its model (`figure`).
- `src/data/skills.ts`: skill groups and the roles each links to.
- `src/data/site.ts`: everything else (page titles and descriptions, profile, education, contact, the words on the editor chrome, and each page's model caption and labels). `profiles` and `certifications` are empty; filling them in shows profile links, and a certifications section on the skills page and the CV.
- `src/data/snippets.ts`: the code shown on role pages. It is illustrative, not real project code, and is labelled as such on the page.

The CV download is made from the same data. After changing a role, a skill or the profile, run `npm run cv` and commit the new PDF; the tests fail if it is out of date.

## Structure

- `src/components/`: the editor chrome (`TitleBar`, `Tabs`, `Explorer`, `StatusBar`, `Pane`) and the pieces pages are written with (`Line`, `Blank`, `Kicker`, `Code`, `IndexLink`, `EmailRow`, `Terminal`, `NextStep`).
- `src/lib/highlight.ts`: a small build-time syntax highlighter for the code blocks.
- `src/styles/global.css`: all styles. Colours and fonts are tokens at the top, for both themes.
- `src/scripts/`: client-side code, bundled by Astro from the one `<script>` in the layout.
  - `main.ts`: entry point and the single animation loop, which stops when nothing is moving.
  - `chrome.ts`: theme switch, small-screen file switcher, copy-address buttons.
  - `editor.ts`: status bar line and column, current-line highlight, minimap, scroll progress.
  - `terminal.ts`: the terminal on the contact page. It reads the data files and sends nothing anywhere.
  - `flourish.ts`: the typed headline on the home page.
  - `ascii/`: the models. `raster.ts` is a small software rasteriser that draws boxes, spheres and lines onto a grid of character cells (no WebGL, no library), `models.ts` has one model per page, and `figures.ts` paints the grid to a canvas and handles hover, drag, play and pause. A model moves for a few seconds and then rests.

Without JavaScript the pages still read in full: the models, minimap, theme switch and terminal are hidden, the file tree sits at the top of the page on small screens, and everything else is plain HTML and CSS. With reduced motion the models are drawn once as stills and nothing is typed or animated.

## Commands

```sh
npm install
npm run dev      # local dev server
npm run build    # build to dist/, then check it (see below)
npm run preview  # serve the built site
npm run check    # type-check
npm test         # browser tests against dist/, so build first
npm run cv       # rebuild, then print /cv/ to the PDF in public/
```

The first time, `npx playwright install chromium` fetches the browser for the tests.

## The check on private strings

`npm run build` ends with `scripts/check-dist.mjs`. It fails on broken links, and on a list of strings that must never be published. This repository is public, so the list is not in it. It comes from one of:

- `.banned-strings`, an untracked file beside `package.json`, with one word or run of digits per line;
- the `BANNED_STRINGS` environment variable, with the same contents.

Without a list the build fails, rather than publishing unchecked. The one exception is a workflow run on GitHub that has no access to the secret: only the links are checked there, and nothing is published.

## Publishing

GitHub Pages serves the `gh-pages` branch. Two things can publish to it:

- `./deploy.sh`, from this machine. It publishes the latest commit on `main`, after checking and building it.
- `.github/workflows/deploy.yml`, on every push to `main`. It needs a secret called `BANNED_STRINGS`, holding the list, under Settings > Secrets and variables > Actions. Without it the workflow still builds and tests, but publishes nothing.

## Sister site

[beardmoredevelopment.com](https://github.com/BeardmoreDevelopment/beardmoredevelopment.com) is the other half of the pair. This one is the CV and that one sells contract work and websites. The facts about each role live here, in `src/data/roles.ts`; the other site retells a few of them. Kept the same on purpose: the `name()` wordmark, the accent colours, `//` labels, the email, copy and address row, British English, and typographic apostrophes. The typefaces, background and concept are different on purpose. `scripts/check-dist.mjs`, `deploy.sh` and the workflow are identical copies: change both.
