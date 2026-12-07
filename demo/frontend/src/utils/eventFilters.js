import { fetchEvents } from './eventsApi.js'

function getDateRange(period) {
  if (!period) return {}

  const start = new Date()
  start.setHours(0, 0, 0, 0)
  if (period === 'tomorrow') {
    start.setDate(start.getDate() + 1)
  } else if (period === 'weekend') {
    const weekday = start.getDay()
    start.setDate(start.getDate() + (weekday === 0 ? -1 : 6 - weekday))
  }

  const end = new Date(start)
  end.setDate(end.getDate() + (period === 'weekend' ? 2 : 1))
  return { dateFrom: start.toISOString(), dateTo: end.toISOString() }
}

export async function fetchFilteredEvents({ period, categoryIds }, { signal } = {}) {
  const dates = getDateRange(period)
  const { items } = await fetchEvents({ categoryIds, ...dates, signal })
  if (!period) return items

  // The API includes the upper bound. Exclude events at midnight of the following day.
  const end = Date.parse(dates.dateTo)
  return items.filter((event) => Date.parse(event.startsAt) < end)
}
