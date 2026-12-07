import { useEffect, useRef, useState } from 'react'
import { tagNames } from '../data/eventTags'
import { getLimits, validateEvent } from '../utils/createEventValidation'
import edit from '../assets/icons/edit-icon.svg'
import people from '../assets/icons/persons-icon.svg'
import arrow from '../assets/icons/openlist-icon.svg'
import calendar from '../assets/icons/calendar-icon-green.svg'
import clock from '../assets/icons/time-icon.svg'
import descriptionIcon from '../assets/icons/description-icon.svg'
import locationIcon from '../assets/icons/location-icon-black.svg'
import successIcon from '../assets/icons/success-icon.svg'
import './CreateEventDialog.css'

const initial = { title: '', description: '', capacity: '', topic: '', address: '', date: '', time: '' }
const places = ['г. Самара, Загородный парк', 'г. Самара, парк Гагарина', 'г. Самара, площадь Куйбышева']
const labels = {
  title: 'Идея мероприятия',
  description: 'Описание мероприятия',
  capacity: 'Количество человек в компании',
  topic: 'Выбрать тег / тематику',
  address: 'Место проведения',
  date: 'Выбрать дату',
  time: 'Выбрать время',
}
const icons = {
  title: edit, description: descriptionIcon, capacity: people, topic: arrow,
  address: locationIcon, date: calendar, time: clock,
}

function Field({ name, error, children }) {
  return (
    <div>
      <div className="company-field">
        {children}
        <span className="company-icon" aria-hidden="true" style={{ maskImage: 'url("' + icons[name] + '")' }} />
      </div>
      {error && <p className="company-error" id={'error-' + name}>{error}</p>}
    </div>
  )
}

export default function CreateEventDialog({ onClose, onSave }) {
  const dialog = useRef(null)
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState({})
  const [now, setNow] = useState(() => new Date())
  const [saveError, setSaveError] = useState(false)
  const [confirmationHeight, setConfirmationHeight] = useState(null)

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  useEffect(() => {
    if (confirmationHeight !== null) return
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [confirmationHeight])

  const { minDate, minTime } = getLimits(now, values.date)
  const errors = validateEvent(values, now)

  function errorFor(name) {
    return touched[name] ? errors[name] : undefined
  }

  function field(name) {
    const error = errorFor(name)
    return {
      name, required: true, value: values[name],
      'aria-label': labels[name],
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? 'error-' + name : undefined,
      onChange: event => setValues({ ...values, [name]: event.target.value }),
      onBlur: () => setTouched(previous => ({ ...previous, [name]: true })),
    }
  }

  function submit(form) {
    const current = new Date()
    setNow(current)
    const invalid = validateEvent(values, current)
    const first = Object.keys(initial).find(name => invalid[name])
    if (first) {
      setTouched(Object.fromEntries(Object.keys(initial).map(name => [name, true])))
      form.elements.namedItem(first).focus()
      return
    }
    try {
      onSave({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
        address: values.address.trim(),
        capacity: Number(values.capacity),
      })
      setConfirmationHeight(dialog.current.getBoundingClientRect().height)
    } catch {
      setSaveError(true)
    }
  }

  if (confirmationHeight !== null) {
    return (
      <dialog ref={dialog} className="event-dialog company-dialog" closedby="none" aria-labelledby="company-success-title"
        style={{ height: confirmationHeight }} onCancel={event => event.preventDefault()}>
        <div className="company-success">
          <button type="button" className="event-dialog__close" aria-label="Закрыть" onClick={onClose} autoFocus>×</button>
          <img src={successIcon} alt="" />
          <h2 id="company-success-title" role="status">Мероприятие создано</h2>
        </div>
      </dialog>
    )
  }

  return (
    <dialog ref={dialog} className="event-dialog company-dialog" closedby="none" aria-labelledby="company-title"
      onCancel={event => event.preventDefault()}>
      <div className="company-body">
        <header>
          <button type="button" className="company-back" aria-label="Назад" onClick={onClose}>←</button>
          <h2 id="company-title">Собрать компанию</h2>
        </header>
        <form noValidate onSubmit={event => event.preventDefault()}>
          <Field name="title" error={errorFor('title')}>
            <textarea {...field('title')} rows={3}
              placeholder={'Расскажи, для чего собираешь\nкомпанию: повод, идея, чем будете\nзаниматься...'} />
          </Field>
          <Field name="description" error={errorFor('description')}>
            <textarea {...field('description')} rows={3} placeholder="Описание мероприятия..." />
          </Field>
          <Field name="capacity" error={errorFor('capacity')}>
            <input {...field('capacity')} inputMode="numeric" pattern="[0-9]+"
              placeholder="Количество человек в компании..." />
          </Field>
          <Field name="topic" error={errorFor('topic')}>
            <select {...field('topic')}>
              <option value="" disabled>{labels.topic}</option>
              {tagNames.map(topic => <option key={topic}>{topic}</option>)}
            </select>
          </Field>
          <Field name="address" error={errorFor('address')}>
            <input {...field('address')} list="company-places" placeholder="Выбери место проведения или введи адрес..." />
            <datalist id="company-places">
              {places.map(place => <option key={place} value={place} />)}
            </datalist>
          </Field>
          {['date', 'time'].map(name => (
            <Field key={name} name={name} error={errorFor(name)}>
              <input {...field(name)} type={name} min={name === 'date' ? minDate : minTime}
                onClick={event => {
                  if (event.isTrusted && event.currentTarget.showPicker && navigator.userActivation.isActive) {
                    event.currentTarget.showPicker()
                  }
                }} />
              {!values[name] && <span className="company-hint" aria-hidden="true">{labels[name]}</span>}
            </Field>
          ))}
          {saveError && <p role="alert" className="company-error">Не удалось сохранить черновик. Проверь доступ к хранилищу браузера.</p>}
          <button className="company-done" type="button" onClick={event => submit(event.currentTarget.form)}>Готово</button>
        </form>
      </div>
    </dialog>
  )
}
