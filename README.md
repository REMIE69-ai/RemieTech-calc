# REMIETECH AI Scientific Calculator

This repository contains the current interactive calculator prototype and the earlier design iterations.

## Current entry point

- `index.html` — latest AI-mode prototype. This is the file Vercel serves as the site homepage.
- `archive/` — previous prototype iterations, including the corrected keypad version and AI-mode version.
- `reference-assets/` — visual references used during the design process.

## Run locally

Open `index.html` in a modern browser. For camera access, serve it over HTTPS or localhost; browsers generally block camera access from ordinary `file://` pages.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to Vercel

1. Create a new **private** GitHub repository named `remietech-calculator`.
2. Upload the contents of this folder to the repository root (so `index.html` is at the root, not inside another nested folder).
3. In Vercel, create/import a project from that GitHub repository.
4. Framework preset: **Other**; Build Command: leave blank; Output Directory: `.`.
5. Deploy. Vercel will serve `index.html` at the project's deployment URL.

To use `https://remietech.com/calc`, configure a rewrite/proxy from the existing `remietech.com` site to this separate project's deployment URL. Do not move the main domain onto this project; that would replace the main website. A separate project deployment URL or subdomain can be used first for testing.

## AI/API status and security

The current prototype provides the calculator UI and demo interactions. It does **not** contain a live OpenAI API integration. Add a server-side API route/function and store the secret as a Vercel environment variable named `OPENAI_API_KEY`. Never put the key in `index.html`, JavaScript sent to browsers, GitHub, or this ZIP.

Camera capture needs browser permission and HTTPS (or localhost). The image must be sent to the server-side AI endpoint for actual image interpretation.

## Important

This is a product simulation/prototype, not production calculator firmware or validated hardware. Test all functions before presenting it as a finished product.
