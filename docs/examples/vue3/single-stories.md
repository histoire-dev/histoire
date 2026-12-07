# Single stories

Here are some pattern examples to test your component without any variant. This is the simplest way to get you started.

## Basic story

Stories always render inside an iframe, so CSS media queries and responsive testing work properly. Non-serializable state stays inside the runtime; see [browser runtime migration](../../guide/testing.md#state-ownership).

```vue
<script lang="ts" setup>
import MyComponent from './MyComponent.vue'
</script>

<template>
  <Story title="MyStory">
    <MyComponent />
  </Story>
</template>
```
