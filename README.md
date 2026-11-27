# Nando — Product designer portfolio

A responsive, static portfolio site shaped around the six project pages in Nando's two Figma files. The site keeps the dark, editorial presentation and distinct color direction of the project covers.

## What's included

- A single-page portfolio with Work, About, and Contact sections.
- Six project cards with a keyboard-accessible detail dialog and direct Figma links.
- Project descriptions and design scope based on the visible Figma pages. They are presented as concept work; no client outcomes or product metrics are claimed.
- Responsive layouts, visible keyboard focus, reduced-motion support, and semantic navigation.
- No account, server, database, contact-form storage, or secrets. Supabase is not needed for this version.

## Run locally

This is plain HTML, CSS, and JavaScript; it has no package installation or build step. From this folder, run any static web server, for example:

```sh
python3 -m http.server 4173
```

Then open <http://localhost:4173>.

## Deploy with GitHub and Vercel

1. Put the contents of this folder at the root of a GitHub repository.
2. In Vercel, import that repository.
3. Choose the **Other** framework preset, leave the build command empty, and set the output directory to `.`.
4. Deploy. Future pushes to the connected GitHub branch can trigger redeployments.

No environment variables are needed.

## Before publishing

- Confirm the public-facing name, role, bio, and availability copy.
- Add a preferred contact method if you want inquiries outside GitHub.
- Replace any concept descriptions that need more precise process, role, or outcome details.
- Confirm the Figma links and public access settings are appropriate for sharing.

## Figma sources

- [Nando's Portfolio](https://www.figma.com/design/A45tLm6VjMBrQdJRUzHQ68/Nando-s-Portfolio)
- [Nando's Portfolio (Part 2)](https://www.figma.com/design/4j6FEYftL0p1NyTUtFJ2WW/Nando-s-Portfolio--Part-2-)
