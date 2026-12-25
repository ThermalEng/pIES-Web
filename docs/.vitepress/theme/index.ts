import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import './custom.css'

const LOCALE_STORAGE_KEY = 'pies-docs.locale'

function localeFromPath(path: string): 'zh' | 'en' | null {
  if (path === '/zh' || path.startsWith('/zh/')) return 'zh'
  if (path === '/en' || path.startsWith('/en/')) return 'en'
  return null
}

function saveLocalePreference(locale: 'zh' | 'en'): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Storage restrictions must not block navigation.
  }
}

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ router }) {
    if (typeof window === 'undefined') return
    let lastLocale = localeFromPath(window.location.pathname)

    const prevAfterChange = router.onAfterRouteChange
    router.onAfterRouteChange = (to: string) => {
      prevAfterChange?.(to)
      const nextLocale = localeFromPath(to)
      if (nextLocale && lastLocale && nextLocale !== lastLocale) {
        saveLocalePreference(nextLocale)
      }
      if (nextLocale) lastLocale = nextLocale
    }

    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null
      const link = target?.closest?.('.VPNavBarTranslations a, .VPNavScreenTranslations a') as HTMLAnchorElement | null
      if (!link) return
      const clickedLocale = localeFromPath(new URL(link.href, window.location.origin).pathname)
      if (clickedLocale) saveLocalePreference(clickedLocale)
    })

    // Show sidebar scrollbar briefly while actively scrolling, then auto-hide when idle.
    let sidebarScrollTimer: number | undefined
    document.addEventListener(
      'scroll',
      (event) => {
        const el = event.target as HTMLElement | null
        if (!el || !el.classList?.contains('VPSidebar')) return
        el.classList.add('is-scrolling')
        window.clearTimeout(sidebarScrollTimer)
        sidebarScrollTimer = window.setTimeout(() => {
          el.classList.remove('is-scrolling')
        }, 900)
      },
      { capture: true, passive: true },
    )
  },
}
