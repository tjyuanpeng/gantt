import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

const datumDateFormat = 'YYYY-MM-DD HH:mm:ss'
const datumDisplayDateFormat = 'YYYY-MM-DD'
const ganttDateFormat = 'DD-MM-YYYY HH:mm'

const toDatum = (date: string | Dayjs = dayjs(), format: string = ganttDateFormat) => {
  const d = dayjs(date, format)
  const edge = (dd: Dayjs) => ({
    string: () => dd.format(datumDateFormat),
    date: () => dd.toDate(),
  })
  return {
    ...edge(d.startOf('day')),
    end: () => edge(d.endOf('day')),
  }
}

const toGantt = (date: string | Dayjs = dayjs(), format: string = datumDateFormat) => {
  const d = dayjs(date, format)
  const edge = (dd: Dayjs) => ({
    string: () => dd.format(ganttDateFormat),
    date: () => dd.toDate(),
  })
  return {
    ...edge(d.startOf('day')),
    end: () => edge(d.endOf('day')),
  }
}

export const displayDatumDate = (date: string) => date ? dayjs(date, datumDateFormat).format(datumDisplayDateFormat) : undefined

export default {
  datumDateFormat,
  datumDisplayDateFormat,
  ganttDateFormat,
  toDatum,
  toGantt,
  displayDatumDate,
}
