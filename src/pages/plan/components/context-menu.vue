<script setup lang="ts">
import type { DropdownInstance } from '@falconix/fep'
import { usePortalContext } from 'promise-portal'
import NodeMenu from './node-menu.vue'

export interface Input {
  x: number
  y: number
  row: any
  dropdownRef: Ref<DropdownInstance>
}
const props = defineProps<Input>()
const { resolve } = usePortalContext<void>()
const appendTo = (document.fullscreenElement ?? document.body) as HTMLElement

const triggerRef = ref({
  getBoundingClientRect: () => DOMRect.fromRect({
    x: props.x,
    y: props.y,
  }),
})
const dropdownRef = ref<DropdownInstance>()
onMounted(() => {
  const d = props.dropdownRef
  dropdownRef.value && (d.value = dropdownRef.value)
  dropdownRef.value?.handleOpen()
})
</script>

<template>
  <el-dropdown
    ref="dropdownRef"
    :virtual-ref="triggerRef"
    :show-arrow="false"
    :popper-options="{
      modifiers: [{ name: 'offset', options: { offset: [0, 0] } }],
    }"
    virtual-triggering
    trigger="contextmenu"
    placement="bottom-start"
    :append-to="appendTo"
    @visible-change="(visible) => !visible && resolve()"
  >
    <template #dropdown>
      <NodeMenu :row="row" />
    </template>
  </el-dropdown>
</template>
