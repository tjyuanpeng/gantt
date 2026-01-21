<script setup lang="ts">
import type { DropdownInstance } from '@falconix/fep'
import { Plus } from '@falconix/icons-vue'

const dropdownRef = ref<DropdownInstance>()
const position = ref({
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
} as DOMRect)

const triggerRef = ref({
  getBoundingClientRect: () => position.value,
})
const showContextmenu = (_row: any, _column: unknown, e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (target && target.classList?.contains('cell')) {
    position.value = DOMRect.fromRect({ x: e.clientX, y: e.clientY })
    dropdownRef.value?.handleOpen()
    e.preventDefault()
  }
}
defineExpose({
  showContextmenu,
})
const handleCommand = (command: string) => {
  console.log(command)
}
</script>

<template>
  <el-dropdown
    ref="dropdownRef"
    size="large"
    virtual-triggering
    trigger="contextmenu"
    placement="bottom-start"
    :virtual-ref="triggerRef"
    :show-arrow="false"
    :popper-options="{ modifiers: [{ name: 'offset', options: { offset: [0, 0] } }] }"
  >
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item :icon="Plus" @click="handleCommand('action1')">
          Action 1
        </el-dropdown-item>
        <el-dropdown-item :icon="Plus" @click="handleCommand('action2')">
          Action 2
        </el-dropdown-item>
        <el-dropdown-item :icon="Plus" @click="handleCommand('action3')">
          Action 3
        </el-dropdown-item>
        <el-dropdown-item :icon="Plus" @click="handleCommand('action4')">
          Action 4
        </el-dropdown-item>
        <el-dropdown-item :icon="Plus" @click="handleCommand('action5')">
          Action 5
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>
