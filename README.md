# matthewbeardmore.com

Personal site. Astro (static, multi-page), plain CSS, and a small amount of bundled client-side TypeScript. No UI framework and no runtime dependencies; the only external requests are two Google Fonts (Fraunces and Victor Mono).

The site is drawn as a code editor. Each page is a "file" in a source tree: the file tree and the tabs are the navigation (ordinary links), the page content is typeset on numbered lines, and a preview pane beside it shows an ASCII 3D model for that page.

## Pages

| URL | Shown as | File |
| --- | --- | --- |
| `/` | `README.md` | `src/pages/index.astro` |
| `/experience/` | `experience/history.log` | `src/pages/experience/index.astro` |
| `/experience/<slug>/` | `experience/<Role>.cls` or `.py` | `src/pages/experience/[slug].astro`, one page per role in `src/data/roles.ts` |
| `/skills/` | `skills.yml` | `src/pages/skills.astro` |
| `/about/` | `about/Matthew.md` | `src/pages/about.astro` |
| `/contact/` | `contact.sh` | `src/pages/contact.astro` |
| 404 | `404.log` | `src/pages/404.astro` |

Every page uses `src/layouts/Editor.astro` (head, title bar, tabs, file tree, minimap, preview pane, status bar, footer). The file names and the tree come from `src/lib/files.ts`.

## Editing copy

- `src/data/roles.ts`: work history. Add a role here and it gets a page, a file in the tree, a tab when open, a node in the career graph and newer/older links. Each role also names its file (`file`) and its model (`figure`).
- `src/data/skills.ts`: skill groups and the roles each links to.
- `src/data/site.ts`: everything else (page titles and descriptions, profile, education, contact, the words on the editor chrome, and each page's model caption and labels).
- `src/data/snippets.ts`: the code shown on role pages. It is illustrative, not real project code, and is labelled as such on the page.

## Structure

- `src/components/`: the editor chrome (`TitleBar`, `Tabs`, `Explorer`, `StatusBar`, `Pane`) and the pieces pages are written with (`Line`, `Blank`, `Kicker`, `Code`, `IndexLink`, `EmailRow`, `Terminal`).
- `src/lib/highlight.ts`: a small build-time syntax highlighter for the code blocks.
- `src/styles/global.css`: all styles. Colours and fonts are tokens at the top, for both themes.
- `src/scripts/`: client-side code, bundled by Astro from the one `<script>` in the layout.
  - `main.ts`: entry point and the single animation loop.
  - `chrome.ts`: theme switch, small-screen file switcher, copy-address buttons.
  - `editor.ts`: status bar line and column, current-line highlight, minimap, scroll progress.
  - `terminal.ts`: the terminal on the contact page. It reads the data files and sends nothing anywhere.
  - `flourish.ts`: the typed headline on the home page.
  - `ascii/`: the models. `raster.ts` is a small software rasteriser that draws boxes, spheres and lines onto a grid of character cells (no WebGL, no library), `models.ts` has one model per page, and `figures.ts` paints the grid to a canvas and handles hover and drag.

Without JavaScript the pages still read in full: the models, minimap, theme switch and terminal are hidden, and everything else is plain HTML and CSS. With reduced motion the models are drawn once as stills and nothing is typed or animated.

## Commands

```sh
npm install
npm run dev      # local dev server
npm run build    # build to dist/, then fail if a banned string is in the output
npm run preview  # serve the built site
npm run check    # type-check
./deploy.sh      # build, then force-push dist/ to the gh-pages branch of origin
```

GitHub Pages serves the `gh-pages` branch; `public/CNAME` holds the domain.
