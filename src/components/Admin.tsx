import { useState, useEffect } from 'react'
import { Postit } from '../types'
import { subscribeToPostits, deletePostitAdmin, resetReportCount } from '../services/firestore'
import { useToast } from '../contexts/ToastContext'
import './Admin.css'

interface AdminProps {
  onBack: () => void
}

const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_DURATION_MS = 15 * 60 * 1000 // 15분

function Admin({ onBack }: AdminProps) {
  const toast = useToast()
  const [postits, setPostits] = useState<Postit[]>([])
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [minReports, setMinReports] = useState(1) // 최소 신고 수 필터
  // 잠금 상태를 localStorage에서 초기화 (새로고침 후에도 유지)
  const [loginAttempts, setLoginAttempts] = useState<number>(() => {
    const stored = localStorage.getItem('admin_login_attempts')
    return stored ? parseInt(stored, 10) : 0
  })
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(() => {
    const stored = localStorage.getItem('admin_lockout_until')
    const value = stored ? parseInt(stored, 10) : null
    // 만료된 잠금은 무시
    return value && value > Date.now() ? value : null
  })

  // 관리자 비밀번호는 반드시 환경 변수로 설정해야 합니다
  const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD
  if (!ADMIN_PASSWORD) {
    throw new Error('VITE_ADMIN_PASSWORD 환경 변수가 설정되지 않았습니다.')
  }

  // 인증
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()

    // 잠금 상태 확인
    if (lockoutUntil && Date.now() < lockoutUntil) {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 60000)
      toast.error(`너무 많은 시도입니다. ${remaining}분 후에 다시 시도하세요.`)
      return
    }

    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true)
      setLoginAttempts(0)
      setLockoutUntil(null)
      localStorage.removeItem('admin_login_attempts')
      localStorage.removeItem('admin_lockout_until')
      toast.success('관리자 로그인 성공')
    } else {
      const newAttempts = loginAttempts + 1

      if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_DURATION_MS
        setLockoutUntil(until)
        setLoginAttempts(0)
        localStorage.setItem('admin_lockout_until', String(until))
        localStorage.setItem('admin_login_attempts', '0')
        toast.error('로그인 시도 횟수 초과. 15분 후 다시 시도하세요.')
      } else {
        setLoginAttempts(newAttempts)
        localStorage.setItem('admin_login_attempts', String(newAttempts))
        toast.error(`비밀번호가 올바르지 않습니다. (${newAttempts}/${MAX_LOGIN_ATTEMPTS})`)
      }
      setPassword('')
    }
  }

  // 포스트잇 구독
  useEffect(() => {
    if (!isAuthenticated) return

    const unsubscribe = subscribeToPostits((firestorePostits) => {
      setPostits(firestorePostits)
    }, 'latest', 100) // 최근 100개

    return () => unsubscribe()
  }, [isAuthenticated])

  // 신고된 포스트잇만 필터링
  const reportedPostits = postits.filter(
    (p) => (p.reportCount || 0) >= minReports
  ).sort((a, b) => (b.reportCount || 0) - (a.reportCount || 0)) // 신고 많은 순

  // 포스트잇 삭제
  const handleDelete = async (id: string) => {
    if (!confirm('정말 이 포스트잇을 삭제하시겠습니까?')) return

    try {
      await deletePostitAdmin(id)
      toast.success('포스트잇이 삭제되었습니다')
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('삭제에 실패했습니다')
    }
  }

  // 신고 카운트 리셋 (신고 무시)
  const handleReset = async (id: string) => {
    if (!confirm('이 포스트잇의 신고를 무시하시겠습니까?')) return

    try {
      await resetReportCount(id)
      toast.success('신고가 초기화되었습니다')
    } catch (error) {
      console.error('Reset error:', error)
      toast.error('초기화에 실패했습니다')
    }
  }

  // 날짜 포맷
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('ko-KR')
  }

  // 로그인 화면
  if (!isAuthenticated) {
    return (
      <div className="admin-login">
        <div className="admin-login-box">
          <h1>🔒 관리자 로그인</h1>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              placeholder="관리자 비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-password-input"
              autoFocus
            />
            <button type="submit" className="admin-login-btn">
              로그인
            </button>
          </form>
          <button onClick={onBack} className="admin-back-btn">
            ← 돌아가기
          </button>
        </div>
      </div>
    )
  }

  // 관리자 대시보드
  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>🛡️ 관리자 대시보드</h1>
        <button onClick={onBack} className="admin-back-btn">
          ← 돌아가기
        </button>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <h3>전체 포스트잇</h3>
          <p className="stat-number">{postits.length}</p>
        </div>
        <div className="stat-card alert">
          <h3>신고된 포스트잇</h3>
          <p className="stat-number">{reportedPostits.length}</p>
        </div>
      </div>

      <div className="admin-filter">
        <label>
          최소 신고 수:
          <select value={minReports} onChange={(e) => setMinReports(Number(e.target.value))}>
            <option value={1}>1회 이상</option>
            <option value={3}>3회 이상</option>
            <option value={5}>5회 이상</option>
            <option value={10}>10회 이상</option>
          </select>
        </label>
      </div>

      <div className="admin-content">
        {reportedPostits.length === 0 ? (
          <div className="no-reports">
            <p>✅ 신고된 포스트잇이 없습니다</p>
          </div>
        ) : (
          <div className="reported-list">
            {reportedPostits.map((postit) => (
              <div key={postit.id} className="reported-item">
                <div className="reported-header">
                  <span className="report-count">
                    🚨 신고 {postit.reportCount || 0}회
                  </span>
                  <span className="post-date">{formatDate(postit.createdAt)}</span>
                </div>

                <div className="reported-postit" style={{ backgroundColor: postit.color }}>
                  <p className="postit-text">{postit.text}</p>
                  {postit.nickname && (
                    <p className="postit-nickname">작성자: {postit.nickname}</p>
                  )}
                </div>

                <div className="reported-meta">
                  <span>❤️ {postit.likes}</span>
                  <span>💬 {postit.comments.length}</span>
                </div>

                <div className="reported-actions">
                  <button
                    onClick={() => handleDelete(postit.id)}
                    className="btn-delete"
                  >
                    🗑️ 삭제
                  </button>
                  <button
                    onClick={() => handleReset(postit.id)}
                    className="btn-reset"
                  >
                    ✓ 신고 무시
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Admin
