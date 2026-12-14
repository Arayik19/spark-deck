## JSX: Blank line between sibling elements

Always put exactly one blank line between sibling JSX children. This applies to elements, components, and JSX expressions such as `{condition ? <A /> : null}` or `{items.map(...)}`.

- Do not add a blank line directly after a parent's opening tag.
- Do not add a blank line directly before a parent's closing tag.
- The blank line must be empty (no trailing spaces).
- This is safe for rendering: JSX ignores lines that contain only whitespace, so the output does not change.

### Correct

```tsx
<View style={styles.screen}>
  <View style={styles.card}>
    <Text style={styles.category}>{sampleCard.category}</Text>

    <Text style={styles.prompt}>{sampleCard.prompt}</Text>

    {sampleCard.hint ? <Text style={styles.hint}>{sampleCard.hint}</Text> : null}
  </View>
</View>
```

### Wrong

```tsx
<View style={styles.screen}>
  <View style={styles.card}>
    <Text style={styles.category}>{sampleCard.category}</Text>
    <Text style={styles.prompt}>{sampleCard.prompt}</Text>
    {sampleCard.hint ? <Text style={styles.hint}>{sampleCard.hint}</Text> : null}
  </View>
</View>
```
