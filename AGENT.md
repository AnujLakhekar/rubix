# Agent guide

## Project overview
- Rubix is a React + TypeScript desktop app built with Vite and Tauri.
- Radix Themes is the component library, and Tailwind CSS v4 is enabled through `@tailwindcss/vite`.
- `src/index.css` defines shared responsive preview styles and app accent colors.
- GSAP and `@gsap/react` power the notes screen entrance, filtering, hover, lock, and dock animations.

## Source structure
- `src/main.tsx` mounts the app and imports `src/index.css`.
- `src/index.tsx` renders `NotesWindow` in a dark Radix Theme; onboarding and editor components are standalone prototypes.
- `src/components/notes/NotesWindow.tsx` owns the current sample notes, search filtering, card composition, and dock callbacks.
- `src/components/dock/Plus.tsx` implements the animated quick-action dock.
- `src/components/` also contains the standalone onboarding/editor prototypes and reusable profile, status-bar, search, and task components.
- `DOC.md` is the project map; update it when source structure or component responsibilities change.

## Working conventions
- Keep each major app window as a focused React component.
- Use semantic HTML and accessible names for interactive controls.
- Preserve existing user changes and run `npm run build` after TypeScript or UI changes.