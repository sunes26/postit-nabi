import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Postit } from '../types'
import { useTranslation } from '../hooks/useTranslation'
import { sharePostit, getSNSShareUrl } from '../utils/share'
import { trackShare } from '../utils/analytics'
import './PostitModal.css'

interface PostitModalProps {
  postit: Postit
  onClose: () => void
  onLike: (postitId: string) => void
  onAddComment: (postitId: string, commentText: string) => void
  onReport: (postitId: string) => void
  isLiked: boolean
}

function PostitModal({ postit, onClose, onLike, onAddComment, onReport, isLiked }: PostitModalProps) {
  const { t } = useTranslation()
  const [commentText, setCommentText] = useState('')
  const [showShareMenu, setShowShareMenu] = useState(false)
  const commentsEndRef = useRef<HTMLDivElement>(null)
  const isFirstRender = useRef(true)

  // 댓글이 새로 추가될 때만 하단으로 스크롤 (초기 렌더 제외)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [postit.comments.length])

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (commentText.trim()) {
      onAddComment(postit.id, commentText)
      setCommentText('')
    }
  }

  const handleShare = async () => {
    const success = await sharePostit(postit.text)
    if (success) {
      trackShare('native')
      setShowShareMenu(false)
    }
  }

  const handleSNSShare = (platform: string) => {
    const shareUrl = window.location.href
    const shareText = postit.text.length > 100 ? `${postit.text.substring(0, 100)}...` : postit.text
    const url = getSNSShareUrl(platform, shareText, shareUrl)

    if (url) {
      window.open(url, '_blank', 'width=600,height=400')
      trackShare(platform)
    }
    setShowShareMenu(false)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      trackShare('link')
      setShowShareMenu(false)
      // 복사 완료 알림은 ToastContext를 통해 처리 가능
    } catch (error) {
      console.error('Failed to copy link:', error)
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return t.time.justNow
    if (minutes < 60) return `${minutes}${t.time.minutesAgo}`
    if (hours < 24) return `${hours}${t.time.hoursAgo}`
    return `${days}${t.time.daysAgo}`
  }

  return (
    <AnimatePresence>
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-content"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* 포스트잇 확대 */}
          <div className="modal-postit" style={{ backgroundColor: postit.color }}>
            <button className="modal-close" onClick={onClose} aria-label={t.buttons.close}>×</button>

            <div className="modal-postit-text">{postit.text}</div>

            <div className="modal-postit-footer">
              {postit.nickname && (
                <span className="modal-nickname">{postit.nickname}</span>
              )}
              <span className="modal-date">{formatDate(postit.createdAt)}</span>
            </div>
          </div>

          {/* 공감 섹션 */}
          <div className="modal-actions">
            <button
              className={`like-button ${isLiked ? 'liked' : ''}`}
              onClick={() => onLike(postit.id)}
              aria-pressed={isLiked}
              aria-label={isLiked ? '좋아요 취소' : '좋아요'}
            >
              <span className="heart-icon">❤️</span>
              <span className="like-count">{postit.likes}</span>
            </button>
            <button
              className="report-button"
              onClick={() => onReport(postit.id)}
              title={t.buttons?.report || '신고'}
              aria-label={t.buttons?.report || '신고'}
            >
              🚨 {t.buttons?.report || '신고'}
            </button>
            <div className="share-container" style={{ position: 'relative' }}>
              <button
                className="share-button"
                onClick={() => setShowShareMenu(!showShareMenu)}
                title={t.buttons?.share || '공유'}
              >
                📤 {t.buttons?.share || '공유'}
              </button>
              {showShareMenu && (
                <div className="share-menu">
                  <button onClick={handleShare} className="share-menu-item">
                    📱 {t.share?.native || '기본 공유'}
                  </button>
                  <button onClick={() => handleSNSShare('twitter')} className="share-menu-item">
                    🐦 {t.share?.twitter || 'Twitter'}
                  </button>
                  <button onClick={() => handleSNSShare('facebook')} className="share-menu-item">
                    📘 {t.share?.facebook || 'Facebook'}
                  </button>
                  <button onClick={handleCopyLink} className="share-menu-item">
                    🔗 {t.share?.copyLink || '링크 복사'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 댓글 섹션 */}
          <div className="modal-comments">
            <h3 className="comments-title">{t.modal.commentsTitle} {postit.comments.length}</h3>

            <div className="comments-list">
              {postit.comments.length === 0 ? (
                <p className="no-comments">{t.modal.noComments}</p>
              ) : (
                postit.comments.map((comment) => (
                  <div key={comment.id} className="comment-item">
                    <p className="comment-text">{comment.text}</p>
                    <span className="comment-date">{formatDate(comment.createdAt)}</span>
                  </div>
                ))
              )}
              <div ref={commentsEndRef} />
            </div>

            <form className="comment-form" onSubmit={handleSubmitComment}>
              <input
                type="text"
                className="comment-input"
                placeholder={t.modal.commentPlaceholder}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={200}
              />
              <button
                type="submit"
                className="comment-submit"
                disabled={!commentText.trim()}
              >
                {t.modal.commentSubmit}
              </button>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default PostitModal
