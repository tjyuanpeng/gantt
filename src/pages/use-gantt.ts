import type { Ref } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import { defineStore } from 'pinia'
import DateUilts from './date-utils'
import { useConfigsStore } from './use-configs'
import { useDataStore } from './use-data'
import { useZoomStore } from './use-zoom'

export const useGanttStore = defineStore('gantt', () => {
  const zoomStore = useZoomStore()
  const configsStore = useConfigsStore()
  const dataStore = useDataStore()

  const ganttRef = ref<HTMLElement | null>(null)
  const init = (container: Ref<HTMLElement | null>) => {
    configsStore.init()
    zoomStore.init()
    ganttRef.value = container.value
    gantt.init(ganttRef.value!)
    gantt.createDataProcessor({
      task: {
        async create(_data) {},
        async delete(_id) {},
        async update(data, id) {
          const found = dataStore.findDatumById(id)
          if (found) {
            found.startDate = DateUilts.toDatum(data.start_date).string()
            found.endDate = DateUilts.toDatum(data.end_date).end().string()
          }
        },
      },
    })
  }
  const deinit = () => {
    gantt.destructor()
    if (ganttRef.value) {
      ganttRef.value.innerHTML = ''
      ganttRef.value = null
    }
  }
  return {
    ganttRef,
    init,
    deinit,
  }
})

// Default value:{ "finish_to_start":"0", "start_to_start":"1", "finish_to_finish":"2", "start_to_finish":"3" }
// finish_to_start - (string | number) - the target task can't start before the source task ends (but it may start later).
// start_to_start - (string | number) - the target task can't start until the source task starts (but it may start later).
// finish_to_finish - (string | number) - the target task can't end before the source task ends (but it may end later).
// start_to_finish - (string | number) - the target task can't end before the source task starts (but it may end later).
