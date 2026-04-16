export function registerServiceWorker() {
  if (import.meta.env.DEV) {
    return
  }

  if (!('serviceWorker' in navigator)) {
    return
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        // 새 SW가 waiting 상태에 들어왔을 때 사용자에게 알림
        const promptUpdate = () => {
          const confirmed = window.confirm(
            '새 버전이 있습니다. 지금 새로고침하시겠습니까?\n(작성 중인 내용이 있으면 취소 후 완료하고 새로고침하세요.)'
          )
          if (confirmed) {
            // waiting 중인 SW에게 즉시 활성화 메시지 전송
            registration.waiting?.postMessage({ type: 'SKIP_WAITING' })
          }
        }

        // 이미 waiting 중인 SW가 있으면 바로 알림
        if (registration.waiting) {
          promptUpdate()
        }

        // 새 SW가 설치되어 waiting 상태에 진입할 때
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          if (!newWorker) return

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate()
            }
          })
        })

        // SW가 활성화되면 페이지 새로고침 (SKIP_WAITING 후)
        let refreshing = false
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!refreshing) {
            refreshing = true
            window.location.reload()
          }
        })
      })
      .catch(() => {
        // Service Worker 등록 실패 시 앱은 계속 정상 작동
      })
  })
}

export function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister()
      })
    })
  }
}
