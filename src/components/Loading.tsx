import './Loading.css'

interface LoadingProps {
  message?: string
}

function Loading({ message = '로딩 중...' }: LoadingProps) {
  return (
    <div className="loading-overlay">
      <div className="loading-content">
        <div className="spinner">
          <div className="postit-spin"></div>
          <div className="postit-spin"></div>
          <div className="postit-spin"></div>
        </div>
        <p className="loading-message">{message}</p>
      </div>
    </div>
  )
}

export default Loading
