## Folder structure (apps/mobile/src)

Code goes in one of three layers: routes, features, or shared folders.

```
src/
├── app/          Expo Router files only: thin route files and _layout.tsx
├── routes/       one folder per screen, the entry point for that screen
├── features/     one folder per feature, holds the main logic
├── components/   project-wide reusable components
├── hooks/        project-wide reusable hooks
├── types/        project-wide types
├── utils/        project-wide utils
├── constants/    project-wide constants
├── styles/       styles shared by components
└── theme.ts      design tokens
```

Create a shared folder when its first file arrives. Git does not keep empty folders.

### 1. `app/` only wires routes

Expo Router treats every file in `src/app` as a screen, so nothing else goes there. A route file imports its route and default-exports it:

```tsx
import {SparkRoute} from '@/routes/spark';

export default SparkRoute;
```

Navigator config (`_layout.tsx`) stays in `app/`.

### 2. `routes/<route>/` is the screen's entry point

- Owns data: loading, saving, API calls and session state (for example `use-spark-session.ts`).
- Owns the screen frame: safe area, header, navigation.
- Composes features and passes them data and callbacks through props.
- Exports the screen from `index.ts` as a named `<Name>Route`.

### 3. `features/<feature>/` holds the main logic

- One folder per feature. A route can use many features.
- Anything only this feature needs lives inside it: `components/`, `hooks/`, `utils/`, `types.ts`, `constants.ts`.
- `index.ts` is the feature's only public entry. Import `@/features/spark-pile`, never `@/features/spark-pile/components/...`.
- A feature imports from shared folders and packages only, never from another feature or a route.
- Features do not load or save data. They get it from the route.

### 4. Shared folders are for code used in two or more places

Move code up to `components/`, `hooks/`, `types/`, `utils/`, `constants/` or `styles/` once a second route or feature needs it. Until then it stays in the feature.

A component's own styles sit next to it in `<component>.styles.ts`. See `rules/styles.md`.

### Correct

```
routes/spark/spark-route.tsx        imports @/features/spark-pile
features/spark-pile/index.ts        export {SparkPile} from './components/spark-pile';
features/home/components/entry-card.tsx
utils/storage.ts
```

### Wrong

```
app/spark.tsx                        full screen code in the router folder
features/spark-pile/...              imports @/features/home or @/routes/spark
routes/spark/spark-route.tsx         imports @/features/spark-pile/components/spark-pile
components/entry-card.tsx            only used by one feature
```
