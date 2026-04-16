// 공유 기능 유틸리티

export const sharePostit = async (text: string): Promise<boolean> => {
  const shareData = {
    title: '나비 - 마음을 나누는 공간',
    text: text.length > 100 ? `${text.substring(0, 100)}...` : text,
    url: window.location.href,
  }

  try {
    // Web Share API 지원 확인
    if (navigator.share) {
      await navigator.share(shareData)
      return true
    } else {
      // Web Share API 미지원 시 클립보드에 복사
      await navigator.clipboard.writeText(
        `${shareData.text}\n\n${shareData.url}`
      )
      return true
    }
  } catch (error) {
    // 사용자가 공유를 취소한 경우 에러 무시
    if ((error as Error).name === 'AbortError') {
      return false
    }
    console.error('Share failed:', error)
    return false
  }
}

// SNS 공유 URL 생성
export const getSNSShareUrl = (platform: string, text: string, url: string): string => {
  const encodedText = encodeURIComponent(text)
  const encodedUrl = encodeURIComponent(url)

  switch (platform) {
    case 'twitter':
      return `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`
    case 'kakao':
      // 카카오톡 공유는 SDK 필요 (추후 구현 가능)
      return ''
    default:
      return ''
  }
}
