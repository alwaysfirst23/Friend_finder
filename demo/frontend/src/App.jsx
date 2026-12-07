import { useEffect, useRef, useState } from 'react'
import MainHeader from './components/MainHeader'
import EventCard from './components/EventCard'
import FeedControls from './components/FeedControls'
import Menu from './components/Menu'
import Profile from './components/Profile'
import AuthScreen from './components/AuthScreen'
import mountains from './assets/images/mount.svg'
import EventDetails from './components/EventDetails'
import { applyToEvent, fetchEventDetails } from './utils/eventsApi'
import { fetchFilteredEvents } from './utils/eventFilters'
import { getUser } from './utils/auth'
import { logout } from './utils/authApi'
import './App.css'

const defaultFilters = { period: '', categoryIds: [] }

function App() {
  // авторизация: без валидного токена показываем экран входа
  const [user, setUser] = useState(() => getUser())
  const [page, setPage] = useState('home')
  const isProfile = page === 'profile'
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(defaultFilters)

  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetchFilteredEvents(filters, { signal: controller.signal })
      .then((items) => {
        if (!controller.signal.aborted) setEvents(items)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [filters, user])

  function applyFilters(nextFilters) {
    setEvents([])
    setError(null)
    setLoading(true)
    setFilters(nextFilters)
  }

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(null)
  const detailsRequest = useRef(null)
  const dialogRef = useRef(null)
  const [joinActions, setJoinActions] = useState({})
  const joinAction = joinActions[selectedId]

  useEffect(() => () => detailsRequest.current?.abort(), [])

  useEffect(() => {
    if (selectedId === null) return
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [selectedId])

  async function openEvent(id) {
    detailsRequest.current?.abort()
    const controller = new AbortController()
    detailsRequest.current = controller
    setSelectedId(id)
    setSelectedEvent(null)
    setDetailsError(null)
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

  async function handleJoin(id) {
    setJoinActions((actions) => ({ ...actions, [id]: { busy: true } }))
    try {
      const application = await applyToEvent(id)
      setJoinActions((actions) => ({ ...actions, [id]: { status: application.status } }))
    } catch (err) {
      setJoinActions((actions) => ({ ...actions, [id]: { error: err.message } }))
    }
  }

  function navigate(nextPage) {
    if (selectedId !== null) closeEvent()
    setPage(nextPage)
  }

  function handleLogout() {
    logout()
    setUser(null)
    setPage('home')
    setEvents([])
    setError(null)
    setLoading(true)
    setFilters(defaultFilters)
  }

  function closeEvent() {
    const id = selectedId
    detailsRequest.current?.abort()
    setSelectedId(null)
    setSelectedEvent(null)
    setDetailsLoading(false)
    setDetailsError(null)
    requestAnimationFrame(() => document.getElementById(`event-${id}`)?.focus())
  }

  if (!user) {
    return <AuthScreen onAuth={setUser} />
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
          {isProfile ? <Profile user={user} onLogout={handleLogout} /> : (
            <>
              <FeedControls filters={filters} onApplyFilters={applyFilters} />
              <div className="events-list">
                {loading && <p>Загрузка мероприятий...</p>}
                {error && <p>Не удалось загрузить ленту: {error}</p>}
                {!loading && !error && events.length === 0 && (
                  <p>{filters.period || filters.categoryIds.length
                    ? 'По выбранным фильтрам событий нет'
                    : 'Пока нет ни одного мероприятия'}</p>
                )}
                {events.map((event) => (
                  <EventCard key={event.id} {...event} onOpen={() => openEvent(event.id)} />
                ))}
              </div>
            </>
          )}
        </main>
      </div>
      {selectedId !== null && (
        <dialog ref={dialogRef} className="event-dialog" aria-label="Подробности мероприятия"
          onCancel={(event) => {
            event.preventDefault()
            closeEvent()
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeEvent()
          }}>
          <div className="event-dialog__body">
            <button type="button" className="event-dialog__close" onClick={closeEvent} aria-label="Закрыть">×</button>
            {detailsLoading && <p role="status">Загрузка мероприятия...</p>}
            {detailsError && (
              <>
                <p role="alert">Не удалось загрузить карточку: {detailsError}</p>
                <button type="button" onClick={() => openEvent(selectedId)}>Попробовать снова</button>
              </>
            )}
            {selectedEvent && (
              <EventDetails
                key={selectedEvent.id}
                event={selectedEvent}
                applicationStatus={selectedEvent.applicationStatus ?? joinAction?.status}
                busy={joinAction?.busy}
                error={joinAction?.error}
                onJoin={() => handleJoin(selectedEvent.id)}
              />
            )}
          </div>
        </dialog>
      )}
    </div>
  )
}

export default App
