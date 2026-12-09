# Props matrix <Badge type="tip" text="1.0-beta.2+" />

Choose **Props matrix**, then select **Rows** and **Columns** in the canvas toolbar. The matrix renders each combination of the two props. Use **Swap** to switch the axes, **Axes** in the inspector to filter values, and **Base props** to apply shared overrides. A cell's axis values take precedence over base props.

![A 3 by 3 matrix of the button size and color](/blog/since-beta-1/matrix.png)

Histoire detects Boolean props, complete finite `values` or `enum` metadata, and top-level Boolean state. Numeric props use configurable samples. If Histoire detects too few usable axes, use **Add custom axis** or declare values in the story.

Histoire reads prop metadata and base defaults from the selected variant. With no selection, it uses the first variant in a hidden frame without changing the URL. The matrix updates when story edits change the available props.

## Limits

- Each axis needs 2 to 64 distinct values. Values are strings, finite numbers, Booleans, or null; custom axes also accept arrays and objects.
- At most 32 candidate axes are advertised. Story-declared axes take capacity first, then custom axes, then automatic candidates.
- Automatic metadata with invalid members or more than 64 values is rejected.
- Values must fit the 64 KiB JSON transport limit.
- Detection never executes validators or evaluates source code.

## Declare axes in a story

Use hints for domains absent from runtime metadata, or to replace an automatically detected domain. Hints override automatic values for the same prop name:

::: code-group

```vue [Button.story.vue]
<script setup lang="ts">
import Button from './Button.vue'
</script>

<template>
  <Story
    title="Button"
    :matrix="{
      axes: {
        variant: ['primary', 'secondary', 'ghost', 'danger'],
        size: ['sm', 'md', 'lg'],
      },
    }"
  >
    <Variant title="Primary">
      <Button variant="primary" size="md" label="Continue" />
    </Variant>
  </Story>
</template>
```

```vue [Button.vue]
<script setup lang="ts">
defineProps<{
  label: string
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <button :class="[variant, size]">
    {{ label }}
  </button>
</template>
```

:::

Svelte uses the same `matrix` object on `<Hst.Story>`. React accepts it as <code v-pre>matrix={{ axes: { ... } }}</code> on `<Story>`. Top-level Boolean variant state also supplies automatic domains in both.

## Runtime prop metadata

Vue declarations whose type is exclusively Boolean supply `[false, true]`. A mixed Boolean/String declaration needs explicit values. Histoire uses complete `values` or `enum` arrays exposed by runtime prop definitions. If several components declare the same prop, the matrix uses the first declaration. For string unions without runtime enum metadata, supply the values in a story hint.

## Numeric values

Props declared exclusively as numbers, and unowned finite top-level numeric variant state, receive `[0, 1, 2, 5, 10]` automatically. These are samples, not the complete set of accepted values. Mixed Number/String declarations need explicit hints.

Configure project samples with `ui.matrix.numericValues`:

```ts [histoire.config.ts]
export default defineConfig({
  ui: {
    matrix: { numericValues: [0, 10, 25, 50, 100] },
  },
})
```

Declare per-prop samples as arrays or increasing ranges:

```vue [Counter.story.vue]
<Story
  title="Counter"
  :matrix="{ axes: {
    count: { min: 0, max: 20, step: 5 },
    opacity: [0, 0.25, 0.5, 1],
  } }"
>
  <!-- Variants render Counter, which declares `count` and `opacity` props. -->
</Story>
```

A range includes `min` and stops at `max`; an off-step endpoint is not appended, so `{ min: 0, max: 10, step: 3 }` produces `[0, 3, 6, 9]`. Bounds must be finite with `min <= max` and a positive step. Negative values, decimals, and scientific notation work. An invalid range contributes no hint for that prop. Svelte and React use the same range object, and published catalogs contain expanded arrays.

To edit a selected numeric axis, choose its edit action, then use **Values** for a comma-separated list or **Range** for **Min**, **Max**, and **Step**. **Apply** replaces the axis values. Invalid input leaves the matrix unchanged. Lists keep their order and drop duplicates. **Reset values** restores the current source defaults.

## Custom axes

In Props, choose **Add axis** to supply values for a known prop without a detected domain. Choose **Custom name** to enter a prop absent from runtime metadata. Names identify literal top-level props; dots do not select nested paths.

Enter **Values** with one value per line. Plain text becomes a string. Lines that are valid JSON keep their type, so numbers, booleans, null, arrays, and objects work. Quote a line to force a string, such as `"1"` or `"true"`:

```
primary
"10"
10
{"label":"First","count":1}
[1,2]
```

Pasting a complete JSON array also works, for example `[{"label":"First"},{"label":"Second"}]`. Objects compare structurally, ignoring key order, while arrays keep their element order.

**Add axis** fills an unused row or column without replacing an existing pair. Adding an existing name opens its editor. Each custom axis shows edit and remove actions next to its name. **Apply** saves and closes the editor, while **Cancel** or Escape discards the draft. Invalid drafts leave cells and saved values unchanged.

Removing an override restores the latest defaults, and a prop without defaults stops being an axis. Applying or removing an override also clears that prop's subset filter.

Overrides apply to the first component that declares the prop. For a name without component metadata, Histoire writes top-level state in the isolated cell runtime. The story must consume that field for rendering to change, because Histoire does not add unknown attributes to every component.

## Resolution order

Axis values resolve in this order, with earlier sources winning:

1. Values you saved in the app (custom axes and numeric edits).
2. Story hints.
3. Complete runtime domains.
4. Project samples (`ui.matrix.numericValues`).
5. Built-in samples.

Rows and columns restore from the URL, as in `arrange=matrix&rows=variant&cols=size`. A valid URL name wins independently for each axis, followed by saved choices, explicit hints, then the axes with the fewest values. Unknown names fall back to valid candidates.

## Persistence and sharing

Your browser saves base props, filters, numeric overrides, and custom axes per story and prop. They persist across reloads, axis swaps, and base-preset changes. Links share arrangement and axis names, not edited values. If the available values change, filters drop the removed values, and an intentionally empty filter stays empty. Turn off every value for an axis to show an empty matrix. Swapping axes preserves value filters. Numeric edits never change canonical variant state or write story files. Static books use the same defaults and hints.

## Base preset and cells

Use **Base preset** to pick an existing variant as the starting point for each cell. Changing the preset keeps your explicit base prop edits, and Reset clears them. Selecting a cell stays local to the matrix and leaves the base variant URL in place. **Save as variant** copies a snippet you can paste into your story. Svelte snippets use `<Hst.Variant>`.

The hidden story frame counts toward the canvas frame budget. Histoire uses the remaining slots to render nearby cells and shows selectable placeholders for the others. Overrides apply only to the cell, and a cell that cannot apply them shows an error.

See [Visual testing](./visual-testing.md) for tracked baselines, Matrix cases, image review, and CI comparisons.
