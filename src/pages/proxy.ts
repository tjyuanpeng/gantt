import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import DateUilts from './date-utils'
import { useDataStore } from './use-data'

const needRefreshProps = ['taskName', 'startDate', 'endDate', 'status']
const proxyDatumTask = (datum: any) => {
  let timer: any = null
  return new Proxy(datum, {
    get(target: any, prop, receiver) {
      return Reflect.get(target, prop, receiver)
    },
    set(target: any, prop, value, receiver) {
      if (typeof prop === 'string' && needRefreshProps.includes(prop)) {
        clearTimeout(timer)
        timer = setTimeout(() => {
          gantt.refreshTask(target.taskId)
        }, 100)
      }
      return Reflect.set(target, prop, value, receiver)
    },
  })
}

const proxyDataTree = (data: any[] = []) => {
  const list = []
  for (const item of data) {
    if (item.children) {
      item.children = proxyDataTree(item.children)
    }
    list.push(proxyDatumTask(item))
  }
  return list
}

const proxyGanttTask = (task: any) => {
  return new Proxy(task, {
    get(target: any, prop, receiver) {
      if (typeof prop === 'string') {
        if (prop === 'start_date') {
          const dataStore = useDataStore()
          const datum = dataStore.findDatum(target.id)
          if (datum) {
            const value = datum.startDate
            return dayjs(value, DateUilts.datumDateFormat).toDate()
          }
        } else if (prop === 'end_date') {
          const dataStore = useDataStore()
          const datum = dataStore.findDatum(target.id)
          if (datum) {
            const value = datum.endDate
            return dayjs(value, DateUilts.datumDateFormat).add(1, 'millisecond').toDate()
          }
        }
      }
      return Reflect.get(target, prop, receiver)
    },
    set(target: any, prop, value, receiver) {
      if (typeof prop === 'string') {
        if (prop === 'start_date') {
          const dataStore = useDataStore()
          const datum = dataStore.findDatum(target.id)
          if (datum) {
            const v = dayjs(value).format(DateUilts.datumDateFormat)
            if (datum.startDate !== v) {
              datum.startDate = v
            }
            return true
          }
        } else if (prop === 'end_date') {
          const dataStore = useDataStore()
          const datum = dataStore.findDatum(target.id)
          if (datum) {
            const v = dayjs(value).format(DateUilts.datumDateFormat)
            if (datum.endDate !== v) {
              datum.endDate = v
            }
            return true
          }
        }
      }
      return Reflect.set(target, prop, value, receiver)
    },
  })
}

export {
  proxyDataTree,
  proxyDatumTask,
  proxyGanttTask,
}
