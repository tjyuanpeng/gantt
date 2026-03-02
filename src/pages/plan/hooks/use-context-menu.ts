import type { DropdownInstance } from '@falconix/fep'
import type { Input } from '../components/context-menu.vue'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import { ref } from 'vue'
import ContextMenu from '../components/context-menu.vue'
import { useTooltipStore } from './use-tooltip'

export const useContextMenuStore = defineStore('planContextMenu', () => {
  const [showContextMenu] = definePortal<void, Input>(ContextMenu, { unmountDelay: 200 })
  const tooltipStore = useTooltipStore()

  const dropdownRef = ref<DropdownInstance>()

  const show = async (e: MouseEvent, row: any) => {
    tooltipStore.hide()
    tooltipStore.enable = false
    await showContextMenu({ x: e.clientX, y: e.clientY, row })
    tooltipStore.enable = true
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
