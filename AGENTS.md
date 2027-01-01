# NikahPlan Agent Guidelines

## Design system
- Follow `DESIGN.md` at the repository root for all UI work: layout, color, type, spacing and components.
- Use its tokens through the exported theme (Tailwind classes or CSS variables in `src/styles/design-tokens.css` & `tailwind.config.ts`). Never hard-code arbitrary hex, px or font values outside `DESIGN.md` tokens.
- Keep the 12 public wedding invitation themes in `src/lib/invitation-themes.ts` and `src/components/invitations/invitation-renderer.tsx` intact with their own bespoke palettes and `Allura` script typography.
- Before finishing UI work, check the result against `DESIGN.md`.

## Versioning (SemVer)
- `package.json` `"version"` is the single source of truth for the application version (`src/lib/app-version.ts`).
- Whenever making a **bug fix, UI polish, or performance/maintenance fix**, increment the PATCH version before committing: `npm run version:fix` (`x.y.z` → `x.y.(z+1)`).
- Whenever adding a **new user-facing feature or module**, increment the MINOR version before committing: `npm run version:feat` (`x.y.z` → `x.(y+1).0`).
- For breaking architectural or major releases, run `npm run version:major`.
- Pure documentation or plan-only changes do not require a version bump unless requested.
