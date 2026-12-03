# Viajero tasks

- [x] Refresh login and registration with shared travel visuals.
- [x] Add squash-and-stretch feedback and reduced-motion support.
- [x] Show server-reported stages during itinerary generation and regeneration.

## Proposed AGENTS.md

- Stack: React, Vite and Tailwind in `front/`. NestJS, TypeORM and PostgreSQL in `backend-nest/`.
- Checks: `npm run lint`, `npm exec -- tsc --noEmit` and `npm test` in each package.
- Keep UI changes in existing components and theme tokens. Preserve keyboard access and reduced motion.
- Use Brazilian Portuguese in replies and English in code and commits. Keep changes in the repo and secrets in environment variables.
- Ask before installing external dependencies or running browser automation that captures screenshots.
