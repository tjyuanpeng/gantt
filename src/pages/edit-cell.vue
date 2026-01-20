<script setup lang="ts">
const edit = defineModel<boolean>('edit', { type: Boolean, default: false })
const handleDblClick = () => {
  edit.value = !edit.value
}
</script>

<template>
  <div class="edit-wrap" @dblclick="handleDblClick">
    <slot v-if="edit" name="edit" :edit="edit" />
    <slot v-else name="default" :edit="edit" />
  </div>
</template>

<style lang="scss">
.edit-cell {
  width: 100%;
  height: 100%;
  background-color: lightblue;
}
</style>
