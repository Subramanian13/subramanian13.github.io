# Subramanian Ramanathan portfolio

Static Astro, TypeScript and Tailwind CSS site for `https://subramanian13.github.io`. The site has no backend, database, server-side runtime or paid service.

## Local development

Use Node.js 22 or later and npm. From the repository root:

```sh
npm ci
npm run dev
```

Astro prints the local URL, normally `http://localhost:4321`. Before submitting changes:

```sh
npm run check
npm run build
npm run test:static
npm run test:publication
npm run preview
```

With the preview running in one terminal, run `npm run test:browser` in another. The browser test uses local Playwright Chromium development tooling. `PREVIEW_URL` changes its target when needed.

## Updating content

The typed Astro collections are in `src/content/`:

- `experience/`: career entries and their order, employment labels and linked work.
- `work/`: employer-delivered engineering work, customer attribution, technical narrative and approved metrics.
- `projects/`: independent products, screenshots, source links, walkthroughs and demos.
- `achievements/`: confirmed public recognition.

Edit an existing JSON record or add a new one that follows [the schemas](src/content.config.ts). Set `status` to `published` for a public record. Set `detail` to `true` only when a full case-study route should be generated. Give every project a unique filename; that filename becomes its URL slug. Keep professional customer work separate from independently built products. Run the checks above after editing.

Customer names and internal metrics use the central publication switches in `src/data/publication.ts`. Each metric must have an approved source and its exact measurement context. Review disclosure permission before publishing new customer information or performance figures. Private editorial notes, unconfirmed history and review screenshots belong outside the public repository.

## Adding a future product

Add a JSON file under `src/content/projects/` with a concise summary, problem, target users, documented features, architecture, decisions and verified destinations. Add approved screenshots under `public/images/projects/<slug>/`, then reference their root-relative paths in `screenshots` or feature media. Use descriptive alt text. The listing and detail page are generated from the collection; no route component is needed.

## Profile assets and contact

Update `src/data/profile.ts` for the verified public email, GitHub and LinkedIn URLs. Replace the portrait at `public/images/profile/subramanian-ramanathan.webp` with an approved optimized image, keeping its aspect ratio and descriptive alt text. The typographic social preview is `public/social-preview.png`; regenerate it if the public identity changes.

The older resume is intentionally excluded. To publish a new approved resume, place its PDF under `public/resume/`, set `profile.resume` to its root-relative URL, and check the PDF for dates, phone numbers and personal information before the next build. Do not add private source resumes to the repository.

## Deployment

The target repository is `Subramanian13/subramanian13.github.io`. In repository **Settings → Pages**, select **GitHub Actions** as the build source. The workflow in `.github/workflows/deploy.yml` runs `npm ci`, type checking, the static build and the static route and publication audits before uploading and deploying `dist/`. It runs on pushes to `main` or through **Actions → Deploy to GitHub Pages → Run workflow**. A failed build prevents deployment.

The Astro configuration uses a root base path, the canonical GitHub user-site URL and static output. The official sitemap integration generates `sitemap-index.xml` and route entries during the build; `robots.txt` references that sitemap. Review the site and disclosure permissions before the first public push.
