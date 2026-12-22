## Ordering: props, parameters, and arguments

Order props, parameters, and arguments in four groups, always in this order:

1. `key` first.
2. Regular values (data, flags, config, styles, refs).
3. Callbacks (any function value, such as `onPress`, `onChange`, `renderItem`, `getLabel`).
4. `children` always last.

Inside each group, sort the lines from shortest to longest ("christmas tree"), the same length logic as imports. Sort each group on its own, never the whole list as one. When two lines have the same length, sort them alphabetically.

ESLint enforces this (`spark-deck/prop-order` in `packages/eslint-plugin`) for:

- JSX props. A `{...spread}` splits the props, and each side is checked on its own, because moving a prop across a spread changes which value wins.
- Destructured object parameters, such as `const Card = ({id, title, onPress}) => ...`.
- Members of types and interfaces whose name ends in `Props` or `Options`.

It counts a prop as a callback when its name starts with `on`, `render` or `get` followed by a capital letter, or when its value is an inline function. So `style={({pressed}) => ...}` on a `Pressable` is a callback and goes after the regular values. `pnpm lint --fix` reorders, except where comments sit between the items. Object literals passed as options are not checked yet; keep sorting those by hand.

### Where this applies

- JSX props.
- Destructured props and object parameters, such as `const Card = ({ ... }) => ...`.
- Type and interface members for props and options objects.
- Object literals passed as options.
- Positional parameters when you write a new function. Do not reorder the positional parameters of an existing function unless you also update every call site, because that changes its API. A call must follow the function's signature.

### Correct

```tsx
<Card
  key={item.id}
  id={item.id}
  title={item.title}
  isDisabled={isDisabled}
  onPress={handlePress}
  onLongPress={handleLongPress}
>
  <Text>{item.description}</Text>
</Card>
```

```tsx
type CardProps = {
  id: string;
  title: string;
  isDisabled?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  children: React.ReactNode;
};

const Card = ({
  id,
  title,
  isDisabled,
  onPress,
  onLongPress,
  children,
}: CardProps) => {
  // ...
};
```

### Wrong

```tsx
<Card
  onPress={handlePress}
  title={item.title}
  key={item.id}
  isDisabled={isDisabled}
  onLongPress={handleLongPress}
  id={item.id}
>
  <Text>{item.description}</Text>
</Card>
```

```tsx
type CardProps = {
  children: React.ReactNode;
  onPress: () => void;
  isDisabled?: boolean;
  id: string;
  onLongPress?: () => void;
  title: string;
};
```

Also wrong: sorting the whole list by length, which mixes callbacks in with regular values.

```tsx
<Card
  key={item.id}
  id={item.id}
  title={item.title}
  onPress={handlePress}
  isDisabled={isDisabled}
  onLongPress={handleLongPress}
/>
```
