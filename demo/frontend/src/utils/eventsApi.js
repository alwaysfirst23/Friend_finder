import { authHeaders, currentUserId } from './auth.js'

const formatDate = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('ru-RU')
}

export async function fetchEvents({ categoryId, categoryIds = [], typeCode, dateFrom, dateTo, search, page = 0, size = 20, signal } = {}) {
  const params = new URLSearchParams({ page, size })
  if (categoryId) params.set('categoryId', categoryId)
  for (const id of categoryIds) params.append('categoryIds', id)
  if (typeCode) params.set('typeCode', typeCode)
  if (dateFrom) params.set('dateFrom', dateFrom)
  if (dateTo) params.set('dateTo', dateTo)
  if (search) params.set('search', search)

  const response = await fetch(`/api/events?${params.toString()}`, { signal })
  if (!response.ok) {
    throw new Error(`Ошибка загрузки мероприятий: ${response.status}`)
  }

  const data = await response.json()
  return {
    items: (data.content || []).map((e) => ({
      id: e.id,
      topic: e.categoryName,
      startsAt: e.startsAt,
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

export async function fetchEventDetails(id, { signal } = {}) {
  // userId — чтобы сервер отдал isFavorite/myApplicationStatus текущего пользователя
  const userId = currentUserId()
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
    applicationStatus: event.myApplicationStatus,
    participants: (event.participants ?? []).map(({ userId, nickname }) => ({ id: userId, name: nickname })),
  }
}

export async function toggleFavorite(eventId) {
  const userId = currentUserId()
  const response = await fetch(
    `/api/events/${encodeURIComponent(eventId)}/favorite?userId=${encodeURIComponent(userId)}`,
    { method: 'POST', headers: authHeaders() },
  )
  if (!response.ok) {
    throw new Error(`Не удалось обновить избранное: ${response.status}`)
  }
  const data = await response.json()
  return Boolean(data.isFavorite)
}

export async function applyToEvent(eventId, { message = 'Хочу присоединиться!', contact = '@sl382' } = {}) {
  const response = await fetch('/api/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ eventId, userId: currentUserId(), message, contact }),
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

export async function fetchCategories({ signal } = {}) {
  const response = await fetch('/api/events/categories', { signal })
  if (!response.ok) {
    throw new Error(`Ошибка загрузки категорий: ${response.status}`)
  }
  return response.json()
}

/** Свой профиль: GET /users/me (требует Authorization). */
export async function fetchOwnProfile({ signal } = {}) {
  const response = await fetch('/api/users/me', {
    headers: authHeaders(),
    signal,
  })
  if (response.status === 401) {
    throw new Error('Сессия истекла, войдите снова')
  }
  if (!response.ok) {
    throw new Error(`Ошибка загрузки профиля: ${response.status}`)
  }
  return response.json()
}
