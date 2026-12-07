import { tagNames } from '../data/eventTags.js'

const pad = (number) => String(number).padStart(2, '0')
const localDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const localTime = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`

export function getLimits(now, date) {
  // Выбор идёт с точностью до минуты. В 23:59 ближайший вариант уже завтра.
  const nextMinute = new Date(now)
  nextMinute.setSeconds(60, 0)
  const minDate = localDate(nextMinute)
  return { minDate, minTime: date === minDate ? localTime(nextMinute) : '00:00' }
}

export function validateEvent({ title, description, address, capacity, topic, date, time }, now = new Date()) {
  const errors = {}
  if (typeof title !== 'string' || !title.trim()) {
    errors.title = 'Кратко опишите идею встречи.'
  }
  if (typeof description !== 'string' || !description.trim()) {
    errors.description = 'Добавьте подробное описание встречи.'
  }
  if (typeof address !== 'string' || !address.trim()) {
    errors.address = 'Укажите место встречи.'
  }
  if (typeof capacity !== 'string' || !/^\d+$/.test(capacity) ||
      !Number.isSafeInteger(Number(capacity)) || Number(capacity) < 2) {
    errors.capacity = 'Введите целое число от 2.'
  }
  if (!tagNames.includes(topic)) errors.topic = 'Выберите тематику из списка.'

  const { minDate } = getLimits(now, date)
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      localDate(new Date(date + 'T12:00')) !== date) {
    errors.date = 'Выберите корректную дату.'
  } else if (date < minDate) {
    errors.date = 'Выберите дату, начиная с ' + minDate.split('-').reverse().join('.') + '.'
  }

  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    errors.time = 'Выберите время встречи.'
  } else if (!errors.date) {
    const start = new Date(`${date}T${time}`)
    if (localTime(start) !== time || start <= now) {
      errors.time = 'Выберите время в будущем.'
    }
  }
  return errors
}
