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
      { text: '版权与商标政策', link: '/zh/reference/trademarks' },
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
    text: '术语与参考',
    items: [
      { text: '中英文术语表', link: '/zh/reference/glossary' },
      { text: '版权与商标政策', link: '/zh/reference/trademarks' },
    ],
  },
]

const zhKnowledgeSidebar = [
  {
    text: '专业知识库',
    items: [
      { text: '知识库总览', link: '/zh/knowledge/' },
      { text: '全周期 MILP 规划建模基础', link: '/zh/knowledge/ies-milp-modeling-primer' },
      { text: '分时电价、需量与全税制财评', link: '/zh/knowledge/tou-demand-and-after-tax-npv' },
      { text: '园区光储协同选型与调度要点', link: '/zh/knowledge/storage-sizing-and-dispatch-guide' },
    ],
  },
  {
    text: '配套文档与演示',
    items: [
      { text: '从零建立项目教程', link: '/zh/getting-started/build-from-scratch' },
      { text: '两个基础案例教程', link: '/zh/tutorials/basic-cases' },
      { text: '25 年工程案例验证报告', link: '/zh/tutorials/engineering-validation' },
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
      { text: 'Copyright & Trademarks', link: '/en/reference/trademarks' },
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
    text: 'Reference',
    items: [
      { text: 'Bilingual Glossary', link: '/en/reference/glossary' },
      { text: 'Copyright & Trademarks', link: '/en/reference/trademarks' },
    ],
  },
]

const enKnowledgeSidebar = [
  {
    text: 'Knowledge Base',
    items: [
      { text: 'Knowledge Overview', link: '/en/knowledge/' },
      { text: 'Full-Horizon MILP Planning Primer', link: '/en/knowledge/ies-milp-modeling-primer' },
      { text: 'TOU Tariffs, Demand & After-Tax NPV', link: '/en/knowledge/tou-demand-and-after-tax-npv' },
      { text: 'PV + Storage Sizing & Dispatch Guide', link: '/en/knowledge/storage-sizing-and-dispatch-guide' },
    ],
  },
  {
    text: 'Paired Guides & Cases',
    items: [
      { text: 'Build from Scratch', link: '/en/getting-started/build-from-scratch' },
      { text: 'Two Starter Cases', link: '/en/tutorials/basic-cases' },
      { text: 'Engineering Case Validation', link: '/en/tutorials/engineering-validation' },
    ],
  },
]

export default defineConfig({
  title: 'pIES',
  description: 'Open-Source Integrated Energy System Planning & Computing Platform',
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: false,
  sitemap: {
    hostname: 'https://pies.maopao.fun',
  },

  transformHead({ pageData }) {
    const hostname = 'https://pies.maopao.fun'
    const rel = pageData.relativePath.replace(/\\/g, '/')
    const toCleanPath = (p: string): string => {
      if (p === 'index.md') return '/'
      if (p.endsWith('/index.md')) return '/' + p.slice(0, -'index.md'.length)
      return '/' + p.replace(/\.md$/, '')
    }
    const cleanPath = toCleanPath(rel)
    const heads: [string, Record<string, string>][] = [
      ['link', { rel: 'canonical', href: `${hostname}${cleanPath}` }],
    ]
    if (rel.startsWith('zh/') || rel.startsWith('en/')) {
      const suffix = rel.slice(3)
      const zhUrl = `${hostname}${toCleanPath(`zh/${suffix}`)}`
      const enUrl = `${hostname}${toCleanPath(`en/${suffix}`)}`
      heads.push(
        ['link', { rel: 'alternate', hreflang: 'zh-CN', href: zhUrl }],
        ['link', { rel: 'alternate', hreflang: 'en-US', href: enUrl }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: enUrl }],
      )
    } else if (rel === 'index.md') {
      heads.push(
        ['link', { rel: 'alternate', hreflang: 'zh-CN', href: `${hostname}/zh/` }],
        ['link', { rel: 'alternate', hreflang: 'en-US', href: `${hostname}/en/` }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: `${hostname}/` }],
      )
    }
    return heads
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
      title: 'pIES — 开源综合能源系统规划与计算平台',
      description: '新一代通用综合能源计算平台：可视化建模、全周期寻优与 AI 助理报告直出',
      themeConfig: {
        nav: [
          { text: '首页', link: '/zh/' },
          {
            text: '安装指南',
            link: '/zh/getting-started/installation',
            activeMatch: '^/zh/getting-started/installation',
          },
          {
            text: '使用文档',
            activeMatch: '^/zh/(overview|getting-started/(quick-start|build-from-scratch)|user-guide|tutorials|ai-mcp|faq|reference)/',
            items: [
              { text: '快速入门与手册', link: '/zh/getting-started/quick-start' },
              { text: '工程案例与验证', link: '/zh/tutorials/basic-cases' },
              { text: 'AI 助手（MCP）', link: '/zh/ai-mcp/mcp-quick-start' },
              { text: '安装及使用 FAQ', link: '/zh/faq/' },
            ],
          },
          {
            text: '专业知识库',
            link: '/zh/knowledge/',
            activeMatch: '^/zh/knowledge/',
          },
          {
            text: '开发者',
            link: '/zh/developer/models-and-plugins',
            activeMatch: '^/zh/developer/',
          },
          {
            text: '在线演示',
            link: 'https://demo.pies.maopao.fun/',
          },
          {
            text: '社区市场',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/zh/knowledge/': zhKnowledgeSidebar,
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
          message:
            '基于 Mozilla Public License 2.0 (MPL-2.0) 开源发布 · <a href="https://github.com/ThermalEng/pIES" target="_blank" rel="noopener">GitHub 主仓</a> · <a href="https://github.com/ThermalEng/pIES/issues" target="_blank" rel="noopener">问题反馈与建议</a> · <a href="https://github.com/ThermalEng/pIES-Market" target="_blank" rel="noopener">社区市场仓</a> · <a href="https://demo.pies.maopao.fun/" target="_blank" rel="noopener">在线演示</a> · <a href="/zh/reference/trademarks">版权与商标政策</a> · 联系交流：<a href="mailto:minchao_li@126.com">minchao_li@126.com</a>',
          copyright: 'Copyright © 2026 pIES Contributors',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'pIES — Open-Source IES Planning & Computing Platform',
      description: 'Next-generation general integrated energy system computing platform: visual modeling, lifecycle optimization, and direct AI-assisted reporting',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          {
            text: 'Install',
            link: '/en/getting-started/installation',
            activeMatch: '^/en/getting-started/installation',
          },
          {
            text: 'Docs',
            activeMatch: '^/en/(overview|getting-started/(quick-start|build-from-scratch)|user-guide|tutorials|ai-mcp|faq|reference)/',
            items: [
              { text: 'Quick Start & Manual', link: '/en/getting-started/quick-start' },
              { text: 'Cases & Validation', link: '/en/tutorials/basic-cases' },
              { text: 'AI & MCP', link: '/en/ai-mcp/mcp-quick-start' },
              { text: 'FAQ', link: '/en/faq/' },
            ],
          },
          {
            text: 'Knowledge',
            link: '/en/knowledge/',
            activeMatch: '^/en/knowledge/',
          },
          {
            text: 'Developers',
            link: '/en/developer/models-and-plugins',
            activeMatch: '^/en/developer/',
          },
          {
            text: 'Live Demo',
            link: 'https://demo.pies.maopao.fun/',
          },
          {
            text: 'Market',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/en/knowledge/': enKnowledgeSidebar,
          '/en/developer/': enDeveloperSidebar,
          '/en/user-guide/': enUserGuideSidebar,
          '/en/': enMainSidebar,
        },
        outline: {
          label: 'On this page',
          level: [2, 3],
        },
        footer: {
          message:
            'Released under Mozilla Public License 2.0 (MPL-2.0) · <a href="https://github.com/ThermalEng/pIES" target="_blank" rel="noopener">GitHub Repo</a> · <a href="https://github.com/ThermalEng/pIES/issues" target="_blank" rel="noopener">Issues &amp; Feedback</a> · <a href="https://github.com/ThermalEng/pIES-Market" target="_blank" rel="noopener">Market Repo</a> · <a href="https://demo.pies.maopao.fun/" target="_blank" rel="noopener">Live Demo</a> · <a href="/en/reference/trademarks">Copyright &amp; Trademarks</a> · Contact: <a href="mailto:minchao_li@126.com">minchao_li@126.com</a>',
          copyright: 'Copyright © 2026 pIES Contributors',
        },
      },
    },
  },
})
