import { useEffect } from 'react'
import { useTranslation } from '../hooks/useTranslation'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
}

function SEO({
  title,
  description,
  keywords,
  ogTitle,
  ogDescription,
  ogImage = '/og-image.png'
}: SEOProps) {
  const { t, language } = useTranslation()

  useEffect(() => {
    // Title
    const pageTitle = title || t.seo.title
    document.title = pageTitle

    // HTML lang attribute
    document.documentElement.lang = language || 'ko'

    // Meta tags
    const updateMetaTag = (name: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name'
      let tag = document.querySelector(`meta[${attribute}="${name}"]`)

      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attribute, name)
        document.head.appendChild(tag)
      }

      tag.setAttribute('content', content)
    }

    // Basic meta tags
    updateMetaTag('description', description || t.seo.description)
    updateMetaTag('keywords', keywords || t.seo.keywords)
    updateMetaTag('title', pageTitle)

    // Open Graph tags
    updateMetaTag('og:title', ogTitle || t.seo.ogTitle, true)
    updateMetaTag('og:description', ogDescription || t.seo.ogDescription, true)
    updateMetaTag('og:image', ogImage, true)
    updateMetaTag('og:type', 'website', true)
    updateMetaTag('og:url', window.location.href, true)
    updateMetaTag('og:locale', language === 'ko' ? 'ko_KR' : 'en_US', true)

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image')
    updateMetaTag('twitter:title', ogTitle || t.seo.ogTitle)
    updateMetaTag('twitter:description', ogDescription || t.seo.ogDescription)
    updateMetaTag('twitter:image', ogImage)

    // Update manifest based on language
    const manifestLink = document.querySelector('link[rel="manifest"]')
    if (manifestLink) {
      const manifestPath = language === 'en' ? '/manifest-en.json' : '/manifest.json'
      manifestLink.setAttribute('href', manifestPath)
    }

    // Add hreflang tags
    const addHreflangTag = (lang: string, url: string) => {
      let tag = document.querySelector(`link[hreflang="${lang}"]`)
      if (!tag) {
        tag = document.createElement('link')
        tag.setAttribute('rel', 'alternate')
        tag.setAttribute('hreflang', lang)
        document.head.appendChild(tag)
      }
      tag.setAttribute('href', url)
    }

    const baseUrl = window.location.origin
    addHreflangTag('ko', `${baseUrl}/?lang=ko`)
    addHreflangTag('en', `${baseUrl}/?lang=en`)
    addHreflangTag('x-default', baseUrl)

  }, [title, description, keywords, ogTitle, ogDescription, ogImage, t, language])

  return null
}

export default SEO
