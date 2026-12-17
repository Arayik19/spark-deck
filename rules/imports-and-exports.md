## Imports and exports

ESLint enforces this rule (`@spark-deck/eslint-plugin` in `packages/eslint-plugin`, rules `spark-deck/import-groups` and `spark-deck/no-default-export`), so `pnpm lint` and CI fail on a wrong import order or a stray default export. `pnpm lint --fix` reorders imports, except in a block with comments between the imports.

### 1. Named exports only

Never use `export default`. Always use named exports.

Exception: when a framework or API requires a default export, use one only in that file and nothing else. Examples:

- Next.js App Router files such as `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, and Pages Router pages.
- Expo Router route files in `app/`.
- `React.lazy()` targets and config files that a tool loads by default export (for example `next.config.js`).

In those files, declare the value with a name and export it as default at the bottom, so the name stays searchable.

```tsx
const HomePage = () => {
  // ...
};

export default HomePage;
```

### 2. Import order

Sort imports into four groups, in this order:

1. External type imports (`import type` from packages).
2. Internal type imports (`import type` from your own code).
3. External non-type imports (packages).
4. Internal non-type imports (your own code).

- "External" means anything from `node_modules`, such as `react`, `next/router`, or `@tanstack/react-query`.
- "Internal" means relative paths (`./`, `../`) and project path aliases (such as `@/` or `~/`).
- Use `import type` for imports that are only types.
- Do not put spaces inside the curly braces of imports and exports: `import {useState} from 'react';`, `export {Card};`. Keep the space after each comma: `import {View, Text} from 'react-native';`.
- Put exactly one blank line between groups 2 and 3, which separates the type block from the non-type block. Do not add blank lines inside a block.
- Inside each group, sort the import lines "christmas tree" style: shortest at the top, longest at the bottom. A multi-line import counts as its whole length, so it goes last.
- Sort the names inside the curly braces the same way: shortest first, longest last.
- Two lines or names of the same length can stay in either order.

```tsx
import {
  setGutCheck,
  recordDecision,
  tournamentWinner,
  tournamentRunnerUp,
  restoreDecisionHistory,
  decisionFromTournament,
} from '@spark-deck/shared';
```

### Correct

```tsx
import type {FC} from 'react';
import type {User} from '@/types/user';
import type {CardProps} from './Card.types';

import {useState} from 'react';
import {View, Text} from 'react-native';
import {Avatar} from './Avatar';
import {formatDate} from '@/utils/date';

export const UserCard: FC<CardProps> = ({ user }) => {
  // ...
};
```

### Wrong

```tsx
import { Avatar } from './Avatar';
import type { User } from '@/types/user';
import { useState, type FC } from 'react';

import { formatDate } from '@/utils/date';
import type { CardProps } from './Card.types';
import { View, Text } from 'react-native';
import { formatDate, parseDate, isToday } from '@/utils/date';   // names not shortest to longest

const UserCard: FC<CardProps> = ({ user }) => {
  // ...
};

export default UserCard;
```
