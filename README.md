# Portfolio of Galam Sreevenkata Avinash

A single-page site built with React, Vite, Framer Motion and plain CSS.

## Commands

- `npm run dev`: development server
- `npm run build`: production build in `dist/`
- `npm run preview`: serve the build locally
- `npm run lint`: Oxlint

## Editing

Contact links, badges, education and internships live in `src/data/site.js`. The Space Week of India
entry there still has a placeholder description. Project text is in `src/components/Projects.jsx`.

The intro is in `src/components/intro/`. `fall.js` holds its timing and the path of the fall.

## GitHub Pages

`npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch. The first time, choose
that branch in the repository's Settings > Pages. The site is then served at
https://AASTROBOii7.github.io/AVINASH_PORTFOLIO/

`base` in `vite.config.js` must match the repository name, so update it if you rename the repository.
