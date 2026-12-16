# Claude Code

This project uses the Payload CMS skill at `.claude/skills/payload/`.
Start with `.claude/skills/payload/SKILL.md` for a quick reference, then see `.claude/skills/payload/reference/` for detailed docs.

## Project rules

- Node 24 and pnpm 11 (`corepack pnpm@11.29.1 ...` if pnpm is not on PATH).
- Before committing: `pnpm check && pnpm test:int && pnpm build`.
- After changing collections or globals: `pnpm generate:types` and `pnpm generate:importmap`.
- Keep Wix URLs unchanged unless a redirect is added (docs/site-audit.md).
- Every collection needs explicit access rules; franchise data is tenant-scoped via the multi-tenant plugin.
