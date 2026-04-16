// 익명 닉네임 생성 유틸리티

const adjectives = [
  '하늘색', '분홍색', '노란색', '보라색', '민트색',
  '파란색', '주황색', '초록색', '흰색', '검은색',
  '밝은', '어두운', '빛나는', '조용한', '활발한',
  '따뜻한', '차가운', '부드러운', '강한', '작은',
  '큰', '날렵한', '귀여운', '예쁜', '멋진'
]

const nouns = [
  '나비', '새', '구름', '별', '달',
  '꽃', '나무', '바람', '물결', '눈송이',
  '햇살', '무지개', '이슬', '폭풍', '안개',
  '하늘', '산', '바다', '강', '호수'
]

const englishAdjectives = [
  'Sky Blue', 'Pink', 'Yellow', 'Purple', 'Mint',
  'Blue', 'Orange', 'Green', 'White', 'Black',
  'Bright', 'Dark', 'Shining', 'Quiet', 'Lively',
  'Warm', 'Cool', 'Soft', 'Strong', 'Small',
  'Big', 'Swift', 'Cute', 'Pretty', 'Cool'
]

const englishNouns = [
  'Butterfly', 'Bird', 'Cloud', 'Star', 'Moon',
  'Flower', 'Tree', 'Wind', 'Wave', 'Snowflake',
  'Sunlight', 'Rainbow', 'Dew', 'Storm', 'Mist',
  'Sky', 'Mountain', 'Sea', 'River', 'Lake'
]

// 랜덤 닉네임 생성
export const generateNickname = (language: 'ko' | 'en' = 'ko'): string => {
  const adjs = language === 'ko' ? adjectives : englishAdjectives
  const ns = language === 'ko' ? nouns : englishNouns

  const randomAdj = adjs[Math.floor(Math.random() * adjs.length)]
  const randomNoun = ns[Math.floor(Math.random() * ns.length)]

  return language === 'ko'
    ? `${randomAdj} ${randomNoun}`
    : `${randomAdj} ${randomNoun}`
}

// 사용자별 고유 닉네임 생성 및 저장
export const getUserNickname = (language: 'ko' | 'en' = 'ko'): string => {
  const storageKey = 'nabi_user_nickname'

  // 이미 저장된 닉네임 확인
  const savedNickname = localStorage.getItem(storageKey)
  if (savedNickname) {
    return savedNickname
  }

  // 새 닉네임 생성 및 저장
  const newNickname = generateNickname(language)
  localStorage.setItem(storageKey, newNickname)

  return newNickname
}

// 닉네임 재생성
export const regenerateNickname = (language: 'ko' | 'en' = 'ko'): string => {
  const storageKey = 'nabi_user_nickname'
  const newNickname = generateNickname(language)
  localStorage.setItem(storageKey, newNickname)
  return newNickname
}
