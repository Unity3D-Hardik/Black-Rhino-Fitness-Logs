# Deployment compatibility

- Keep every change compatible with GitHub Pages and the Ubuntu deployment runner, not only local Windows development.
- Use platform-independent filesystem paths in code and tests, such as `node:path` helpers or file URLs. Never hard-code Windows path separators in shared filesystem operations.
- Preserve relative asset URLs and Vite's relative base so the built app works under the repository's GitHub Pages subdirectory.
- Before publishing, run `npm test`, `npm run test:e2e -- --workers=2`, and `npm run build`. For UI changes, include mobile checks at iPhone 15 Pro dimensions and verify the production build under the Pages subdirectory.
- Keep tests and the production build as required deployment steps. Do not bypass a failing check to deploy.
- Confirm the GitHub Actions deployment succeeded for the latest pushed commit and the live site serves that build before saying changes are deployed. Local success alone does not prove Ubuntu CI or deployment succeeded.
- Use isolated testing mode and mocked Google Sheets connections for automated checks. Never modify real journal data during tests.
