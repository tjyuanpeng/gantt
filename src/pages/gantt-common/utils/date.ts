import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

const datumDateFormat = 'YYYY-MM-DD HH:mm:ss'
const datumDisplayDateFormat = 'YYYY-MM-DD'
const ganttDateFormat = datumDateFormat

const toDatum = (date: string | Date | Dayjs = dayjs(), format: string = ganttDateFormat) => {
  if (typeof date === 'string') {
    date = dayjs(date, format)
  } else if (date instanceof Date) {
    date = dayjs(date)
  }
  const edge = (dd: Dayjs) => ({
    string: () => dd.format(datumDateFormat),
    date: () => dd.toDate(),
  })
  return {
    ...edge(date.startOf('day')),
    end: (sub1s?: boolean) => edge(sub1s ? date.startOf('day').subtract(1, 'millisecond') : date.endOf('day')),
  }
}

const toGantt = (date: string | Date | Dayjs, format: string = datumDateFormat) => {
  if (typeof date === 'string') {
    date = dayjs(date, format)
  } else if (date instanceof Date) {
    date = dayjs(date)
  }
  const edge = (dd: Dayjs) => ({
    string: () => dd.format(ganttDateFormat),
    date: () => dd.toDate(),
  })
  return {
    ...edge(date.startOf('day')),
    end: () => edge(date.endOf('day')),
  }
}

export const displayDatumDate = (date?: string) => date ? dayjs(date, datumDateFormat).format(datumDisplayDateFormat) : undefined
export const isAfter = (d: Date, target: string) => dayjs(d).isAfter(dayjs(target, datumDateFormat))
export const isBefore = (d: Date, target: string) => dayjs(d).isBefore(dayjs(target, datumDateFormat))

export default {
  datumDateFormat,
  datumDisplayDateFormat,
  ganttDateFormat,
  toDatum,
  toGantt,
  displayDatumDate,
  isAfter,
  isBefore,
}
