import type { DropdownInstance } from '@falconix/fep'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import { ref } from 'vue'
import ContextMenu from '../components/context-menu.vue'

export const useContextMenuStore = defineStore('planContextMenu', () => {
  const [showContextMenu] = definePortal<any>(ContextMenu, { unmountDelay: 200 })
  const dropdownRef = ref<DropdownInstance>()

  const show = (e: MouseEvent, row: any) => {
    showContextMenu({ x: e.clientX, y: e.clientY, row })
  }
  const hide = () => {
    dropdownRef.value?.handleClose()
  }
  return {
    dropdownRef,
    show,
    hide,
  }
})
