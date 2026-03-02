import type { HTMLAttributes } from 'vue'
import type { Input } from '../components/tooltip.vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { definePortal } from 'promise-portal'
import { ref } from 'vue'
import Tooltip from '../components/tooltip.vue'

export const useTooltipStore = defineStore('planTooltip', () => {
  const [showTooltip] = definePortal<void, Input>(Tooltip)

  const visible = ref(false)
  const position = ref()
  const trigger = { getBoundingClientRect: () => position.value! }
  let timer: number | undefined
  let currentTarget: any = null
  const enable = ref(true)
  const hide = () => {
    clearTimeout(timer)
    currentTarget = null
    visible.value = false
  }

  const props: HTMLAttributes = {
    onMouseover: (e: MouseEvent) => {
      if (gantt.getState().drag_id || !enable.value) {
        clearTimeout(timer)
        currentTarget = null
        visible.value = false
        return
      }
      const task = (e.target as HTMLElement).closest<HTMLElement>('.gantt_task_line')
      if (task) {
        clearTimeout(timer)
        currentTarget = task
        visible.value = true
        position.value = DOMRect.fromRect({ x: e.clientX, y: e.clientY })
        showTooltip({ visible, trigger, taskId: task.dataset.taskId! })
      }
    },
    onMousemove: (e: MouseEvent) => {
      if (currentTarget) {
        position.value = DOMRect.fromRect({ x: e.clientX, y: e.clientY })
      }
    },
    onMouseout: (e: MouseEvent) => {
      if (currentTarget?.contains(e.target)) {
        clearTimeout(timer)
        timer = setTimeout(() => {
          currentTarget = null
          visible.value = false
        }, 0)
      }
    },
  }

  return {
    props,
    enable,
    hide,
  }
})
