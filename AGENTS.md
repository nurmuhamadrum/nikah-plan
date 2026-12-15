# NikahPlan Agent Guidelines

## Design system
- Follow `DESIGN.md` at the repository root for all UI work: layout, color, type, spacing and components.
- Use its tokens through the exported theme (Tailwind classes or CSS variables in `src/styles/design-tokens.css` & `tailwind.config.ts`). Never hard-code arbitrary hex, px or font values outside `DESIGN.md` tokens.
- Keep the 12 public wedding invitation themes in `src/lib/invitation-themes.ts` and `src/components/invitations/invitation-renderer.tsx` intact with their own bespoke palettes and `Allura` script typography.
- Before finishing UI work, check the result against `DESIGN.md`.
