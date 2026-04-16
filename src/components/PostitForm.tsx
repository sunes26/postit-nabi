import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '../hooks/useTranslation'
import './PostitForm.css'

interface PostitFormProps {
  onSubmit?: (text: string, color: string, nickname?: string) => void
}

const POSTIT_COLORS = [
  { name: '노랑', value: '#FFF9C4' },
  { name: '핑크', value: '#F8BBD0' },
  { name: '하늘', value: '#B3E5FC' },
  { name: '민트', value: '#B2DFDB' },
  { name: '보라', value: '#E1BEE7' },
]

function PostitForm({ onSubmit }: PostitFormProps) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [selectedColor, setSelectedColor] = useState(POSTIT_COLORS[0].value)
  const [nickname, setNickname] = useState('')
  const maxLength = 200
  const nicknameMaxLength = 20

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (text.trim()) {
      onSubmit?.(text, selectedColor, nickname.trim() || undefined)
      setText('')
      setNickname('')
    }
  }

  return (
    <motion.div
      className="postit-form-container"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        className="postit-paper"
        style={{ backgroundColor: selectedColor }}
      >
        <h2 className="postit-title">{t.form.title}</h2>

        <form onSubmit={handleSubmit}>
          <textarea
            className="postit-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.form.placeholder}
            maxLength={maxLength}
          />

          <div className="nickname-input-wrapper">
            <label htmlFor="nickname-input" className="nickname-label">
              {t.form.nicknameLabel}
            </label>
            <input
              id="nickname-input"
              type="text"
              className="nickname-input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={t.form.nicknamePlaceholder}
              maxLength={nicknameMaxLength}
            />
            <span className="nickname-char-count">
              {nickname.length} / {nicknameMaxLength}
            </span>
          </div>

          <div className="postit-footer">
            <div className="color-picker">
              {POSTIT_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  className={`color-btn ${
                    selectedColor === color.value ? 'active' : ''
                  }`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => setSelectedColor(color.value)}
                  title={color.name}
                  aria-label={`${color.name} 색상 선택`}
                  aria-pressed={selectedColor === color.value}
                />
              ))}
            </div>

            <div className="postit-actions">
              <span className="char-count">
                {text.length} / {maxLength}
              </span>
              <motion.button
                type="submit"
                className="fly-btn"
                disabled={!text.trim()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {t.buttons.submit}
              </motion.button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  )
}

export default PostitForm
