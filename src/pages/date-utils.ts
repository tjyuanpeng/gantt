import dayjs from 'dayjs'

export const datumDateFormat = 'YYYY-MM-DD HH:mm:ss'
export const ganttDateFormat = 'DD-MM-YYYY HH:mm'

export const fromGanttToDatum = (date: string, end: boolean = false) => {
  const edge = dayjs(date, ganttDateFormat)[end ? 'endOf' : 'startOf']('day')
  return {
    string: () => edge.format(datumDateFormat),
    date: () => edge.toDate(),
  }
}

export const fromDatumToGantt = (date: string, end: boolean = false) => {
  const edge = dayjs(date, datumDateFormat)[end ? 'endOf' : 'startOf']('day')
  return {
    string: () => edge.format(ganttDateFormat),
    date: () => edge.toDate(),
  }
}

export const displayDatumDate = (date: string) => date ? dayjs(date, 'YYYY-MM-DD HH:mm:ss').format('YYYY-MM-DD') : undefined

export default {
  datumDateFormat,
  ganttDateFormat,
  fromGanttToDatum,
  fromDatumToGantt,
  displayDatumDate,
}
