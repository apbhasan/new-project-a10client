# Artify – Artwork Sharing Platform

Artify is a place for artists to share their work, explore other artists' galleries and collect favorites.

## Features
- Email/password and Google sign-in (Firebase Authentication)
- Explore page with search (title or artist) and category filters
- Artwork details with likes, favorites and "More by this artist"
- Add, update and delete your own artworks (My Gallery), with Public/Private visibility
- Favorites collection
- Home page with featured artworks, top artists (ranked by likes) and community stats
- Light/dark theme saved in the browser, responsive layout with a mobile menu
- **Showcase mode:** if the API or database is offline, the site uses its built-in gallery
  (`src/data/artworks.json`). Visitors can still like, favorite and add artworks, and those
  changes are saved in their browser.

## Tech
React 19, React Router 7, Vite, Tailwind CSS + daisyUI, Axios, Firebase Auth, SweetAlert2, React Toastify.
Backend: Node.js / Express / MongoDB (see the repository root).

## Run locally
```bash
npm install
cp .env.example .env      # set VITE_API_URL to your API
npm run dev
```

## Deploy
- `vercel.json` and `public/_redirects` make page refreshes work on Vercel and Netlify.
- Add the deployed domain in Firebase Console > Authentication > Settings > Authorized domains,
  or Google/email sign-in will fail there.
