# Lifetime CV · Frontend

English | [Español](README.es.md)

My CV as a website: experience, projects, skills and contact in four languages, with a private panel to edit everything. It uses the [Lifetime-CV-backend](https://github.com/WalterDeRacagua/Lifetime-CV-backend) API.

## What it does

- **Public site** in Spanish, English, French and German, light and dark. It remembers each visitor's choice.
- **Lifeline** on the home page, drawn to scale from studies and jobs.
- **CV as PDF** from `/cv`: an A4 page with real text, in the chosen language.
- **Panel** at `/admin`: profile, experience, projects (with drafts), skills, education, messages and visits.
- **Claude-hosted version**: the site in a single file, edited from its own panel; only its owner can publish.

## Run it

You need Node.js 20.19 or later.

```bash
npm install
npm run start:demo   # just the site, no database
npm start            # with the backend API at http://localhost:3000
```

The site is at http://localhost:4200. Other commands: `npm run build`, `npm run build:hosted`, `npm test` and `npm run lint`.

## Deploy it

In production the site calls `/api/v1` on its own domain. If the API is on a subdomain, change `apiUrl` in `src/environments/environment.prod.ts` and set the site's address as `FRONTEND_URL` in the backend. The server must return `index.html` for any route that is not a file.

## PrimeNG

PrimeNG is only used in the panel and is pinned to 21.1.1, which is MIT. From version 22 it has a commercial license, so check before upgrading: `npm run lint` fails if a non-MIT version gets in.
