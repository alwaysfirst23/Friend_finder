import { useState } from 'react'
import { login, register } from '../utils/authApi'
import './AuthScreen.css'

const tabs = [
    { id: 'login', label: 'Вход' },
    { id: 'register', label: 'Регистрация' },
]

function AuthScreen({ onAuth }) {
    const [mode, setMode] = useState('login')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    async function submit(event) {
        event.preventDefault()
        setError('')
        setBusy(true)

        const form = event.currentTarget
        const data = Object.fromEntries(new FormData(form))

        try {
            const user = mode === 'login'
                ? await login(data.email, data.password)
                : await register({
                    email: data.email,
                    password: data.password,
                    nickname: data.nickname,
                    birthDate: data.birthDate,
                    gender: data.gender || undefined,
                    contact: data.contact || undefined,
                })
            onAuth(user)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    function switchMode(nextMode) {
        setMode(nextMode)
        setError('')
    }

    return (
        <div className="auth-screen">
            <section className="auth-card" aria-label="Авторизация">
                <h1 className="auth-card__title">Найдёмся</h1>
                <p className="auth-card__subtitle">Войдите, чтобы откликаться на мероприятия</p>

                <div className="auth-card__tabs" role="tablist" aria-label="Вход или регистрация">
                    {tabs.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={mode === id}
                            className={mode === id ? 'auth-tab active' : 'auth-tab'}
                            onClick={() => switchMode(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <form className="auth-card__form" onSubmit={submit} noValidate={false}>
                    <label>
                        Email
                        <input type="email" name="email" required autoComplete="email"
                            placeholder="you@example.com" disabled={busy} />
                    </label>

                    <label>
                        Пароль
                        <input type="password" name="password" required
                            minLength={mode === 'register' ? 6 : undefined}
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            placeholder="Минимум 6 символов" disabled={busy} />
                    </label>

                    {mode === 'register' && (
                        <>
                            <label>
                                Никнейм
                                <input type="text" name="nickname" required maxLength={50}
                                    autoComplete="nickname" placeholder="Как вас будут видеть"
                                    disabled={busy} />
                            </label>
                            <label>
                                Дата рождения
                                <input type="date" name="birthDate" required
                                    max={new Date().toISOString().slice(0, 10)}
                                    disabled={busy} />
                            </label>
                            <div className="auth-card__row">
                                <label>
                                    Пол
                                    <select name="gender" defaultValue="" disabled={busy}>
                                        <option value="">Не указан</option>
                                        <option value="male">Мужской</option>
                                        <option value="female">Женский</option>
                                    </select>
                                </label>
                                <label>
                                    Контакт
                                    <input type="text" name="contact" maxLength={64}
                                        placeholder="@telegram" disabled={busy} />
                                </label>
                            </div>
                        </>
                    )}

                    {error && <p className="auth-card__error" role="alert">{error}</p>}

                    <button className="auth-card__submit" type="submit" disabled={busy}>
                        {busy ? 'Подождите…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
                    </button>
                </form>
            </section>
        </div>
    )
}

export default AuthScreen
