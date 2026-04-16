import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '../hooks/useTranslation'
import './SearchBar.css'

export type SearchType = 'all' | 'content' | 'nickname'

interface SearchBarProps {
  onSearch: (query: string, type: SearchType) => void
  onClear: () => void
}

function SearchBar({ onSearch, onClear }: SearchBarProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [searchType, setSearchType] = useState<SearchType>('all')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim(), searchType)
    }
  }

  const handleClear = () => {
    setQuery('')
    setSearchType('all')
    onClear()
  }

  return (
    <motion.div
      className="search-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <form onSubmit={handleSubmit} className="search-form" role="search">
        <select
          className="search-type-select"
          value={searchType}
          onChange={(e) => setSearchType(e.target.value as SearchType)}
          aria-label="검색 유형 선택"
        >
          <option value="all">{t.search?.searchTypeAll || '전체'}</option>
          <option value="content">{t.search?.searchTypeContent || '내용'}</option>
          <option value="nickname">{t.search?.searchTypeNickname || '닉네임'}</option>
        </select>

        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder={t.search?.placeholder || '포스트잇 검색...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={100}
            aria-label={t.search?.placeholder || '포스트잇 검색'}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
        <button type="submit" className="search-button" disabled={!query.trim()}>
          {t.buttons?.search || '검색'}
        </button>
      </form>
    </motion.div>
  )
}

export default SearchBar
