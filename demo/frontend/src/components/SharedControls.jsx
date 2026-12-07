import plusIcon from '../assets/icons/plus-icon.svg'
import './SharedControls.css'

export function SectionTabs({ tabs, activeTab, onChange }) {
    return (
        <div className="feed-tabs">
            {tabs.map(({ id, label }) => (
                <button
                    key={id}
                    type="button"
                    className={id === activeTab ? 'feed-tab active' : 'feed-tab'}
                    aria-pressed={id === activeTab}
                    onClick={() => onChange(id)}
                >
                    {label}
                </button>
            ))}
        </div>
    )
}

export function CreateEventButton() {
    return (
        <button type="button" className="round-button round-button--dark" aria-label="Создать событие">
            <img src={plusIcon} alt="" />
        </button>
    )
}
