const CACHE_VERSION = 'nabi-v3'
const STATIC_CACHE = `${CACHE_VERSION}-static`
const DYNAMIC_CACHE = `${CACHE_VERSION}-dynamic`

// 지원되는 요청인지 확인
function isValidRequest(request) {
  const url = new URL(request.url)
  return url.protocol === 'http:' || url.protocol === 'https:'
}

// 해시된 정적 자산인지 확인 (content hash가 파일명에 포함된 경우 - 불변 자산)
function isHashedAsset(url) {
  // Vite 빌드 결과: /assets/index-AbCdEfGh.js, /assets/Home-XyZ123.css 등
  return /\/assets\/.*-[a-zA-Z0-9]{8,}\.(js|css)$/.test(url.pathname)
}

// HTML 네비게이션 요청인지 확인
function isNavigationRequest(request) {
  return request.mode === 'navigate' ||
    (request.method === 'GET' && request.headers.get('accept')?.includes('text/html'))
}

// 클라이언트에서 SKIP_WAITING 메시지를 받으면 즉시 활성화
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

// 설치 이벤트 - 핵심 정적 자산만 프리캐시
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      // index.html은 의도적으로 프리캐시에서 제외
      // (배포 시 새 번들 파일명 참조 필요)
      return cache.addAll([
        '/manifest.json',
      ])
    }).then(() => self.skipWaiting())
  )
})

// 활성화 이벤트 - 이전 버전 캐시 모두 삭제
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
          .map((name) => caches.delete(name))
      )
    }).then(() => self.clients.claim())
  )
})

// Fetch 이벤트
self.addEventListener('fetch', (event) => {
  if (!isValidRequest(event.request)) return
  if (event.request.method !== 'GET') return

  // Firebase 요청은 SW에서 처리하지 않음
  if (event.request.url.includes('firestore.googleapis.com') ||
      event.request.url.includes('firebase') ||
      event.request.url.includes('googleapis.com')) {
    return
  }

  const url = new URL(event.request.url)

  // 1. HTML 네비게이션 요청: 항상 네트워크 우선
  //    → 배포 후 새 index.html을 바로 받아야 새 번들을 로드할 수 있음
  if (isNavigationRequest(event.request)) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // 성공 시 캐시 업데이트
          if (response.ok) {
            const clone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => cache.put(event.request, clone))
          }
          return response
        })
        .catch(() => {
          // 오프라인 시에만 캐시 폴백
          return caches.match(event.request).then((cached) =>
            cached || caches.match('/')
          )
        })
    )
    return
  }

  // 2. 해시된 정적 자산 (/assets/*.js, /assets/*.css): 캐시 우선
  //    → 파일명에 콘텐츠 해시가 포함되어 있어 변경되지 않음 (불변)
  if (isHashedAsset(url)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached

        return fetch(event.request).then((response) => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(STATIC_CACHE).then((cache) => cache.put(event.request, clone))
          }
          return response
        })
      })
    )
    return
  }

  // 3. 나머지 (이미지, 폰트 등): 네트워크 우선, 캐시 폴백
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone()
          caches.open(DYNAMIC_CACHE).then((cache) => cache.put(event.request, clone))
        }
        return response
      })
      .catch(() => caches.match(event.request))
  )
})
