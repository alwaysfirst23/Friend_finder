import { useState } from 'react'
import './FeedControls.css'
import filterIcon from '../assets/icons/filter-icon.svg'
import { SectionTabs, CreateEventButton } from './SharedControls'

const tabs = [
    { id: 'companies', label: 'Компании' },
    { id: 'posters', label: 'Афиши' },
]

function FeedControls() {
    // какая вкладка выбрана сейчас
    const [activeTab, setActiveTab] = useState('companies')

    return (
        <div className='feed-controls'>
            <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

            <button
                type='button'
                className='round-button round-button--light'
                aria-label='Фильтры'
            >
                <img src={filterIcon} alt='' />
            </button>

            <CreateEventButton />
        </div>
    )
}

export default FeedControls
