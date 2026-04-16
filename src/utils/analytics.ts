import { logEvent } from 'firebase/analytics'
import { analytics } from '../firebase'

// Google Analytics 이벤트 추적 유틸리티

export const trackPageView = (pageName: string) => {
  if (analytics) {
    logEvent(analytics, 'page_view', {
      page_title: pageName,
      page_location: window.location.href,
      page_path: window.location.pathname,
    })
  }
}

export const trackPostitCreated = () => {
  if (analytics) {
    logEvent(analytics, 'postit_created', {
      event_category: 'engagement',
      event_label: 'create_postit',
    })
  }
}

export const trackPostitLiked = () => {
  if (analytics) {
    logEvent(analytics, 'postit_liked', {
      event_category: 'engagement',
      event_label: 'like_postit',
    })
  }
}

export const trackCommentAdded = () => {
  if (analytics) {
    logEvent(analytics, 'comment_added', {
      event_category: 'engagement',
      event_label: 'add_comment',
    })
  }
}

export const trackPostitReported = () => {
  if (analytics) {
    logEvent(analytics, 'postit_reported', {
      event_category: 'moderation',
      event_label: 'report_postit',
    })
  }
}

export const trackShare = (method: string) => {
  if (analytics) {
    logEvent(analytics, 'share', {
      method: method,
      content_type: 'postit',
    })
  }
}

export const trackSearch = (searchTerm: string) => {
  if (analytics) {
    logEvent(analytics, 'search', {
      search_term: searchTerm,
    })
  }
}
