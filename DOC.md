# Project documentation

## Overview
Rubix is a React 19 and TypeScript app built with Vite, Tailwind CSS v4, Radix Themes, GSAP, and Tauri 2. The current entry point renders the notes screen. The onboarding and editor screens exist as separate prototypes and are not currently mounted by the app.

## Runtime composition
- `src/main.tsx`: mounts the React app and imports the Radix Themes and project stylesheets.
- `src/index.tsx`: configures the dark Radix Theme and renders `NotesWindow` inside a Radix `Container`.
- `src/index.css`: imports Tailwind, defines the project color tokens, and contains shared screen and component styles.
- `src-tauri/`: Rust application entry points and Tauri configuration.

## Components
- `src/components/notes/NotesWindow.tsx`: active notes screen. Owns the sample note/task data, filters it from the search query, arranges cards into two columns, and renders the notes dock.
- `src/components/SearchNotes.tsx`: controlled Radix `TextField` used to search the notes and task content.
- `src/components/basic/Profile.tsx`: Radix `Avatar` with an initial fallback.
- `src/components/TaskWindow.tsx`: reusable task card with Radix checkboxes and local completion state.
- `src/components/dock/Plus.tsx`: animated notes dock with add-note, sketch, voice, and camera actions. Its add label toggles the quick tools on double-click.
- `src/components/StatusBar.tsx`: reusable phone-style status row, currently used by the editor prototype.
- `src/components/OnboardingCard.tsx`: standalone welcome screen with a bar illustration and continue button; not currently mounted.
- `src/components/EditorWindow.tsx`: standalone note editor prototype with reminder checkboxes and a formatting toolbar; not currently mounted.

## Notes screen behavior
- Search matches note titles, descriptions, dates, task titles, and task-group content. Empty matches display a "No notes found" message.
- Notes animate in on mount; filtered results reveal with a stagger.
- Note cards lift on hover. Clicking the locked card triggers a brief shake and lock-icon animation.
- Dock button actions and locked-note clicks currently log to the console; they do not persist or edit notes.

## Styling and validation
Radix Themes supplies the component system and theme tokens. Tailwind CSS v4 is enabled through the Vite plugin; the project-specific screen and card styles live in `src/index.css`. Run `npm run build` to type-check and create a production build.
