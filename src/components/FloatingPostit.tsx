import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Postit } from '../types'
import './FloatingPostit.css'

interface FloatingPostitProps {
  postit: Postit
  index: number
  onClick: () => void
}

function FloatingPostit({ postit, index, onClick }: FloatingPostitProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const calculatePosition = () => {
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

  useEffect(() => {
    // 초기 위치 계산
    setPosition(calculatePosition())

    // 윈도우 리사이즈 시 위치 재계산
    const handleResize = () => {
      setPosition(calculatePosition())
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [index])

  return (
    <motion.div
      className="floating-postit"
      style={{
        backgroundColor: postit.color,
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      initial={{
        opacity: 0,
        y: -100,
        rotate: -15,
        scale: 0.8
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: 0,
        scale: 1
      }}
      transition={{
        duration: 0.8,
        type: "spring",
        damping: 15,
        stiffness: 100
      }}
      onClick={onClick}
    >
      <div className="floating-postit-content">{postit.text}</div>

      {/* 공감 및 댓글 표시 */}
      {(postit.likes > 0 || postit.comments.length > 0) && (
        <div className="floating-postit-stats">
          {postit.likes > 0 && <span>❤️ {postit.likes}</span>}
          {postit.comments.length > 0 && <span>💬 {postit.comments.length}</span>}
        </div>
      )}
    </motion.div>
  )
}

export default FloatingPostit
