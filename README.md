# matthewbeardmore.com

Personal site. Astro (static, multi-page) with Tailwind CSS v4. No client-side JavaScript.

## Pages

| URL | File |
| --- | --- |
| `/` | `src/pages/index.astro` |
| `/experience/` | `src/pages/experience/index.astro` |
| `/experience/<slug>/` | `src/pages/experience/[slug].astro`, one page per role in `src/data/roles.ts` |
| `/skills/` | `src/pages/skills.astro` |
| `/about/` | `src/pages/about.astro` |
| `/contact/` | `src/pages/contact.astro` |
| 404 | `src/pages/404.astro` |

Every page uses `src/layouts/Base.astro` (head, map frame, header, footer).

## Editing copy

- `src/data/roles.ts`: work history. Add a role here and it gets a page, a card and prev/next links.
- `src/data/skills.ts`: skill groups and the roles each links to.
- `src/data/site.ts`: everything else (nav, page titles and descriptions, profile, education, contact).

Colours and fonts are tokens in `src/styles/global.css`.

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
