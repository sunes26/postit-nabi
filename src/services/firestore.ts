import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentData,
  startAfter,
  getDocs,
  increment,
  arrayUnion
} from 'firebase/firestore'
import { db } from '../firebase'
import { Postit } from '../types'

const POSTITS_COLLECTION = 'postits'

export type SortOption = 'latest' | 'popular'

export interface Statistics {
  totalPosts: number
  todayPosts: number
  totalLikes: number
}

// Firestore에서 읽어오는 댓글 형식
interface FirestoreComment {
  id: string
  text: string
  createdAt: Timestamp | null
}

// Firestore 데이터를 Postit 타입으로 변환
const convertToPostit = (doc: QueryDocumentSnapshot<DocumentData>): Postit => {
  const data = doc.data()
  return {
    id: doc.id,
    text: data.text,
    color: data.color,
    position: data.position,
    createdAt: data.createdAt?.toDate() || new Date(),
    likes: data.likes || 0,
    comments: (data.comments || []).map((comment: FirestoreComment) => ({
      ...comment,
      createdAt: comment.createdAt?.toDate() || new Date()
    })),
    nickname: data.nickname || undefined,
    reportCount: data.reportCount || 0
  }
}

// Postit을 Firestore 형식으로 변환
const convertToFirestore = (postit: Omit<Postit, 'id'>) => {
  return {
    text: postit.text,
    color: postit.color,
    position: postit.position,
    createdAt: Timestamp.fromDate(postit.createdAt),
    likes: postit.likes,
    comments: postit.comments.map((comment) => ({
      ...comment,
      createdAt: Timestamp.fromDate(comment.createdAt)
    })),
    nickname: postit.nickname || null,
    reportCount: postit.reportCount || 0
  }
}

// 포스트잇 추가
export const addPostit = async (postit: Omit<Postit, 'id'>): Promise<string> => {
  try {
    const docRef = await addDoc(
      collection(db, POSTITS_COLLECTION),
      convertToFirestore(postit)
    )
    return docRef.id
  } catch (error) {
    console.error('Error adding postit:', error)
    throw error
  }
}

// 포스트잇 업데이트
export const updatePostit = async (
  id: string,
  updates: Partial<Omit<Postit, 'id'>>
): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, id)
    const firestoreUpdates: Record<string, unknown> = { ...updates }

    if (updates.createdAt) {
      firestoreUpdates.createdAt = Timestamp.fromDate(updates.createdAt)
    }

    if (updates.comments) {
      firestoreUpdates.comments = updates.comments.map((comment) => ({
        ...comment,
        createdAt: Timestamp.fromDate(comment.createdAt)
      }))
    }

    await updateDoc(postitRef, firestoreUpdates)
  } catch (error) {
    console.error('Error updating postit:', error)
    throw error
  }
}

// 포스트잇 삭제
export const deletePostit = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, POSTITS_COLLECTION, id))
  } catch (error) {
    console.error('Error deleting postit:', error)
    throw error
  }
}

// 포스트잇 실시간 구독
export const subscribeToPostits = (
  callback: (postits: Postit[]) => void,
  sortBy: SortOption = 'latest',
  maxLimit: number = 20
): (() => void) => {
  const orderByField = sortBy === 'latest' ? 'createdAt' : 'likes'
  const orderDirection = sortBy === 'latest' ? 'asc' : 'desc' // 최신순은 오래된 것부터, 인기순은 많은 것부터

  const q = query(
    collection(db, POSTITS_COLLECTION),
    orderBy(orderByField, orderDirection),
    limit(maxLimit)
  )

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const postits = snapshot.docs.map(convertToPostit)
      callback(postits)
    },
    (error) => {
      console.error('Error subscribing to postits:', error)
    }
  )

  return unsubscribe
}

// 무한 스크롤용 포스트잇 로드
export const loadMorePostits = async (
  lastDoc: QueryDocumentSnapshot<DocumentData> | null,
  sortBy: SortOption = 'latest',
  maxLimit: number = 20
): Promise<{ postits: Postit[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> => {
  try {
    const orderByField = sortBy === 'latest' ? 'createdAt' : 'likes'
    const orderDirection = sortBy === 'latest' ? 'asc' : 'desc' // 최신순은 오래된 것부터, 인기순은 많은 것부터

    let q = query(
      collection(db, POSTITS_COLLECTION),
      orderBy(orderByField, orderDirection),
      limit(maxLimit)
    )

    // lastDoc이 있으면 그 다음부터 로드
    if (lastDoc) {
      q = query(
        collection(db, POSTITS_COLLECTION),
        orderBy(orderByField, orderDirection),
        startAfter(lastDoc),
        limit(maxLimit)
      )
    }

    const snapshot = await getDocs(q)
    const postits = snapshot.docs.map(convertToPostit)
    const newLastDoc = snapshot.docs[snapshot.docs.length - 1] || null

    return { postits, lastDoc: newLastDoc }
  } catch (error) {
    console.error('Error loading more postits:', error)
    throw error
  }
}

// 통계 데이터 가져오기
export const getStatistics = async (): Promise<Statistics> => {
  try {
    // 전체 포스트 가져오기
    const allPostsQuery = query(collection(db, POSTITS_COLLECTION))
    const allPostsSnapshot = await getDocs(allPostsQuery)

    const totalPosts = allPostsSnapshot.size
    let totalLikes = 0
    let todayPosts = 0

    // 오늘 날짜 계산 (자정부터)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayTimestamp = Timestamp.fromDate(today)

    allPostsSnapshot.forEach((doc) => {
      const data = doc.data()

      // 총 좋아요 수 계산
      totalLikes += data.likes || 0

      // 오늘 작성된 포스트 계산
      if (data.createdAt && data.createdAt >= todayTimestamp) {
        todayPosts++
      }
    })

    return {
      totalPosts,
      todayPosts,
      totalLikes
    }
  } catch (error) {
    console.error('Error fetching statistics:', error)
    return {
      totalPosts: 0,
      todayPosts: 0,
      totalLikes: 0
    }
  }
}

// 댓글 추가 (arrayUnion으로 원자적 처리 - 동시 작성 시 덮어쓰기 방지)
export const addComment = async (
  postitId: string,
  comment: { id: string; text: string; createdAt: Date }
): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, postitId)
    await updateDoc(postitRef, {
      comments: arrayUnion({
        ...comment,
        createdAt: Timestamp.fromDate(comment.createdAt)
      })
    })
  } catch (error) {
    console.error('Error adding comment:', error)
    throw error
  }
}

// 좋아요 토글
export const toggleLike = async (id: string, delta: number): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, id)
    await updateDoc(postitRef, {
      likes: increment(delta)
    })
  } catch (error) {
    console.error('Error toggling like:', error)
    throw error
  }
}

// 포스트잇 신고
export const reportPostit = async (id: string): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, id)
    // reportCount 필드 1 증가 (없으면 0에서 1로)
    await updateDoc(postitRef, {
      reportCount: increment(1)
    })
  } catch (error) {
    console.error('Error reporting postit:', error)
    throw error
  }
}

// 관리자: 포스트잇 삭제
export const deletePostitAdmin = async (id: string): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, id)
    await deleteDoc(postitRef)
  } catch (error) {
    console.error('Error deleting postit:', error)
    throw error
  }
}

// 관리자: 신고 카운트 리셋
export const resetReportCount = async (id: string): Promise<void> => {
  try {
    const postitRef = doc(db, POSTITS_COLLECTION, id)
    await updateDoc(postitRef, {
      reportCount: 0
    })
  } catch (error) {
    console.error('Error resetting report count:', error)
    throw error
  }
}
