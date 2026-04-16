import './FilterSort.css'
import { SortOption } from '../services/firestore'

export type { SortOption }
export type ColorFilter = 'all' | 'yellow' | 'pink' | 'skyblue' | 'lightgreen' | 'lavender'

interface FilterSortProps {
  sortBy: SortOption
  colorFilter: ColorFilter
  onSortChange: (sort: SortOption) => void
  onColorFilterChange: (color: ColorFilter) => void
}

function FilterSort({ sortBy, colorFilter, onSortChange, onColorFilterChange }: FilterSortProps) {
  // PostitForm의 POSTIT_COLORS와 동일한 값으로 매핑
  const colors: { value: ColorFilter; label: string; bg: string }[] = [
    { value: 'all', label: '전체', bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { value: 'yellow', label: '노랑', bg: '#FFF9C4' },
    { value: 'pink', label: '핑크', bg: '#F8BBD0' },
    { value: 'skyblue', label: '하늘', bg: '#B3E5FC' },
    { value: 'lightgreen', label: '민트', bg: '#B2DFDB' },
    { value: 'lavender', label: '보라', bg: '#E1BEE7' }
  ]

  return (
    <div className="filter-sort-container">
      {/* 정렬 옵션 */}
      <div className="sort-section">
        <button
          className={`sort-btn ${sortBy === 'latest' ? 'active' : ''}`}
          onClick={() => onSortChange('latest')}
          aria-pressed={sortBy === 'latest'}
          aria-label="최신순 정렬"
        >
          최신순
        </button>
        <button
          className={`sort-btn ${sortBy === 'popular' ? 'active' : ''}`}
          onClick={() => onSortChange('popular')}
          aria-pressed={sortBy === 'popular'}
          aria-label="인기순 정렬"
        >
          인기순
        </button>
      </div>

      {/* 색상 필터 */}
      <div className="color-filter-section">
        {colors.map((color) => (
          <button
            key={color.value}
            className={`color-filter-btn ${colorFilter === color.value ? 'active' : ''}`}
            style={{ background: color.bg }}
            onClick={() => onColorFilterChange(color.value)}
            title={color.label}
            aria-pressed={colorFilter === color.value}
            aria-label={`${color.label} 색상 필터`}
          >
            {color.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default FilterSort
