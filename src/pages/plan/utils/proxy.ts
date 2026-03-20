import dayjs from 'dayjs'
import { gantt } from 'dhtmlx-gantt'
import DateUilts from '../../gantt-common/utils/date'
import { adjustDateRange, adjustScroll } from '../../gantt-common/utils/date-range'
import { useDataStore } from '../hooks/use-data'

const needRefreshProps = ['taskName', 'startDate', 'endDate', 'status']
const proxyDatumTask = (datum: any) => {
  let timer: any = null
  return new Proxy(datum, {
    set(target: any, prop, value, receiver) {
      if (typeof prop === 'string' && needRefreshProps.includes(prop)) {
        clearTimeout(timer)
        timer = setTimeout(() => {
          const isExisted = gantt.isTaskExists(target.taskId)
          if (!isExisted) {
            return
          }
          if (prop === 'startDate' || prop === 'endDate') {
            const task: any = gantt.getTask(target.taskId)
            task.duration = gantt.calculateDuration(task)
            adjustDateRange() && adjustScroll()
          }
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
            return dayjs(value, DateUilts.datumDateFormat).add(1, 'second').toDate()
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
            let v = dayjs(value)
            const endDate = dayjs(datum.endDate, DateUilts.datumDateFormat)
            if (v.isAfter(endDate) || v.isSame(endDate)) {
              v = endDate.startOf('day')
            }
            const strV = v.format(DateUilts.datumDateFormat)
            if (datum.startDate !== strV) {
              datum.startDate = strV
            }
          }
          return true
        } else if (prop === 'end_date') {
          const dataStore = useDataStore()
          const datum = dataStore.findDatum(target.id)
          if (datum) {
            let v = dayjs(value).subtract(1, 'second')
            const startDate = dayjs(datum.startDate, DateUilts.datumDateFormat)
            if (v.isSame(startDate) || v.isBefore(startDate)) {
              v = startDate.endOf('day')
            }
            const strV = v.format(DateUilts.datumDateFormat)
            if (datum.endDate !== strV) {
              datum.endDate = strV
            }
          }
          return true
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
