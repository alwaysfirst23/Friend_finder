import { useEffect, useRef, useState } from 'react'
import './FeedControls.css'
import filterIcon from '../assets/icons/filter-icon.svg'
import plusIcon from '../assets/icons/plus-icon.svg'
import { fetchCategories } from '../utils/eventsApi'
import { tagNames } from '../data/eventTags'

const tabs = [
    { id: 'companies', label: 'Компании' },
    { id: 'posters', label: 'Афиши' },
]

const periods = [
    { id: '', label: 'Любая дата' },
    { id: 'today', label: 'Сегодня' },
    { id: 'tomorrow', label: 'Завтра' },
    { id: 'weekend', label: 'Выходные' },
]

function FeedControls({ filters, onApplyFilters }) {
    // какая вкладка выбрана сейчас
    const [activeTab, setActiveTab] = useState('companies')
    const [filtersOpen, setFiltersOpen] = useState(false)
    const [categories, setCategories] = useState(null)
    const [categoriesError, setCategoriesError] = useState(false)
    const filterButton = useRef(null)
    const filterGroup = useRef(null)
    const hasFilters = Boolean(filters.period || filters.categoryIds.length)

    useEffect(() => {
        if (!filtersOpen || categories) return
        const controller = new AbortController()
        fetchCategories({ signal: controller.signal })
            .then((items) => {
                if (!controller.signal.aborted) {
                    setCategories(new Map(items.map(({ name, id }) => [name, id])))
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) setCategoriesError(true)
            })
        return () => controller.abort()
    }, [filtersOpen, categories])

    useEffect(() => {
        if (!filtersOpen) return

        function dismissOnOutsideClick(event) {
            if (!filterGroup.current?.contains(event.target)) setFiltersOpen(false)
        }

        function dismissOnEscape(event) {
            if (event.key !== 'Escape') return
            setFiltersOpen(false)
            filterButton.current?.focus()
        }

        document.addEventListener('pointerdown', dismissOnOutsideClick)
        document.addEventListener('keydown', dismissOnEscape)
        return () => {
            document.removeEventListener('pointerdown', dismissOnOutsideClick)
            document.removeEventListener('keydown', dismissOnEscape)
        }
    }, [filtersOpen])

    function applyFilters(nextFilters) {
        onApplyFilters(nextFilters)
        setFiltersOpen(false)
        filterButton.current?.focus()
    }

    function submitFilters(event) {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        applyFilters({
            period: formData.get('period'),
            categoryIds: formData.getAll('category').map(Number),
        })
    }

    return (
        <div className='feed-controls'>
            <div className='feed-tabs'>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type='button'
                        className={tab.id === activeTab ? 'feed-tab active' : 'feed-tab'}
                        aria-pressed={tab.id === activeTab}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className='feed-filter' ref={filterGroup}>
                <button
                    ref={filterButton}
                    type='button'
                    className={`round-button round-button--light${hasFilters ? ' round-button--filtered' : ''}`}
                    aria-label={hasFilters ? 'Фильтры применены' : 'Фильтры'}
                    aria-expanded={filtersOpen}
                    aria-controls={filtersOpen ? 'feed-filters' : undefined}
                    onClick={() => {
                        setCategoriesError(false)
                        setFiltersOpen(!filtersOpen)
                    }}
                >
                    <img src={filterIcon} alt='' />
                </button>
                {filtersOpen && (
                    <form id='feed-filters' className='feed-filters' aria-label='Фильтры событий' onSubmit={submitFilters}>
                        <fieldset>
                            <legend>Дата</legend>
                            <div className='feed-filters__options'>
                                {periods.map(({ id, label }) => (
                                    <label key={id}>
                                        <input type='radio' name='period' value={id} defaultChecked={filters.period === id} />
                                        {label}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <fieldset>
                            <legend>Теги</legend>
                            {!categories && (
                                <div role='status'>{categoriesError
                                    ? 'Не удалось загрузить теги. Откройте фильтры снова, чтобы повторить.'
                                    : 'Загрузка тегов…'}</div>
                            )}
                            {categories && (
                                <div className='feed-filters__options'>
                                    {tagNames.filter((name) => categories.has(name)).map((name) => {
                                        const id = categories.get(name)
                                        return (
                                            <label key={id}>
                                                <input type='checkbox' name='category' value={id}
                                                    defaultChecked={filters.categoryIds.includes(id)} />
                                                {name}
                                            </label>
                                        )
                                    })}
                                </div>
                            )}
                        </fieldset>
                        <div className='feed-filters__actions'>
                            <button type='button' onClick={() => applyFilters({ period: '', categoryIds: [] })}>Сбросить</button>
                            <button type='submit'>Применить</button>
                        </div>
                    </form>
                )}
            </div>

            <button
                type='button'
                className='round-button round-button--dark'
                aria-label='Создать событие'
            >
                <img src={plusIcon} alt='' />
            </button>
        </div>
    )
}

export default FeedControls
