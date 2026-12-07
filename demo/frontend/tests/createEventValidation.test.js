import assert from 'node:assert/strict'
import test from 'node:test'
import { getLimits, validateEvent } from '../src/utils/createEventValidation.js'

const now = new Date(2026, 11, 7, 14, 30, 15)
const valid = {
  title: 'Пойдём гулять? 🌲',
  description: 'Пройдём по набережной и заглянем в кафе.',
  address: 'Самара, у фонтана на набережной',
  capacity: '2',
  topic: 'Прогулки',
  date: '2026-12-07',
  time: '14:31',
}

test('accepts the next minute and any time tomorrow', () => {
  assert.deepEqual(getLimits(now, valid.date), { minDate: valid.date, minTime: '14:31' })
  assert.equal(getLimits(now, '2026-12-08').minTime, '00:00')
  assert.deepEqual(validateEvent(valid, now), {})
  assert.deepEqual(validateEvent({ ...valid, date: '2026-12-08', time: '00:00' }, now), {})
})

test('requires every field and rejects whitespace or an unknown tag', () => {
  assert.deepEqual(Object.keys(validateEvent({}, now)).sort(), Object.keys(valid).sort())
  for (const field of ['title', 'description', 'address']) {
    for (const value of ['', '  \n ']) {
      assert.deepEqual(Object.keys(validateEvent({ ...valid, [field]: value }, now)), [field])
    }
  }
  assert.ok(validateEvent({ ...valid, topic: 'Нет такого тега' }, now).topic)
})

test('requires a whole participant count above one', () => {
  for (const capacity of ['0', '1', '-3', '2.5', '2,5', '2e3', '+3', 'abc', '9007199254740992']) {
    assert.ok(validateEvent({ ...valid, capacity }, now).capacity, capacity)
  }
})

test('rejects past or invalid dates and rechecks time on submission', () => {
  for (const date of ['2026-12-06', '2027-02-29', '2027-13-01']) {
    assert.ok(validateEvent({ ...valid, date }, now).date, date)
  }
  for (const time of ['14:29', '14:30', '24:00', '12:60']) {
    assert.ok(validateEvent({ ...valid, time }, now).time, time)
  }
  assert.ok(validateEvent(valid, new Date(2026, 11, 7, 14, 31)).time)
})

test('rolls over to the next local day at 23:59, including New Year', () => {
  const late = new Date(2026, 11, 31, 23, 59, 50)
  const date = '2027-01-01'
  assert.deepEqual(getLimits(late, date), { minDate: date, minTime: '00:00' })
  assert.ok(validateEvent({ ...valid, date: '2026-12-31', time: '23:59' }, late).date)
  assert.deepEqual(validateEvent({ ...valid, date, time: '00:00' }, late), {})
})
