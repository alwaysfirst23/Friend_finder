import { useEffect, useRef, useState } from 'react'
import MainHeader from './components/MainHeader'
import EventCard from './components/EventCard'
import FeedControls from './components/FeedControls'
import Menu from './components/Menu'
import Profile from './components/Profile'
import mountains from './assets/images/mount.svg'
import EventDetails from './components/EventDetails'
import { fetchEvents, fetchEventDetails, toggleFavorite, applyToEvent } from './utils/eventsApi'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const isProfile = page === 'profile'
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchEvents()
      .then((data) => setEvents(data.items))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [actionNotice, setActionNotice] = useState('')
  const detailsRequest = useRef(null)
  const [appliedEvents, setAppliedEvents] = useState([])

  useEffect(() => () => detailsRequest.current?.abort(), [])

  async function openEvent(id) {
    detailsRequest.current?.abort()
    const controller = new AbortController()
    detailsRequest.current = controller
    setSelectedId(id)
    setSelectedEvent(null)
    setDetailsError(null)
    setActionNotice('')
    setDetailsLoading(true)

    try {
      const event = await fetchEventDetails(id, { signal: controller.signal })
      if (!controller.signal.aborted) setSelectedEvent(event)
    } catch (err) {
      if (!controller.signal.aborted) setDetailsError(err.message)
    } finally {
      if (!controller.signal.aborted) setDetailsLoading(false)
    }
  }

  async function handleFavorite(id) {
    setActionBusy(true)
    setActionNotice('')
    try {
      const isFavorite = await toggleFavorite(id)
      setSelectedEvent((prev) => (prev && prev.id === id ? { ...prev, isFavorite } : prev))
    } catch (err) {
      setActionNotice(err.message)
    } finally {
      setActionBusy(false)
    }
  }

  async function handleJoin(id) {
    if (appliedEvents.includes(id)) return
    setActionBusy(true)
    setActionNotice('')
    try {
      const application = await applyToEvent(id)
      setAppliedEvents((prev) => [...prev, id])
      setActionNotice(`Заявка отправлена (статус: ${application.status}).`)
    } catch (err) {
      setActionNotice(err.message)
    } finally {
      setActionBusy(false)
    }
  }

  function navigate(nextPage) {
    if (selectedId !== null) closeEvent()
    setPage(nextPage)
  }

  function closeEvent() {
    const id = selectedId
    detailsRequest.current?.abort()
    setSelectedId(null)
    setSelectedEvent(null)
    setDetailsLoading(false)
    setDetailsError(null)
    setActionNotice('')
    requestAnimationFrame(() => document.getElementById(`event-${id}`)?.focus())
  }

  return (
    <div className="app">
      <MainHeader onProfile={() => navigate('profile')} />

      <div className="layout">
        <aside className="sidebar">
          <Menu activeId={page} onSelect={navigate} />
          <img className="sidebar__mountains" src={mountains} alt="Вместе интереснее" />
        </aside>

        <main className="content">
          {isProfile ? <Profile /> : selectedId !== null ? (
            detailsLoading || detailsError ? (
              <section className="event-details" aria-label="Подробности мероприятия" aria-busy={detailsLoading}>
                <button className="event-details__back" type="button" onClick={closeEvent}>← К мероприятиям</button>
                {detailsLoading && <p role="status">Загрузка мероприятия...</p>}
                {detailsError && (
                  <>
                    <p role="alert">Не удалось загрузить карточку: {detailsError}</p>
                    <button className="event-details__back" type="button" onClick={() => openEvent(selectedId)}>Попробовать снова</button>
                  </>
                )}
              </section>
            ) : selectedEvent && (
            <EventDetails
              key={selectedEvent.id}
              event={selectedEvent}
              favorite={selectedEvent.isFavorite}
              joined={appliedEvents.includes(selectedEvent.id)}
              busy={actionBusy}
              notice={actionNotice}
              onBack={closeEvent}
              onFavorite={() => handleFavorite(selectedEvent.id)}
              onJoin={() => handleJoin(selectedEvent.id)}
            />
            )
          ) : (
            <>
            <FeedControls />
            <div className="events-list">
            {loading && <p>Загрузка мероприятий...</p>}
            {error && <p>Не удалось загрузить ленту: {error}</p>}
            {!loading && !error && events.length === 0 && (
              <p>Пока нет ни одного мероприятия</p>
            )}
            {events.map((event) => (
              <EventCard key={event.id} {...event} onOpen={() => openEvent(event.id)} />
            ))}
            </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
