# matthewbeardmore.com

One-page personal site. Astro (static) with Tailwind CSS v4.

All copy lives in `src/data/site.ts`. Colours and fonts are tokens in `src/styles/global.css`.

```sh
npm install
npm run dev      # local dev server
npm run build    # build to dist/, then fail if a banned string is in the output
npm run preview  # serve the built site
npm run check    # type-check
./deploy.sh      # build, then force-push dist/ to the gh-pages branch of origin
```

GitHub Pages serves the `gh-pages` branch; `public/CNAME` holds the domain.
