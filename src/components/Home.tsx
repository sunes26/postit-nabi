import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { getStatistics, Statistics } from '../services/firestore'
import { useTranslation } from '../hooks/useTranslation'
import Butterfly from './Butterfly'
import './Home.css'

interface HomeProps {
  onWriteClick: () => void
  onSkyClick: () => void
}

function Home({ onWriteClick, onSkyClick }: HomeProps) {
  const { t } = useTranslation()
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'day' | 'evening' | 'night'>('day')
  const [stats, setStats] = useState<Statistics>({ totalPosts: 0, todayPosts: 0, totalLikes: 0 })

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

  // 통계 데이터 가져오기
  useEffect(() => {
    const fetchStats = async () => {
      const statistics = await getStatistics()
      setStats(statistics)
    }

    fetchStats()

    // 5분마다 통계 업데이트 (Firestore 읽기 비용 절감)
    const STATS_REFRESH_INTERVAL_MS = 5 * 60 * 1000
    const interval = setInterval(fetchStats, STATS_REFRESH_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [])

  // 별 위치를 useMemo로 고정 (렌더링마다 바뀌지 않도록)
  const starPositions = useMemo(() =>
    Array.from({ length: 30 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 3,
    })), [])

  return (
    <div className={`home-container ${timeOfDay}`}>
      {/* 별 애니메이션 (밤에만) */}
      {timeOfDay === 'night' && (
        <div className="stars-home">
          {starPositions.map((pos, i) => (
            <div
              key={i}
              className="star-home"
              style={{
                left: `${pos.left}%`,
                top: `${pos.top}%`,
                animationDelay: `${pos.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* 구름 애니메이션 (낮/아침/저녁) */}
      {timeOfDay !== 'night' && (
        <div className="clouds-home">
          <div className="cloud-home cloud-home-1" />
          <div className="cloud-home cloud-home-2" />
          <div className="cloud-home cloud-home-3" />
        </div>
      )}

      {/* 나비 애니메이션 */}
      <div className="butterflies">
        <Butterfly delay={0} duration={18} yPosition="20%" color1="#ff69b4" color2="#ff1493" />
        <Butterfly delay={5} duration={22} yPosition="40%" color1="#ffd700" color2="#ff8c00" />
        <Butterfly delay={10} duration={20} yPosition="60%" color1="#98d8e8" color2="#87CEEB" />
        <Butterfly delay={15} duration={25} yPosition="30%" color1="#c8a2c8" color2="#b19cd9" />
        <Butterfly delay={8} duration={19} yPosition="70%" color1="#ffb6c1" color2="#ff69b4" />
      </div>

      <div className="home-content">
        <motion.div
          className="home-icon"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, type: 'spring' }}
        >
          <svg
            width="120"
            height="120"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="paper-plane-icon"
          >
            <path d="M22 2L11 13"></path>
            <path d="M22 2L15 22L11 13L2 9L22 2Z"></path>
          </svg>
        </motion.div>

        <motion.h1
          className="home-title"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {t.home.title}
        </motion.h1>

        <motion.p
          className="home-subtitle"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          "{t.home.subtitle}"
        </motion.p>

        {/* 통계 섹션 */}
        <motion.div
          className="stats-section"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <div className="stats-title">{t.home.statsTitle}</div>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{stats.totalPosts.toLocaleString()}</div>
              <div className="stat-label">{t.home.totalPosts}</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.todayPosts.toLocaleString()}</div>
              <div className="stat-label">{t.home.todayPosts}</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{stats.totalLikes.toLocaleString()}</div>
              <div className="stat-label">{t.home.totalLikes}</div>
            </div>
          </div>
        </motion.div>

        {/* 사용 가이드 섹션 */}
        <motion.div
          className="guide-section"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <div className="guide-title">{t.home.guideTitle}</div>
          <div className="guide-steps">
            <div className="guide-step">
              <span className="step-number">1</span>
              <span className="step-text">{t.home.guideStep1}</span>
            </div>
            <div className="guide-step">
              <span className="step-number">2</span>
              <span className="step-text">{t.home.guideStep2}</span>
            </div>
            <div className="guide-step">
              <span className="step-number">3</span>
              <span className="step-text">{t.home.guideStep3}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="home-buttons"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <button className="btn-write" onClick={onWriteClick}>
            {t.home.btnWrite}
          </button>
          <button className="btn-sky" onClick={onSkyClick}>
            {t.home.btnSky}
          </button>
        </motion.div>
      </div>
    </div>
  )
}

export default Home
