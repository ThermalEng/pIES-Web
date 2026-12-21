---
layout: false
title: pIES — Integrated Energy System Planning & Financial Workbench
description: Open-source integrated energy system (IES) planning, multi-energy MILP dispatch, and after-tax financial evaluation workbench. Bilingual documentation (中文 / English), live demo, and plugin market.
head:
  - - meta
    - http-equiv: refresh
      content: 3;url=/en/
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

<main style="font-family: Inter, 'Noto Sans SC', system-ui, sans-serif; max-width: 640px; margin: 80px auto; padding: 32px; background: #ffffff; border: 1px solid #e2e6ed; border-radius: 8px; color: #202938;">
  <h1 style="margin: 0 0 10px; font-size: 22px; line-height: 1.35;">pIES — 综合能源系统规划与经济测算工作台</h1>
  <p style="margin: 0 0 12px; color: #556070; font-size: 14px; line-height: 1.6;">
    Open-source Integrated Energy System (IES) planning, multi-energy MILP capacity &amp; dispatch optimization, and full after-tax financial evaluation workbench (MPL-2.0).
  </p>
  <p style="margin: 0 0 20px; color: #667085; font-size: 13px;">
    正在跳转到对应语言版本…… Redirecting to your preferred language...
  </p>
  <p style="margin: 0 0 24px; display: flex; flex-wrap: wrap; gap: 12px;">
    <a href="/zh/" style="padding: 8px 16px; background: #165dcc; color: #ffffff; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 500;">进入简体中文文档</a>
    <a href="/en/" style="padding: 8px 16px; background: #ffffff; color: #202938; border: 1px solid #cdd4df; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 500;">Open English Docs</a>
  </p>
  <ul style="margin: 0; padding: 16px 0 0; border-top: 1px solid #e2e6ed; list-style: none; display: grid; gap: 8px; font-size: 13px; color: #556070;">
    <li><a href="/en/overview/product-introduction" style="color: #165dcc; text-decoration: none;">Product Introduction (EN)</a> · <a href="/zh/overview/product-introduction" style="color: #165dcc; text-decoration: none;">产品介绍（中文）</a></li>
    <li><a href="/en/getting-started/installation" style="color: #165dcc; text-decoration: none;">Installation Guide (EN)</a> · <a href="/zh/getting-started/installation" style="color: #165dcc; text-decoration: none;">安装部署指南（中文）</a></li>
    <li><a href="https://demo.pies.maopao.fun/" rel="noopener noreferrer nofollow" style="color: #165dcc; text-decoration: none;">Interactive Live Demo</a> · <a href="https://market.pies.maopao.fun/" style="color: #165dcc; text-decoration: none;">Community Plugin Market</a> · <a href="https://github.com/ThermalEng/pIES" style="color: #165dcc; text-decoration: none;">GitHub Repository</a></li>
  </ul>
</main>
