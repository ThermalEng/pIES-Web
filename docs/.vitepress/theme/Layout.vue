<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import LocaleToggle from './LocaleToggle.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <LocaleToggle variant="bar" />
    </template>
    <template #nav-screen-content-after>
      <LocaleToggle variant="screen" />
    </template>
  </Layout>
</template>
