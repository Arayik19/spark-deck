## Ordering: props, parameters, and arguments

Order props, parameters, and arguments in four groups, always in this order:

1. `key` first.
2. Regular values (data, flags, config, styles, refs).
3. Callbacks (any function value, such as `onPress`, `onChange`, `renderItem`, `getLabel`).
4. `children` always last.

Inside each group, sort the lines from shortest to longest ("christmas tree"). Sort each group on its own, never the whole list as one. When two lines have the same length, sort them alphabetically.

### Where this applies

- JSX props.
- Destructured props and object parameters, such as `function Card({ ... })`.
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

function Card({
  id,
  title,
  isDisabled,
  onPress,
  onLongPress,
  children,
}: CardProps) {
  // ...
}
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
