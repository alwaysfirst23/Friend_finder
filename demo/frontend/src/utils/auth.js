// Хранение и чтение JWT. Токен живёт в localStorage, payload декодируется
// без проверки подписи (проверяет сервер) — только для получения данных пользователя.

const TOKEN_KEY = 'ff_token'

function decodePayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearTokenStorage() {
  localStorage.removeItem(TOKEN_KEY)
}

/**
 * Текущий пользователь из токена: { id, email, nickname, role, exp }.
 * null — если токена нет, он битый или истёк.
 */
export function getUser() {
  const token = getToken()
  if (!token) return null

  const payload = decodePayload(token)
  if (!payload) {
    clearTokenStorage()
    return null
  }
  if (payload.exp && payload.exp * 1000 < Date.now()) {
    clearTokenStorage()
    return null
  }
  return {
    id: Number(payload.sub),
    email: payload.email,
    nickname: payload.nickname,
    role: payload.role,
    exp: payload.exp,
  }
}

/** Заголовок Authorization для запросов, где нужен токен. */
export function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/** id текущего пользователя или null (для эндпоинтов, где он идёт параметром). */
export function currentUserId() {
  return getUser()?.id ?? null
}
