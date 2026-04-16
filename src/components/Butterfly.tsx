import { CSSProperties } from 'react'
import './Butterfly.css'

// CSS 커스텀 변수를 포함하는 확장 스타일 타입
type ButterflyStyle = CSSProperties & { '--duration': string }

interface ButterflyProps {
  delay?: number
  duration?: number
  yPosition?: string
  color1?: string
  color2?: string
}

function Butterfly({
  delay = 0,
  duration = 7,
  yPosition = '50%',
  color1 = '#ff69b4',
  color2 = '#ff1493'
}: ButterflyProps) {
  return (
    <div
      className="butterfly-container"
      style={{
        '--duration': `${duration}s`,
        animationDelay: `${delay}s`,
        top: yPosition
      } as ButterflyStyle}
    >
      <div className="butterfly">
        <svg viewBox="0 0 100 100">
          {/* 왼쪽 날개 */}
          <path
            className="butterfly__wing wing-left"
            style={{ fill: color1 }}
            d="M50 50 C 20 0, 0 20, 10 50 C 0 80, 20 100, 50 50"
          />
          {/* 오른쪽 날개 */}
          <path
            className="butterfly__wing wing-right"
            style={{ fill: color2 }}
            d="M50 50 C 80 0, 100 20, 90 50 C 100 80, 80 100, 50 50"
          />
          {/* 몸통 */}
          <ellipse className="butterfly__body" cx="50" cy="50" rx="3" ry="15" />
          <circle className="butterfly__body" cx="50" cy="35" r="4" />
        </svg>
      </div>
    </div>
  )
}

export default Butterfly
