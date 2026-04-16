import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react'
import './App.css'
import Loading from './components/Loading'
import SEO from './components/SEO'
import { Postit, Comment } from './types'
import { addPostit, addComment, subscribeToPostits, loadMorePostits, SortOption, reportPostit, toggleLike } from './services/firestore'
import { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore'
import { useTranslation } from './hooks/useTranslation'
import { useToast } from './contexts/ToastContext'
import { getUserNickname } from './utils/nickname'
import { SearchType } from './components/SearchBar'
import FilterSort, { ColorFilter } from './components/FilterSort'

// 코드 스플리팅 - lazy loading
const Home = lazy(() => import('./components/Home'))
const Sky = lazy(() => import('./components/Sky'))
const PostitForm = lazy(() => import('./components/PostitForm'))
const PostitModal = lazy(() => import('./components/PostitModal'))
const SearchBar = lazy(() => import('./components/SearchBar'))
const Admin = lazy(() => import('./components/Admin'))

type Step = 'loading' | 'home' | 'sky' | 'admin'

// localStorage를 안전하게 파싱하는 유틸리티
const safeParseLocalStorage = (key: string): string[] => {
  try {
    const str = localStorage.getItem(key)
    if (!str) return []
    const parsed: unknown = JSON.parse(str)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function App() {
  const { t, language } = useTranslation()
  const toast = useToast()
  const [step, setStep] = useState<Step>('loading')
  const [postits, setPostits] = useState<Postit[]>([])
  const [selectedPostit, setSelectedPostit] = useState<Postit | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState<SearchType>('all')

  // 정렬 및 색상 필터 상태
  const [sortBy, setSortBy] = useState<SortOption>('latest')
  const [colorFilter, setColorFilter] = useState<ColorFilter>('all')

  // 무한 스크롤 상태
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // 초기 로딩 및 라우팅 확인
  useEffect(() => {
    const LOADING_DURATION_MS = 1500
    const timer = setTimeout(() => {
      // URL에 admin이 포함되어 있으면 관리자 페이지로
      const isAdminRoute = window.location.pathname === '/admin' ||
                          window.location.hash === '#/admin' ||
                          window.location.search.includes('admin=true')

      if (isAdminRoute) {
        setStep('admin')
      } else {
        setStep('home')
      }
    }, LOADING_DURATION_MS)

    return () => clearTimeout(timer)
  }, [])

  // Firestore 실시간 구독 (정렬 변경 시 재구독)
  useEffect(() => {
    // 정렬이 변경되면 기존 데이터 및 로딩 상태 초기화
    setPostits([])
    setLastDoc(null)
    setHasMore(true)
    setIsLoadingMore(false)

    const unsubscribe = subscribeToPostits((firestorePostits) => {
      setPostits(firestorePostits)
    }, sortBy, 20)

    return () => unsubscribe()
  }, [sortBy])

  // ESC 키로 모달/폼 닫기
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedPostit) {
          setSelectedPostit(null)
        } else if (isFormOpen) {
          setIsFormOpen(false)
        }
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [selectedPostit, isFormOpen])

  // 무한 스크롤 핸들러 (useCallback으로 메모이제이션)
  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return

    setIsLoadingMore(true)
    try {
      const { postits: newPostits, lastDoc: newLastDoc } = await loadMorePostits(
        lastDoc,
        sortBy,
        20
      )

      if (newPostits.length === 0) {
        setHasMore(false)
      } else {
        setPostits((prev) => [...prev, ...newPostits])
        setLastDoc(newLastDoc)
      }
    } catch (error) {
      console.error('Failed to load more postits:', error)
      toast.error(t.alerts.loadFailed)
    } finally {
      setIsLoadingMore(false)
    }
  }, [isLoadingMore, hasMore, lastDoc, sortBy, t.alerts.loadFailed])

  // 스크롤 이벤트 감지
  useEffect(() => {
    const handleScroll = () => {
      if (step !== 'sky') return

      const scrollTop = window.pageYOffset || document.documentElement.scrollTop
      const scrollHeight = document.documentElement.scrollHeight
      const clientHeight = document.documentElement.clientHeight

      // 스크롤이 80% 이상 내려갔을 때 다음 페이지 로드
      if (scrollTop + clientHeight >= scrollHeight * 0.8) {
        handleLoadMore()
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [step, handleLoadMore])

  const calculateNextPosition = (): { x: number; y: number } => {
    const index = postits.length
    const screenWidth = window.innerWidth

    // 포스트잇 크기와 간격
    const postitWidth = 150
    const spacingX = screenWidth < 768 ? 30 : 50 // 고정된 가로 간격
    const spacingY = 220 // 고정된 세로 간격
    const marginX = screenWidth < 768 ? 20 : 50
    const marginY = screenWidth < 768 ? 60 : 80

    // 화면 너비에 따라 동적으로 열 개수 계산
    // 마지막 포스트잇 뒤에는 간격이 필요 없으므로: availableWidth >= n * postitWidth + (n-1) * spacingX
    const availableWidth = screenWidth - marginX * 2
    const columns = Math.max(2, Math.floor((availableWidth + spacingX) / (postitWidth + spacingX)))

    const row = Math.floor(index / columns)
    const col = index % columns

    // 왼쪽부터 오른쪽으로, 위에서 아래로 배치
    const x = marginX + col * (postitWidth + spacingX)
    const y = marginY + row * spacingY

    return { x, y }
  }

  const handlePostitSubmit = async (text: string, color: string, nickname?: string) => {
    try {
      const newPostit = {
        text,
        color,
        position: calculateNextPosition(),
        createdAt: new Date(),
        likes: 0,
        comments: [],
        nickname: nickname || getUserNickname(language || 'ko') // 사용자 지정 닉네임 또는 랜덤 닉네임
      }

      // Firestore에 추가 (실시간 구독으로 자동 업데이트됨)
      await addPostit(newPostit)

      // 폼 닫기
      setIsFormOpen(false)

      // 성공 알림
      toast.success(t.alerts.postSuccess || '포스트잇이 하늘로 날아갔습니다! ✨')
    } catch (error) {
      console.error('Failed to add postit:', error)
      toast.error(t.alerts.postFailed)
    }
  }

  const handlePostitClick = (postit: Postit) => {
    setSelectedPostit(postit)
  }

  const handleSearch = (query: string, type: SearchType) => {
    setSearchQuery(query)
    setSearchType(type)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setSearchType('all')
  }

  // 색상 필터 값 매핑 (FilterSort 색상명 → PostitForm hex 값)
  const COLOR_FILTER_MAP: Record<ColorFilter, string | null> = {
    all: null,
    yellow: '#FFF9C4',
    pink: '#F8BBD0',
    skyblue: '#B3E5FC',
    lightgreen: '#B2DFDB',
    lavender: '#E1BEE7',
  }

  // 검색어 및 색상 필터로 포스트잇 필터링 (useMemo로 불필요한 재계산 방지)
  const filteredPostits = useMemo(() => postits.filter((postit) => {
    // 색상 필터 적용
    const targetColor = COLOR_FILTER_MAP[colorFilter]
    if (targetColor && postit.color !== targetColor) return false

    // 검색어 필터 적용
    if (!searchQuery) return true
    const queryLower = searchQuery.toLowerCase()
    if (searchType === 'all') {
      return (
        postit.text.toLowerCase().includes(queryLower) ||
        (postit.nickname != null && postit.nickname.toLowerCase().includes(queryLower))
      )
    } else if (searchType === 'content') {
      return postit.text.toLowerCase().includes(queryLower)
    } else {
      return postit.nickname != null && postit.nickname.toLowerCase().includes(queryLower)
    }
  }), [postits, colorFilter, searchQuery, searchType])

  const isPostitLiked = (postitId: string): boolean => {
    const likedPosts = safeParseLocalStorage('nabi_liked_posts')
    return likedPosts.includes(postitId)
  }

  const handleLike = async (postitId: string) => {
    try {
      // localStorage에서 좋아요 누른 포스트 목록 확인
      const likedPosts = safeParseLocalStorage('nabi_liked_posts')

      const postit = postits.find((p) => p.id === postitId)
      if (!postit) return

      const isCurrentlyLiked = likedPosts.includes(postitId)

      if (isCurrentlyLiked) {
        // 이미 좋아요를 눌렀으면 좋아요 취소
        await toggleLike(postitId, -1)

        // localStorage에서 제거 (불변 업데이트)
        const updatedLikedPosts = likedPosts.filter((id) => id !== postitId)
        localStorage.setItem('nabi_liked_posts', JSON.stringify(updatedLikedPosts))

        // 선택된 포스트잇도 즉시 업데이트
        if (selectedPostit && selectedPostit.id === postitId) {
          setSelectedPostit({ ...selectedPostit, likes: Math.max(0, selectedPostit.likes - 1) })
        }
      } else {
        // 좋아요 추가
        await toggleLike(postitId, 1)

        // localStorage에 좋아요 기록 추가 (불변 업데이트)
        const updatedLikedPosts = [...likedPosts, postitId]
        localStorage.setItem('nabi_liked_posts', JSON.stringify(updatedLikedPosts))

        // 선택된 포스트잇도 즉시 업데이트
        if (selectedPostit && selectedPostit.id === postitId) {
          setSelectedPostit({ ...selectedPostit, likes: selectedPostit.likes + 1 })
        }
      }
    } catch (error) {
      console.error('Failed to toggle like:', error)
      toast.error(t.alerts.likeFailed)
    }
  }

  const handleAddComment = async (postitId: string, commentText: string) => {
    try {
      const newComment: Comment = {
        id: `comment-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        text: commentText,
        createdAt: new Date()
      }

      // arrayUnion으로 원자적으로 추가 (동시 작성 시 덮어쓰기 방지)
      await addComment(postitId, newComment)

      // 선택된 포스트잇도 즉시 업데이트 (UX 향상)
      if (selectedPostit && selectedPostit.id === postitId) {
        setSelectedPostit({
          ...selectedPostit,
          comments: [...selectedPostit.comments, newComment]
        })
      }
    } catch (error) {
      console.error('Failed to add comment:', error)
      toast.error(t.alerts.commentFailed)
    }
  }

  const handleReport = async (postitId: string) => {
    try {
      // 이미 신고한 포스트인지 확인
      const reportedPosts = safeParseLocalStorage('nabi_reported_posts')

      if (reportedPosts.includes(postitId)) {
        toast.info(t.alerts.reportAlready)
        return
      }

      // 신고 처리
      await reportPostit(postitId)

      // localStorage에 신고 기록 추가 (불변 업데이트)
      const updatedReportedPosts = [...reportedPosts, postitId]
      localStorage.setItem('nabi_reported_posts', JSON.stringify(updatedReportedPosts))

      toast.success(t.alerts.reportSuccess)
    } catch (error) {
      console.error('Failed to report postit:', error)
      toast.error(t.alerts.reportFailed)
    }
  }

  // 로딩 화면
  if (step === 'loading') {
    return (
      <>
        <SEO />
        <Loading message={t.loading.butterfly} />
      </>
    )
  }

  // 관리자 화면
  if (step === 'admin') {
    return (
      <>
        <SEO />
        <Suspense fallback={<Loading message={t.loading.general} />}>
          <Admin onBack={() => setStep('home')} />
        </Suspense>
      </>
    )
  }

  // 홈 화면
  if (step === 'home') {
    return (
      <>
        <SEO />
        <Suspense fallback={<Loading message={t.loading.butterfly} />}>
          <Home
            onWriteClick={() => {
              setStep('sky')
              setIsFormOpen(true)
            }}
            onSkyClick={() => setStep('sky')}
          />
        </Suspense>
      </>
    )
  }

  // 하늘 화면
  return (
    <div className="app">
      <SEO />
      {/* 검색바 */}
      <Suspense fallback={<div></div>}>
        <SearchBar onSearch={handleSearch} onClear={handleClearSearch} />
      </Suspense>

      {/* 정렬 및 색상 필터 */}
      <FilterSort
        sortBy={sortBy}
        colorFilter={colorFilter}
        onSortChange={setSortBy}
        onColorFilterChange={setColorFilter}
      />

      {/* 검색 결과 없음 메시지 */}
      {(searchQuery || colorFilter !== 'all') && filteredPostits.length === 0 && postits.length > 0 && (
        <div className="no-results-message">
          <p>{t.search?.noResults || '검색 결과가 없습니다'}</p>
        </div>
      )}

      <Suspense fallback={<Loading message={t.loading.sky} />}>
        <Sky postits={filteredPostits} onPostitClick={handlePostitClick} />
      </Suspense>

      {/* 홈으로 돌아가기 버튼 */}
      <button className="btn-home" onClick={() => setStep('home')}>
        {t.buttons.home}
      </button>

      {/* 작성하기 버튼 */}
      {!isFormOpen && (
        <button className="btn-write-toggle" onClick={() => setIsFormOpen(true)}>
          {t.buttons.write}
        </button>
      )}

      {/* 포스트잇 작성 폼 */}
      {isFormOpen && (
        <div className="form-overlay" onClick={() => setIsFormOpen(false)}>
          <div className="form-wrapper" onClick={(e) => e.stopPropagation()}>
            <button className="form-close" onClick={() => setIsFormOpen(false)}>
              ✕
            </button>
            <Suspense fallback={<div>{t.loading.general}</div>}>
              <PostitForm onSubmit={handlePostitSubmit} />
            </Suspense>
          </div>
        </div>
      )}

      {selectedPostit && (
        <Suspense fallback={<div>{t.loading.general}</div>}>
          <PostitModal
            postit={selectedPostit}
            onClose={() => setSelectedPostit(null)}
            onLike={handleLike}
            onAddComment={handleAddComment}
            onReport={handleReport}
            isLiked={isPostitLiked(selectedPostit.id)}
          />
        </Suspense>
      )}

      {/* 무한 스크롤 로딩 인디케이터 */}
      {isLoadingMore && (
        <div className="loading-more">
          <div className="loading-spinner"></div>
          <p>{t.scroll.loadingMore}</p>
        </div>
      )}

      {/* 더 이상 포스트잇이 없을 때 */}
      {!hasMore && postits.length > 0 && (
        <div className="no-more-posts">
          <p>{t.scroll.noMore}</p>
        </div>
      )}
    </div>
  )
}

export default App
