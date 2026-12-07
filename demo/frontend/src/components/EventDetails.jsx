import { useEffect, useRef, useState } from 'react'
import { getTopicIcon } from '../utils/icons'
import defaultAvatar from '../assets/images/avatar3.svg'
import chatIcon from '../assets/icons/chat-icon-green.svg'
import locationIcon from '../assets/icons/location-icon-black.svg'
import calendarIcon from '../assets/icons/calendar-icon-green.svg'
import timeIcon from '../assets/icons/time-icon.svg'
import personsIcon from '../assets/icons/persons-icon.svg'
import descriptionIcon from '../assets/icons/openlist-icon.svg'
import './EventDetails.css'

const applicationLabels = {
  pending: 'На рассмотрении',
  approved: 'Вы участвуете',
  rejected: 'Отклик отклонён',
}

function EventDetails({ event, applicationStatus, busy, error, onJoin }) {
  const headingRef = useRef(null)
  const participantsDialog = useRef(null)
  const [participantsOpen, setParticipantsOpen] = useState(false)
  const { members, participants } = event
  const isFull = event.capacity && members >= event.capacity
  const pending = applicationStatus === 'pending'
  const joinLabel = applicationLabels[applicationStatus] ?? (isFull ? 'Мест нет' : 'Присоединиться')
  const [day, month, year] = event.date.split('.')
  const date = new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long',
  })

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  function showParticipants() {
    participantsDialog.current.showModal()
    setParticipantsOpen(true)
  }

  return (
    <>
      <section className='event-details'>
        <div className='event-details__intro'>
          <div className='event-details__organizer'>
            <img className='event-details__avatar' src={event.avatar || defaultAvatar} alt={`Аватар ${event.author}`} />
            <div>
              <p className='event-details__owner-label'>Владелец события</p>
              <p className='event-details__owner-name'>{event.author}</p>
            </div>
            <button className='event-details__chat' type='button' disabled title='Чат будет доступен после подключения бэкенда'>
              <img src={chatIcon} alt='' />
              Чат с организатором
            </button>
          </div>

          <div className='event-details__summary'>
            <div className='event-details__summary-content'>
              <h1 ref={headingRef} tabIndex={-1} className='event-details__topic'>
                <img src={getTopicIcon(event.topic)} alt='' />{event.topic}
              </h1>
              <p className='event-details__title'>{event.title || event.text}</p>
            </div>
          </div>
        </div>

        <div className='event-details__description'>
          <h2><img src={descriptionIcon} alt='' />Описание</h2>
          <p>{event.description || event.text}</p>
        </div>

        <div className='event-details__location'>
          <span><img src={locationIcon} alt='' />Место проведения:</span>
          <p>{event.address || 'Место уточняется'}</p>
        </div>

        <div className='event-details__footer'>
          <div className='event-details__meta'><img src={calendarIcon} alt='' /><span>{date}</span></div>
          <div className='event-details__meta'><img src={timeIcon} alt='' /><span>{event.time || 'Время уточняется'}</span></div>
          <button className='event-details__meta event-details__participants' type='button' onClick={showParticipants}
            aria-haspopup='dialog' aria-expanded={participantsOpen} aria-controls='event-participants'
            aria-label={`Показать участников: ${members}${event.capacity ? ` из ${event.capacity}` : ''}`}>
            <img src={personsIcon} alt='' /><span>{members}{event.capacity ? `/${event.capacity}` : ''}</span>
          </button>
          <button className={`event-details__join${pending ? ' event-details__join--pending' : ''}`}
            type='button' onClick={onJoin} disabled={Boolean(busy || applicationStatus || isFull)}>
            {busy ? 'Отправляем…' : joinLabel}
          </button>
        </div>
        {pending && <p className='event-details__notice' role='status'>Отклик на рассмотрении.</p>}
        {error && <p className='event-details__notice' role='alert'>{error}</p>}
      </section>
      <dialog ref={participantsDialog} id='event-participants' className='participants-dialog' aria-label='Участники события'
        onClose={() => setParticipantsOpen(false)} onCancel={(event) => event.stopPropagation()}
        onClick={(event) => {
          if (event.target === event.currentTarget) participantsDialog.current.close()
        }}>
        <div className='participants-dialog__body'>
          <button type='button' className='event-dialog__close' aria-label='Закрыть список участников'
            onClick={() => participantsDialog.current.close()}>×</button>
          {participantsOpen && (participants.length > 0 ? (
            <ul className='participants-dialog__list'>
              {participants.map(({ id, name, avatar }) => (
                <li key={id}><img src={avatar || defaultAvatar} alt='' loading='lazy' />{name}</li>
              ))}
            </ul>
          ) : <p>{members > 0 ? 'Список участников недоступен' : 'Участников пока нет'}</p>)}
        </div>
      </dialog>
    </>
  )
}

export default EventDetails
