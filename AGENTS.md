# Portfolio Project Instructions

## Automatic Git publishing

- For every user-requested portfolio code, design, or project-content change, complete the work and its appropriate verification, then stage the relevant changes, commit them on `main`, and push to `origin` without asking for another publish instruction.
- Keep commits focused on the requested work. Preserve unrelated user changes and do not include generated archives, temporary files, credentials, or tokens.
- `origin` is the public repository `https://github.com/dony195/shin-dongjun-portfolio.git`. Push portfolio work to `origin/main`; do not push to `legacy-private` unless the user explicitly requests it.
- A Git push updates the source repository only. Do not deploy to, configure, or delete the legacy Netlify site unless the user explicitly requests that action.

## Verification and content

- Verify the requested change with proportionate checks and report any verification limits accurately.
- Keep credentials and access tokens out of commits. Review staged changes before each push.
- Browser-only data in `localStorage` or IndexedDB is not included in Git. When user-created content or uploaded media must be published, use an explicit export/sync path and verify that the exported files are committed.
