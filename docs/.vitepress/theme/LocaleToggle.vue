<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRouter } from 'vitepress'

const props = defineProps<{
  variant?: 'bar' | 'screen'
}>()

const { page, lang } = useData()
const router = useRouter()

const LOCALE_STORAGE_KEY = 'pies-docs.locale'

const isZh = computed(() => {
  const rel = page.value.relativePath.replace(/\\/g, '/')
  return rel.startsWith('zh/') || lang.value.toLowerCase().startsWith('zh')
})

const targetLocale = computed<'zh' | 'en'>(() => (isZh.value ? 'en' : 'zh'))
const ariaLabel = computed(() =>
  isZh.value ? 'Switch to English' : '切换到简体中文',
)

const targetHref = computed(() => {
  const rel = page.value.relativePath.replace(/\\/g, '/')
  if (rel.startsWith('zh/') || rel.startsWith('en/')) {
    const suffix = rel.slice(3)
    if (suffix === 'index.md') return `/${targetLocale.value}/`
    if (suffix.endsWith('/index.md')) {
      return `/${targetLocale.value}/${suffix.slice(0, -'index.md'.length)}`
    }
    return `/${targetLocale.value}/${suffix.replace(/\.md$/, '')}`
  }
  return `/${targetLocale.value}/`
})

async function handleSwitch(): Promise<void> {
  const nextLocale = targetLocale.value
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale)
  } catch {
    // Ignore storage restrictions.
  }

  let destination = targetHref.value
  if (destination.startsWith(`/${nextLocale}/news/`) && !destination.endsWith('/news/')) {
    try {
      const res = await fetch(destination, { method: 'HEAD' })
      if (!res.ok) destination = `/${nextLocale}/news/`
    } catch {
      destination = `/${nextLocale}/news/`
    }
  }

  await router.go(destination)
}
</script>

<template>
  <div v-if="props.variant === 'screen'" class="pies-locale-screen">
    <span class="pies-locale-screen__label">{{ isZh ? '语言' : 'Language' }}</span>
    <button
      type="button"
      role="switch"
      class="pies-locale-switch"
      :class="{ 'is-en': !isZh }"
      :aria-checked="!isZh"
      :aria-label="ariaLabel"
      :title="ariaLabel"
      @click="handleSwitch"
    >
      <span class="pies-locale-switch__check">
        <span class="pies-locale-switch__text pies-locale-switch__text--zh">中</span>
        <span class="pies-locale-switch__text pies-locale-switch__text--en">EN</span>
      </span>
    </button>
  </div>
  <div v-else class="pies-locale-bar">
    <button
      type="button"
      role="switch"
      class="pies-locale-switch"
      :class="{ 'is-en': !isZh }"
      :aria-checked="!isZh"
      :aria-label="ariaLabel"
      :title="ariaLabel"
      @click="handleSwitch"
    >
      <span class="pies-locale-switch__check">
        <span class="pies-locale-switch__text pies-locale-switch__text--zh">中</span>
        <span class="pies-locale-switch__text pies-locale-switch__text--en">EN</span>
      </span>
    </button>
  </div>
</template>
