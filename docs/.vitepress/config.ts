import { defineConfig } from 'vitepress'

const zhMainSidebar = [
  {
    text: '产品概览',
    items: [
      { text: '标准产品介绍', link: '/zh/overview/product-introduction' },
      { text: '功能、场景与能力边界', link: '/zh/overview/capabilities-and-boundaries' },
    ],
  },
  {
    text: '快速上手',
    items: [
      { text: '安装部署指南', link: '/zh/getting-started/installation' },
      { text: '首次计算快速入门', link: '/zh/getting-started/quick-start' },
      { text: '从零建立项目教程', link: '/zh/getting-started/build-from-scratch' },
    ],
  },
  {
    text: '使用手册',
    collapsed: true,
    items: [
      { text: '手册与工作台总览', link: '/zh/user-guide/' },
      { text: '1. 项目与访问权限', link: '/zh/user-guide/projects-and-access' },
      { text: '2. 系统建模', link: '/zh/user-guide/system-modeling' },
      { text: '3. 数据准备', link: '/zh/user-guide/data-preparation' },
      { text: '4. 计算配置', link: '/zh/user-guide/calculation-configuration' },
      { text: '5. 校验与任务', link: '/zh/user-guide/validation-and-tasks' },
      { text: '6. 结果与导出', link: '/zh/user-guide/results-and-exports' },
      { text: '7. 账户、管理与故障排查', link: '/zh/user-guide/administration-and-troubleshooting' },
      { text: '8. 概念、单位与当前限制', link: '/zh/user-guide/concepts-and-limits' },
    ],
  },
  {
    text: '工程案例与验证',
    items: [
      { text: '两个基础案例教程', link: '/zh/tutorials/basic-cases' },
      { text: '工程案例验证报告', link: '/zh/tutorials/engineering-validation' },
    ],
  },
  {
    text: 'AI 助手与参考',
    items: [
      { text: 'MCP 快速入门', link: '/zh/ai-mcp/mcp-quick-start' },
      { text: '安装及使用 FAQ', link: '/zh/faq/' },
      { text: '中英文术语表', link: '/zh/reference/glossary' },
    ],
  },
]

const zhUserGuideSidebar = zhMainSidebar.map((group) =>
  group.text === '使用手册' ? { ...group, collapsed: false } : group,
)

const zhDeveloperSidebar = [
  {
    text: '生态扩展开发',
    items: [
      { text: '设备模型及插件入门', link: '/zh/developer/models-and-plugins' },
      { text: 'MCP 协同接口入门', link: '/zh/ai-mcp/mcp-quick-start' },
    ],
  },
  {
    text: '公共契约与架构边界',
    items: [
      { text: '扩展架构与契约边界', link: '/zh/developer/' },
      { text: '公共契约与文件格式', link: '/zh/developer/contracts' },
    ],
  },
  {
    text: '术语与发布清单',
    items: [
      { text: '中英文术语表', link: '/zh/reference/glossary' },
      { text: 'v2.0.0 发布收口清单', link: '/zh/reference/v2-checklist' },
    ],
  },
]

const enMainSidebar = [
  {
    text: 'Overview',
    items: [
      { text: 'Product Introduction', link: '/en/overview/product-introduction' },
      { text: 'Capabilities & Boundaries', link: '/en/overview/capabilities-and-boundaries' },
    ],
  },
  {
    text: 'Getting Started',
    items: [
      { text: 'Installation & Deployment', link: '/en/getting-started/installation' },
      { text: 'Quick Start', link: '/en/getting-started/quick-start' },
      { text: 'Build from Scratch', link: '/en/getting-started/build-from-scratch' },
    ],
  },
  {
    text: 'User Manual',
    collapsed: true,
    items: [
      { text: 'Overview & Workbench', link: '/en/user-guide/' },
      { text: '1. Projects & Access', link: '/en/user-guide/projects-and-access' },
      { text: '2. System Modeling', link: '/en/user-guide/system-modeling' },
      { text: '3. Data Preparation', link: '/en/user-guide/data-preparation' },
      { text: '4. Calculation Configuration', link: '/en/user-guide/calculation-configuration' },
      { text: '5. Validation & Tasks', link: '/en/user-guide/validation-and-tasks' },
      { text: '6. Results & Exports', link: '/en/user-guide/results-and-exports' },
      { text: '7. Admin & Troubleshooting', link: '/en/user-guide/administration-and-troubleshooting' },
      { text: '8. Concepts, Units & Limits', link: '/en/user-guide/concepts-and-limits' },
    ],
  },
  {
    text: 'Cases & Validation',
    items: [
      { text: 'Two Starter Cases', link: '/en/tutorials/basic-cases' },
      { text: 'Engineering Case Validation', link: '/en/tutorials/engineering-validation' },
    ],
  },
  {
    text: 'AI & Reference',
    items: [
      { text: 'MCP Quick Start', link: '/en/ai-mcp/mcp-quick-start' },
      { text: 'Installation & Usage FAQ', link: '/en/faq/' },
      { text: 'Bilingual Glossary', link: '/en/reference/glossary' },
    ],
  },
]

const enUserGuideSidebar = enMainSidebar.map((group) =>
  group.text === 'User Manual' ? { ...group, collapsed: false } : group,
)

const enDeveloperSidebar = [
  {
    text: 'Ecosystem Extensions',
    items: [
      { text: 'Device Models & Plugins', link: '/en/developer/models-and-plugins' },
      { text: 'MCP Quick Start', link: '/en/ai-mcp/mcp-quick-start' },
    ],
  },
  {
    text: 'Public Contracts & Architecture',
    items: [
      { text: 'Extension Architecture & Boundaries', link: '/en/developer/' },
      { text: 'Public Contracts & Formats', link: '/en/developer/contracts' },
    ],
  },
  {
    text: 'Reference & Release',
    items: [
      { text: 'Bilingual Glossary', link: '/en/reference/glossary' },
      { text: 'v2.0.0 Release Checklist', link: '/en/reference/v2-checklist' },
    ],
  },
]

export default defineConfig({
  title: 'pIES',
  description: 'Integrated Energy System Planning & Financial Workbench Documentation',
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: false,
  sitemap: {
    hostname: 'https://pies.maopao.fun',
  },

  head: [
    ['meta', { name: 'theme-color', content: '#0e5cad' }],
    ['meta', { name: 'darkreader-lock', content: '' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/images/brand/favicon.svg' }],
  ],

  themeConfig: {
    logo: {
      light: '/images/brand/logo-mark-color.svg',
      dark: '/images/brand/logo-mark-white.svg',
      alt: 'pIES',
    },
    siteTitle: 'pIES',
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/ThermalEng/pIES' },
    ],
  },

  locales: {
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'pIES 文档中心',
      description: '开源综合能源系统规划与经济测算工作台（v2.0.0）',
      themeConfig: {
        nav: [
          { text: '首页', link: '/zh/' },
          {
            text: '安装指南',
            link: '/zh/getting-started/installation',
            activeMatch: '^/zh/getting-started/installation',
          },
          {
            text: '使用指南',
            link: '/zh/getting-started/quick-start',
            activeMatch: '^/zh/(overview|getting-started/(quick-start|build-from-scratch)|user-guide|reference)/',
          },
          {
            text: '工程案例',
            link: '/zh/tutorials/basic-cases',
            activeMatch: '^/zh/tutorials/',
          },
          {
            text: 'AI 助手',
            link: '/zh/ai-mcp/mcp-quick-start',
            activeMatch: '^/zh/ai-mcp/',
          },
          {
            text: '开发者',
            link: '/zh/developer/models-and-plugins',
            activeMatch: '^/zh/developer/',
          },
          {
            text: 'FAQ',
            link: '/zh/faq/',
            activeMatch: '^/zh/faq/',
          },
          {
            text: '社区市场',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/zh/developer/': zhDeveloperSidebar,
          '/zh/user-guide/': zhUserGuideSidebar,
          '/zh/': zhMainSidebar,
        },
        outline: {
          label: '本页目录',
          level: [2, 3],
        },
        docFooter: {
          prev: '上一页',
          next: '下一页',
        },
        darkModeSwitchLabel: '外观主题',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        sidebarMenuLabel: '目录菜单',
        returnToTopLabel: '返回顶部',
        langMenuLabel: '切换语言',
        footer: {
          message: '基于 Mozilla Public License 2.0 (MPL-2.0) 开源发布 · 目标版本口径 v2.0.0',
          copyright: 'Copyright © 2026 pIES Contributors',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'pIES Documentation',
      description: 'Open-Source Integrated Energy System Planning & Financial Workbench (v2.0.0)',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          {
            text: 'Install',
            link: '/en/getting-started/installation',
            activeMatch: '^/en/getting-started/installation',
          },
          {
            text: 'Guide',
            link: '/en/getting-started/quick-start',
            activeMatch: '^/en/(overview|getting-started/(quick-start|build-from-scratch)|user-guide|reference)/',
          },
          {
            text: 'Cases',
            link: '/en/tutorials/basic-cases',
            activeMatch: '^/en/tutorials/',
          },
          {
            text: 'AI & MCP',
            link: '/en/ai-mcp/mcp-quick-start',
            activeMatch: '^/en/ai-mcp/',
          },
          {
            text: 'Developers',
            link: '/en/developer/models-and-plugins',
            activeMatch: '^/en/developer/',
          },
          {
            text: 'FAQ',
            link: '/en/faq/',
            activeMatch: '^/en/faq/',
          },
          {
            text: 'Market',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/en/developer/': enDeveloperSidebar,
          '/en/user-guide/': enUserGuideSidebar,
          '/en/': enMainSidebar,
        },
        outline: {
          label: 'On this page',
          level: [2, 3],
        },
        footer: {
          message: 'Released under Mozilla Public License 2.0 (MPL-2.0) · Target release baseline v2.0.0',
          copyright: 'Copyright © 2026 pIES Contributors',
        },
      },
    },
  },
})
