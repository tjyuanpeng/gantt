import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import { useConfigsStore } from './use-configs'

export const useGanttStore = defineStore('gantt', () => {
  const configsStore = useConfigsStore()

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: HTMLElement) => {
    configsStore.init()
    ganttRef.value = container
    gantt.init(ganttRef.value!)
  }
  const deinit = () => {
    gantt.destructor()
    if (ganttRef.value) {
      ganttRef.value.innerHTML = ''
      ganttRef.value = null
    }
  }
  return {
    init,
    deinit,
  }
})

// Default value:{ "finish_to_start":"0", "start_to_start":"1", "finish_to_finish":"2", "start_to_finish":"3" }
// finish_to_start - (string | number) - the target task can't start before the source task ends (but it may start later).
// start_to_start - (string | number) - the target task can't start until the source task starts (but it may start later).
// finish_to_finish - (string | number) - the target task can't end before the source task ends (but it may end later).
// start_to_finish - (string | number) - the target task can't end before the source task starts (but it may end later).
