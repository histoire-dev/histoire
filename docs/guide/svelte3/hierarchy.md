# Story hierarchy

Use slashes in `title` to organize Svelte stories into folders.

```svelte [Button.story.svelte]
<Hst.Story title="Components/Actions/Button">
  <!-- Your story goes here -->
</Hst.Story>
```

Set `group` to the ID of a group declared in `tree.groups`.

```svelte [Intro.story.svelte]
<Hst.Story group="top">
  <!-- Your story goes here -->
</Hst.Story>
```

`tree.file`, `tree.order` and `tree.groups` are framework-independent. See [Story hierarchy](../vue3/hierarchy.md) for how to organize the tree by file path, sort entries, and declare groups.
