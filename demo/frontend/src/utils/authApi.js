// Вход и регистрация: POST /auth/login, POST /auth/register.
import { setToken, clearTokenStorage } from './auth.js'

async function postAuth(path, body) {
  const response = await fetch(`/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    // не-JSON ответ — ниже обработается как общая ошибка
  }

  if (!response.ok) {
    throw new Error(data?.message || `Не удалось выполнить запрос: ${response.status}`)
  }

  setToken(data.accessToken)
  return {
    id: data.userId,
    email: data.email,
    nickname: data.nickname,
    role: data.role,
  }
}

export function login(email, password) {
  return postAuth('login', { email, password })
}

export function register({ email, password, nickname, birthDate, gender, contact }) {
  return postAuth('register', { email, password, nickname, birthDate, gender, contact })
}

export function logout() {
  clearTokenStorage()
}
