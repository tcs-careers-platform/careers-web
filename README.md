# careers-web

Public listings, seven portal dashboards and their sign-in screens.

The Next.js app serves all portals from one origin. Feature folders under app/features have separate owners. app/client.ts is the only browser transport. It calls the browser gateway through the same-origin /api rewrite. No database credentials belong here.

## Local development

Use Node 24. The following commands run from this repository root.

```bash
npm ci
npm run dev
```

The Docker build context is this directory only. Run `docker build -t careers-web:dev .` for an isolated build. To run with other locally released images use `make dev SERVICE=web` in careers-platform. Use the same version of the contracts across development and CI. The HTTP client expects the gateway routes at /api. EDGE_URL is fixed at build time.

Owner group — experience. Review changes through a pull request with a passing test and build. Update CODEOWNERS with actual team handles before enabling hosted review rules. Keep synthetic test data separate from real applicant information.
