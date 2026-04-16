// 댓글 데이터 타입
export interface Comment {
  id: string
  text: string
  createdAt: Date
}

// 포스트잇 데이터 타입
export interface Postit {
  id: string
  text: string
  color: string
  position: {
    x: number
    y: number
  }
  createdAt: Date
  likes: number
  comments: Comment[]
  nickname?: string // 익명 닉네임 (선택사항)
  reportCount?: number // 신고 횟수 (선택사항)
}

// 포스트잇 폼 데이터
export interface PostitFormData {
  text: string
  color: string
}
