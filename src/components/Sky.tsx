import { useState, useEffect, useMemo } from 'react'
import FloatingPostit from './FloatingPostit'
import { Postit } from '../types'
import './Sky.css'

interface SkyProps {
  postits?: Postit[]
  onPostitClick: (postit: Postit) => void
}

function Sky({ postits = [], onPostitClick }: SkyProps) {
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'day' | 'evening' | 'night'>('day')

  useEffect(() => {
    const updateTimeOfDay = () => {
      const hour = new Date().getHours()

      if (hour >= 6 && hour < 10) {
        setTimeOfDay('morning') // 아침: 6시~10시
      } else if (hour >= 10 && hour < 17) {
        setTimeOfDay('day') // 낮: 10시~17시
      } else if (hour >= 17 && hour < 20) {
        setTimeOfDay('evening') // 저녁: 17시~20시
      } else {
        setTimeOfDay('night') // 밤: 20시~6시
      }
    }

    updateTimeOfDay()

    // 1분마다 시간 확인
    const interval = setInterval(updateTimeOfDay, 60000)

    return () => clearInterval(interval)
  }, [])

  // 별 위치를 useMemo로 고정 (렌더링마다 바뀌지 않도록)
  const starPositions = useMemo(() =>
    Array.from({ length: 50 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 3,
    })), [])

  return (
    <div className="sky-container">
      {/* 2D 하늘 배경 */}
      <div className={`sky-background ${timeOfDay}`}>
        {/* 별들 (밤에만 표시) */}
        {timeOfDay === 'night' && (
          <div className="stars">
            {starPositions.map((pos, i) => (
              <div
                key={i}
                className="star"
                style={{
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  animationDelay: `${pos.delay}s`,
                }}
              ></div>
            ))}
          </div>
        )}

        {/* 구름들 */}
        <div className="cloud cloud-1"></div>
        <div className="cloud cloud-2"></div>
        <div className="cloud cloud-3"></div>
      </div>

      {/* 하늘에 떠있는 포스트잇들 */}
      {postits.map((postit, index) => (
        <FloatingPostit
          key={postit.id}
          postit={postit}
          index={index}
          onClick={() => onPostitClick(postit)}
        />
      ))}
    </div>
  )
}

export default Sky
