## Styles

A component file holds logic and markup. Its styles live in a separate file.

ESLint enforces this (`spark-deck/separate-styles` in `packages/eslint-plugin`), so `pnpm lint` and CI fail on a `StyleSheet.create` or a fixed inline style in a component file. It has no autofix. It can't see styles copied between files or kept in plain objects, so check those by hand.

### 1. One style file per component, next to it

Name it `<component>.styles.ts` and export the styles as `styles`. The component imports them from `./<component>.styles`.

Constants and helpers that only the styles need, such as a badge size or a map of colors, go in the style file too.

### 2. Shared styles go in `src/styles/`

Once a second component needs the same style, move it to `src/styles/`:

```
styles/
├── layout.ts       screens, headers, footers, grids
├── text.ts         titles, subtitles, links
├── surfaces.ts     cards, pills, badges
├── controls.ts     pressed and disabled states, chips, text fields
├── card-fills.ts   background and text colors for filled cards
└── navigation.ts   navigator options
```

- Export each one as a named plain object: `as const satisfies ViewStyle` (or `TextStyle`).
- Components do not import shared styles directly. Their style file does, and spreads them to add or change values. The exceptions are `card-fills.ts`, which is looked up by prop, and the layouts in rule 4.
- Share a style when it means the same thing in both places, not only because the values match today.
- `src/theme.ts` holds design tokens only: colors, fonts, spacing, text sizes. Styles are built from tokens.

### 3. Only values worked out while rendering stay inline

A value that depends on props, state or the window size can stay in the component, in an array after the fixed styles. Everything else goes in the style file.

### 4. Layouts in `src/app/`

Expo Router treats every file in `src/app` as a screen, so a `_layout.tsx` can't have a style file next to it. Its styles go in `src/styles/`, usually `navigation.ts`.

### Correct

```tsx
// deck-card.styles.ts
import {StyleSheet} from 'react-native';
import {spacing} from '@/theme';
import {pressedCard} from '@/styles/controls';
import {cardSurface} from '@/styles/surfaces';

export const styles = StyleSheet.create({
  card: {...cardSurface, padding: spacing.lg},
  pressed: pressedCard,
});
```

```tsx
// deck-card.tsx
import {styles} from './deck-card.styles';

<View style={[styles.card, {transform: [{rotate: `${tilt}deg`}]}]} />;
```

### Wrong

```tsx
// deck-card.tsx
<View style={{flex: 1}} />; // never changes, belongs in the style file

const styles = StyleSheet.create({
  card: {backgroundColor: colors.white, borderWidth: 2}, // styles in the component file
});
```
