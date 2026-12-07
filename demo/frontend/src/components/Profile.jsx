import { useEffect, useState } from 'react'
import { getTopicIcon } from '../utils/icons'
import { fetchOwnProfile } from '../utils/eventsApi'
import { CreateEventButton, SectionTabs } from './SharedControls'
import mountain from '../assets/icons/mountin-icon.svg'
import info from '../assets/icons/info-icon.svg'
import search from '../assets/icons/loupe-icon-black.svg'
import person from '../assets/icons/person-icon-green.svg'
import calendar from '../assets/icons/calendar-icon-green.svg'
import './Profile.css'

// Пока бэк не отдаёт статистику и интересы — показываем заглушки явно помеченными
const stats = [[0, 'друзей'], [0, 'компаний'], [0, 'мероприятий']]
const interests = [
    'Кафе', 'Рестораны', 'Готовка', 'Видео игры', 'Театры', 'Музеи', 'Фестивали',
    'Клубы', 'Бег', 'Прогулки', 'Общение', 'Шоппинг', 'Фотосъёмки', 'Домашние питомцы',
]
const tabs = [
    { id: 'about', label: 'О себе' },
    { id: 'companies', label: 'Компании' },
    { id: 'events', label: 'Мероприятия' },
]
const genderLabels = { male: 'Мужской', female: 'Женский' }

function Icon({ src }) {
    return <span aria-hidden="true" className="profile-icon" style={{ maskImage: 'url("' + src + '")' }} />
}

function formatDate(value) {
    if (!value) return '—'
    return new Date(value).toLocaleDateString('ru-RU')
}

export default function Profile({ user, onLogout, drafts, onCreate }) {
    const [tab, setTab] = useState('about')
    const [profile, setProfile] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        fetchOwnProfile({ signal: controller.signal })
            .then((data) => {
                if (!controller.signal.aborted) setProfile(data)
            })
            .catch((err) => {
                if (!controller.signal.aborted && err.name !== 'AbortError') setError(err.message)
            })
        return () => controller.abort()
    }, [])

    const details = profile ? [
        [info, 'О себе', profile.about || 'Пока не заполнено'],
        [search, 'Никнейм', profile.nickname],
        [person, 'Возраст', profile.birthDate ? formatDate(profile.birthDate) : '—'],
        [calendar, 'Email', profile.email],
        [person, 'Пол', genderLabels[profile.gender] ?? 'Не указан'],
        [search, 'Контакт', profile.contact || 'Не указан'],
    ] : []

    return (
        <section className="profile" aria-label="Профиль пользователя">
            <div className="profile-scroll">
                {error && <p className="profile__error" role="alert">{error}</p>}
                {!error && !profile && <p role="status">Загрузка профиля…</p>}

                {profile && (
                    <>
                        <ul className="profile-stats">
                            {stats.map(([count, label]) => (
                                <li key={label}><strong>{count}</strong> {label}</li>
                            ))}
                        </ul>

                        <section className="profile-interests">
                            <h2><Icon src={mountain} />Мои интересы</h2>
                            <ul>
                                {interests.map(topic => (
                                    <li key={topic}>
                                        <Icon src={getTopicIcon(topic)} />
                                        {topic}
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="profile-panel" aria-label="Информация о пользователе">
                            <SectionTabs tabs={tabs} activeTab={tab} onChange={setTab} />
                            {tab === 'about' ? (
                                <dl className="profile-details">
                                    {details.map(([icon, label, value]) => (
                                        <div key={label}>
                                            <dt><Icon src={icon} />{label}:</dt>
                                            <dd>{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            ) : tab === 'companies' && drafts.length > 0 ? (
                                <div className="profile-placeholder profile-drafts">
                                    <strong>Черновики в этом браузере</strong>
                                    {drafts.map(draft => (
                                        <article key={draft.id}>
                                            <strong>{draft.topic}</strong> · {draft.date.split('-').reverse().join('.')} в {draft.time} · до {draft.capacity} чел.
                                            {draft.title && <p><strong>{draft.title}</strong></p>}
                                            <p>{draft.description}</p>
                                            {draft.address && <p>Место проведения: {draft.address}</p>}
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <p className="profile-placeholder">
                                    {tab === 'companies' ? 'Список компаний' : 'Список мероприятий'} пока недоступен.
                                </p>
                            )}
                        </section>

                        <div className="profile-actions">
                            <button type="button" className="profile-logout" onClick={onLogout}>
                                Выйти{user?.nickname ? ` (${user.nickname})` : ''}
                            </button>
                        </div>
                    </>
                )}
            </div>
            <CreateEventButton onClick={onCreate} />
        </section>
    )
}
