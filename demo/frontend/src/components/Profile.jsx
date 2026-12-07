import { useState } from 'react'
import { getTopicIcon } from '../utils/icons'
import { CreateEventButton, SectionTabs } from './SharedControls'
import mountain from '../assets/icons/mountin-icon.svg'
import info from '../assets/icons/info-icon.svg'
import search from '../assets/icons/loupe-icon-black.svg'
import person from '../assets/icons/person-icon-green.svg'
import calendar from '../assets/icons/calendar-icon-green.svg'
import './Profile.css'

const stats = [[6, 'друзей'], [2, 'компаний'], [67, 'мероприятий']]
const interests = [
    'Кафе', 'Рестораны', 'Готовка', 'Видео игры', 'Театры', 'Музеи', 'Фестивали',
    'Клубы', 'Бег', 'Прогулки', 'Общение', 'Шоппинг', 'Фотосъёмки', 'Домашние питомцы',
]
const tabs = [
    { id: 'about', label: 'О себе' },
    { id: 'companies', label: 'Компании' },
    { id: 'events', label: 'Мероприятия' },
]
const details = [
    [info, 'О себе', 'няшка'],
    [search, 'Я ищу', 'компашку крутых девчонок для посещения филармонии'],
    [person, 'Возраст', '21 год'],
    [calendar, 'Статус', 'В сети'],
]

function Icon({ src }) {
    return <span aria-hidden="true" className="profile-icon" style={{ maskImage: 'url("' + src + '")' }} />
}

export default function Profile({ onCreate, drafts }) {
    const [tab, setTab] = useState('about')

    return (
        <section className="profile" aria-label="Профиль пользователя">
            <div className="profile-scroll">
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
            </div>
            <CreateEventButton onClick={onCreate} />
        </section>
    )
}
