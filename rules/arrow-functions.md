## Arrow functions

Write every function as an arrow function assigned to a `const`: components, hooks, helpers, reducers, nested functions and inline callbacks. Do not use the `function` keyword where an arrow function works.

ESLint enforces this (`spark-deck/arrow-functions` in `packages/eslint-plugin`), so `pnpm lint` and CI fail on a `function` that could be an arrow. `pnpm lint --fix` converts it, except where the rewrite could change behaviour (see "Order in the file") or lose a name or a comment. Convert those by hand.

### Exceptions

Use `function` only when an arrow function can't do the job:

- Generators: `function*` and `async function*`.
- Functions that need their own `this`, `arguments` or `new.target`.
- Constructors: functions called with `new`. Prefer a `class`. Lint only sees a `new` in the same file, so check exported functions and mocks (`vi.fn(function () {})`) by hand.
- TypeScript overloads.
- Assertion functions (`asserts value is Card`).

Class methods, getters and object method shorthand (`{create() {}}`) have no `function` keyword and are fine.

### Order in the file

A `const` is not hoisted. Declare a function above any code that runs while the file loads and calls it. A function that is only called later, from inside another function, can sit below it.

### Generics in .tsx

A bare `<T>` before an arrow function reads as a JSX tag in `.tsx` files. Write `<T,>` or give it a constraint: `<T extends string>`.

### Correct

```tsx
export const PromptCard = ({card, onPress}: PromptCardProps) => {
  // ...
};

export const useActiveDeck = (): Deck => useStoredValue(activeDeckStore);

const load = async (id: string) => {
  // ...
};

const ids = cards.map((card) => card.id);

async function* readEvents(stream: AsyncIterable<string>) {
  // a generator can't be an arrow function
}
```

### Wrong

```tsx
export function PromptCard({card, onPress}: PromptCardProps) {
  // ...
}

const load = async function (id: string) {
  // ...
};

const ids = cards.map(function (card) {
  return card.id;
});
```
