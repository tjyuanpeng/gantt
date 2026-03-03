import type { DropdownInstance, TableInstance } from '@falconix/fep'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import { ref } from 'vue'
import ContextMenu from '../components/context-menu.vue'

export const useContextMenuStore = defineStore('stageContextMenu', () => {
  const [showContextMenu] = definePortal<any>(ContextMenu, { unmountDelay: 200 })
  const dropdownRef = ref<DropdownInstance>()
  const wrapperRef = ref<HTMLElement>()
  const tableRef = ref<TableInstance | null>(null)
  const init = (wrapper: HTMLElement, table: TableInstance) => {
    wrapperRef.value = wrapper
    tableRef.value = table
  }
  const show = (e: MouseEvent, row: any, placement?: string) => {
    showContextMenu({ x: e.clientX, y: e.clientY, row, placement })
  }
  const hide = () => {
    dropdownRef.value?.handleClose()
  }
  return {
    tableRef,
    wrapperRef,
    dropdownRef,
    init,
    show,
    hide,
  }
})
