---
layout: false
---

<script setup>
import { onMounted } from 'vue'

function detectBrowserLocale() {
  try {
    const saved = window.localStorage.getItem('pies-docs.locale')
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    // Ignore storage access errors.
  }
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : navigator.language
      ? [navigator.language]
      : []
  for (const raw of candidates) {
    const tag = String(raw || '').trim().toLowerCase()
    if (!tag) continue
    if (tag.startsWith('zh')) return 'zh'
    if (tag.startsWith('en')) return 'en'
  }
  return candidates.length > 0 ? 'en' : 'zh'
}

onMounted(() => {
  window.location.replace(detectBrowserLocale() === 'zh' ? '/zh/' : '/en/')
})
</script>

<div style="font-family: Inter, 'Noto Sans SC', system-ui, sans-serif; max-width: 560px; margin: 96px auto; padding: 32px; background: #ffffff; border: 1px solid #e2e6ed; border-radius: 8px; color: #202938;">
  <h1 style="margin: 0 0 12px; font-size: 22px;">pIES Documentation / 文档中心</h1>
  <p style="margin: 0 0 20px; color: #556070; font-size: 14px;">正在跳转到对应语言版本…… Redirecting to your preferred language...</p>
  <p style="margin: 0; display: flex; gap: 12px;">
    <a href="/zh/" style="padding: 8px 16px; background: #165dcc; color: #ffffff; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 500;">进入简体中文文档</a>
    <a href="/en/" style="padding: 8px 16px; background: #ffffff; color: #202938; border: 1px solid #cdd4df; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 500;">Open English Docs</a>
  </p>
</div>
