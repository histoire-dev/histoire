# Documentation

## Markdown

### Custom block

Add a `docs` block to a Vue story to show Markdown in its **Docs** tab.

```vue{5-9} [BaseButton.story.vue]
<template>
  <!-- Your story goes here -->
</template>

<docs lang="md">
# My documentation

Checkout this [cool video](https://www.youtube.com/watch?v=dQw4w9WgXcQ)!
</docs>
```

### Sibling markdown

To write docs in a separate file, put `BaseButton.story.md` beside `BaseButton.story.vue`. When both a sibling file and a `docs` block exist, Histoire uses the sibling file.

### Standalone page

Create a `.story.md` file without a matching story file to add a standalone documentation page. Histoire displays it in the Stories tree.

Use Markdown frontmatter to set these properties.

- `id` ([reference](../../reference/vue3/story.md#props))
- `title` ([reference](../../reference/vue3/story.md#props))
- `icon` ([reference](../../reference/vue3/story.md#props))
- `iconColor` ([reference](../../reference/vue3/story.md#props))
- `group` ([reference](../../reference/vue3/story.md#props))

Example `Introduction.story.md` file:

```md [Introduction.story.md]
---
group: 'top'
icon: 'carbon:bookmark'
---

# Welcome

This is a demo book using Vue 3.

---

Learn more about Histoire [here](https://histoire.dev/).
```

### Links

Link to another story by its relative file path. Add `variantId` to link to a specific variant.

```md
- [Go to Story](./BaseButton.story.vue)
- [Go to CodeGen > Slots](./CodeGen.story.vue?variantId=slots)
- [Go to Markdown file](./MarkdownFile.story.md)
```

## Source code

Histoire can generate copyable source from a Vue variant's current state. Set the `source` prop or fill the `source` slot to supply your own text.

```vue [Source.story.vue]
<script lang="ts" setup>
const source = `<input v-model.number="count" type="number">`
</script>

<template>
  <Story title="Hand-written source">
    <Variant title="Source prop" :source="source">
      <!-- ... -->
    </Variant>
  </Story>
</template>
```

Use the `source` slot for multi-line templates. Wrap the text in `<textarea v-pre>` so Vue leaves it as text.

```vue
<Variant title="Source slot">
  <!-- ... -->
  <template #source>
    <textarea v-pre>
      <input v-model.number="count" type="number">
    </textarea>
  </template>
</Variant>
```
