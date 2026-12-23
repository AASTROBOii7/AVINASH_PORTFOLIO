# Portfolio of Galam Sreevenkata Avinash

A single-page site built with React, Vite, Framer Motion and plain CSS.

## Commands

- `npm run dev`: development server
- `npm run build`: production build in `dist/`
- `npm run preview`: serve the build locally
- `npm run lint`: Oxlint

## Editing

Contact links, the About list and the internship live in `src/data/site.js`. **The email, GitHub and
LinkedIn values there are placeholders.** Project text is in `src/components/Projects.jsx`.

The intro is in `src/components/intro/`. `fall.js` holds its timing and the path of the fall.

## GitHub Pages

`vite.config.js` uses `base: './'`, so the build works under any repository name. Publish the
contents of `dist/`, for example with `npx gh-pages -d dist`, then choose the `gh-pages` branch in
the repository's Settings > Pages.
