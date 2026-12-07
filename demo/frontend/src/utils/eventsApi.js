export const CURRENT_USER_ID = 2

const formatDate = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('ru-RU')
}

export async function fetchEvents({ categoryId, typeCode, dateFrom, dateTo, search, page = 0, size = 20 } = {}) {
  const params = new URLSearchParams({ page, size })
  if (categoryId) params.set('categoryId', categoryId)
  if (typeCode) params.set('typeCode', typeCode)
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  if (search) params.set('search', search)

  const response = await fetch(`/api/events?${params.toString()}`)
  if (!response.ok) {
    throw new Error(`Ошибка загрузки мероприятий: ${response.status}`)
  }

  const data = await response.json()
  return {
    items: (data.content || []).map((e) => ({
      id: e.id,
      topic: e.categoryName,
      date: formatDate(e.startsAt),
      members: e.membersCount,
      author: e.authorNickname,
      text: e.description || e.title,
      title: e.title,
      address: e.address,
      typeCode: e.typeCode,
    })),
    totalPages: data.totalPages ?? 0,
    totalElements: data.totalElements ?? 0,
  }
}

export async function fetchEventDetails(id, { userId = CURRENT_USER_ID, signal } = {}) {
  const params = new URLSearchParams()
  if (userId != null) params.set('userId', userId)
  const query = params.toString() ? `?${params.toString()}` : ''

  const response = await fetch(`/api/events/${encodeURIComponent(id)}${query}`, { signal })
  if (!response.ok) {
    throw new Error(response.status === 404
      ? 'Мероприятие не найдено'
      : `Ошибка загрузки мероприятия: ${response.status}`)
  }

  const event = await response.json()
  return {
    id: event.id,
    topic: event.categoryName,
    author: event.authorNickname,
    authorContact: event.authorContact,
    title: event.title,
    text: event.description || event.title,
    description: event.description,
    date: formatDate(event.startsAt),
    time: event.startsAt ? new Date(event.startsAt).toLocaleTimeString('ru-RU', {
      hour: '2-digit', minute: '2-digit',
    }) : '',
    address: event.address,
    members: event.membersCount,
    capacity: event.maxParticipants,
    typeCode: event.typeCode,
    isFavorite: Boolean(event.isFavorite),
    participants: event.participants || [],
  }
}

export async function toggleFavorite(eventId, userId = CURRENT_USER_ID) {
  const response = await fetch(
    `/api/events/${encodeURIComponent(eventId)}/favorite?userId=${encodeURIComponent(userId)}`,
    { method: 'POST' },
  )
  if (!response.ok) {
    throw new Error(`Не удалось обновить избранное: ${response.status}`)
  }
  const data = await response.json()
  return Boolean(data.isFavorite)
}

export async function applyToEvent(eventId, { userId = CURRENT_USER_ID, message = 'Хочу присоединиться!', contact = '@sl382' } = {}) {
  const response = await fetch('/api/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventId, userId, message, contact }),
  })
  if (!response.ok) {
    let errorMessage = `Не удалось отправить заявку: ${response.status}`
    try {
      const errBody = await response.json()
      if (errBody?.message) errorMessage = errBody.message
    } catch {
      // ignore non-JSON body
    }
    throw new Error(errorMessage)
  }
  return response.json()
}

export async function fetchCategories() {
  const response = await fetch('/api/events/categories')
  if (!response.ok) {
    throw new Error(`Ошибка загрузки категорий: ${response.status}`)
  }
  return response.json()
}