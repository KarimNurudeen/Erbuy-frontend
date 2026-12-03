# Erbuy — Storefront

React storefront for Erbuy, a laptops and gadgets store. Customers browse the catalogue and send an
**order request**; the team confirms specs, price and delivery by phone. There is no online payment.

Backend (Django API + admin): [Erbuy-Backend](https://github.com/KarimNurudeen/Erbuy-Backend)

## Stack
React 19 · Vite · React Router · Lucide icons · Simple Icons (social marks)

## Getting started
```bash
npm install
npm run dev        # http://localhost:5173
```
In development, `/api` and `/media` are proxied to the backend at `http://localhost:8000`
(override with `API_TARGET=http://host:port npm run dev`).

## Configuration
| Variable       | Purpose                                              |
|----------------|------------------------------------------------------|
| `VITE_API_URL` | Backend address used in production builds, e.g. `https://api.example.com`. Leave empty in development. |

### Running without a backend
If `VITE_API_URL` is not set, a production build serves a built-in snapshot of the catalogue
(`src/demo-data.json`, photos in `public/demo/`). Browsing, search and filters work; the order request,
contact and newsletter forms explain that online requests open soon. Set `VITE_API_URL` and redeploy to
switch to the live backend.

## Deployment
Any static host works (Vercel, Netlify, Cloudflare Pages).

- Build command: `npm run build`
- Output directory: `dist`
- Environment: `VITE_API_URL=https://<backend-domain>`

Client-side routes are rewritten to `index.html` by `vercel.json` (Vercel) and `public/_redirects` (Netlify).
Add the deployed site's address to the backend's `CORS_ORIGINS` and `FRONTEND_URL`.

## Project structure
```
src/
  api.js            API client and currency formatting
  store.jsx         order basket, recently viewed, search and toast state
  components/       layout (header, footer, basket drawer), product card, media, icons
  pages/            home, categories, brands, product, checkout, order tracking, contact, articles
public/img/         photography used in home page sections
```
