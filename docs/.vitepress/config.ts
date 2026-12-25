import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type HeadConfig } from 'vitepress'

const DOCS_ROOT = resolve(process.cwd(), 'docs')
const GIT_LASTMOD_CACHE = new Map<string, string | undefined>()

function getGitLastMod(relFromDocs: string): string | undefined {
  if (GIT_LASTMOD_CACHE.has(relFromDocs)) {
    return GIT_LASTMOD_CACHE.get(relFromDocs)
  }
  const repoRel = `docs/${relFromDocs}`
  let value: string | undefined
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', repoRel], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (out) value = out
  } catch {
    value = undefined
  }
  GIT_LASTMOD_CACHE.set(relFromDocs, value)
  return value
}

function resolveDocRelFromSitemapUrl(urlPath: string): string | undefined {
  const clean = urlPath.replace(/^\/+/, '').replace(/\/+$/, '')
  if (!clean) return undefined
  const candidates = [`${clean}.md`, `${clean}/index.md`]
  for (const rel of candidates) {
    if (existsSync(resolve(DOCS_ROOT, rel))) return rel
  }
  return undefined
}

const ZH_DEFAULT_TITLE = 'pIES — 开源综合能源系统规划软件与经济测算平台'
const ZH_DEFAULT_DESC =
  'pIES 是免费开源的综合能源系统规划与优化软件，支持园区光储容量配置、电热冷气多能协同、储能削峰填谷、全生命周期 MILP 优化及 NPV、IRR 经济性测算，支持本地部署与 AI 智能体调用。'
const EN_DEFAULT_TITLE =
  'pIES — Open-Source Integrated Energy System & Microgrid Optimization Platform'
const EN_DEFAULT_DESC =
  'pIES is a free open-source integrated energy system optimization and microgrid planning platform for PV + battery sizing, multi-energy dispatch, 8,760-hour MILP modeling, and region-agnostic after-tax NPV/IRR evaluation.'

const SECTION_LABELS: Record<string, { zh: string; en: string; indexLink?: boolean }> = {
  overview: { zh: '产品概览', en: 'Overview' },
  'getting-started': { zh: '快速上手', en: 'Getting Started' },
  'user-guide': { zh: '使用手册', en: 'User Manual', indexLink: true },
  tutorials: { zh: '工程案例与验证', en: 'Cases & Validation' },
  news: { zh: '动态', en: 'News', indexLink: true },
  knowledge: { zh: '专业知识库', en: 'Knowledge Base', indexLink: true },
  developer: { zh: '开发者文档', en: 'Developers', indexLink: true },
  'ai-mcp': { zh: 'AI 助手（MCP）', en: 'AI & MCP' },
  faq: { zh: '安装及使用 FAQ', en: 'FAQ', indexLink: true },
  reference: { zh: '参考与政策', en: 'Reference' },
}

const zhMainSidebar = [
  {
    text: '产品概览',
    items: [
      { text: '标准产品介绍', link: '/zh/overview/product-introduction' },
      { text: '功能、场景与能力边界', link: '/zh/overview/capabilities-and-boundaries' },
      { text: '软件选型对比', link: '/zh/overview/comparison' },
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
      { text: '5 项能源系统案例与 PyPSA 对比', link: '/zh/tutorials/energy-systems-cases' },
      { text: '工程案例验证报告', link: '/zh/tutorials/engineering-validation' },
    ],
  },
  {
    text: 'AI 助手与参考',
    items: [
      { text: 'MCP 快速入门', link: '/zh/ai-mcp/mcp-quick-start' },
      { text: '安装及使用 FAQ', link: '/zh/faq/' },
      { text: '中英文术语表', link: '/zh/reference/glossary' },
      { text: '许可、引用与参与贡献', link: '/zh/reference/license-citation-contributing' },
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
      { text: '兼容与数据迁移政策', link: '/zh/developer/compatibility-and-migration' },
    ],
  },
  {
    text: '术语与参考',
    items: [
      { text: '中英文术语表', link: '/zh/reference/glossary' },
      { text: '许可、引用与参与贡献', link: '/zh/reference/license-citation-contributing' },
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
      { text: '能源系统公开课（14 讲教材）', link: '/courses/energy-systems/index.html', target: '_blank' },
    ],
  },
  {
    text: '配套文档与演示',
    items: [
      { text: '从零建立项目教程', link: '/zh/getting-started/build-from-scratch' },
      { text: '两个基础案例教程', link: '/zh/tutorials/basic-cases' },
      { text: '5 项能源系统案例与 PyPSA 对比', link: '/zh/tutorials/energy-systems-cases' },
      { text: '25 年工程案例验证报告', link: '/zh/tutorials/engineering-validation' },
    ],
  },
]

const zhNewsSidebar = [
  {
    text: '动态',
    items: [
      { text: '全部动态', link: '/zh/news/' },
      { text: 'pIES 2.1.0 正式发布：更顺手的建模与一键网页升级', link: '/zh/news/pies-v2-1-0-release' },
      { text: '开源综合能源规划工作台 pIES 正式发布', link: '/zh/news/pies-release' },
    ],
  },
  {
    text: '快速入口',
    items: [
      { text: '安装部署指南', link: '/zh/getting-started/installation' },
      { text: '两个基础案例教程', link: '/zh/tutorials/basic-cases' },
      { text: '5 项能源系统案例与 PyPSA 对比', link: '/zh/tutorials/energy-systems-cases' },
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
      { text: 'Software Comparison', link: '/en/overview/comparison' },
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
      { text: '5 Energy Systems Cases vs. PyPSA', link: '/en/tutorials/energy-systems-cases' },
      { text: 'Engineering Case Validation', link: '/en/tutorials/engineering-validation' },
    ],
  },
  {
    text: 'AI & Reference',
    items: [
      { text: 'MCP Quick Start', link: '/en/ai-mcp/mcp-quick-start' },
      { text: 'Installation & Usage FAQ', link: '/en/faq/' },
      { text: 'Bilingual Glossary', link: '/en/reference/glossary' },
      { text: 'License, Citation & Contributing', link: '/en/reference/license-citation-contributing' },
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
      { text: 'Compatibility & Migration', link: '/en/developer/compatibility-and-migration' },
    ],
  },
  {
    text: 'Reference',
    items: [
      { text: 'Bilingual Glossary', link: '/en/reference/glossary' },
      { text: 'License, Citation & Contributing', link: '/en/reference/license-citation-contributing' },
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
      { text: 'Energy Systems Course (14 Lectures)', link: '/courses/energy-systems/en/index.html', target: '_blank' },
    ],
  },
  {
    text: 'Paired Guides & Cases',
    items: [
      { text: 'Build from Scratch', link: '/en/getting-started/build-from-scratch' },
      { text: 'Two Starter Cases', link: '/en/tutorials/basic-cases' },
      { text: '5 Energy Systems Cases vs. PyPSA', link: '/en/tutorials/energy-systems-cases' },
      { text: 'Engineering Case Validation', link: '/en/tutorials/engineering-validation' },
    ],
  },
]

const enNewsSidebar = [
  {
    text: 'News & Updates',
    items: [
      { text: 'All Updates', link: '/en/news/' },
      { text: 'pIES 2.1.0: Smoother Modeling & One-Click Web Upgrades', link: '/en/news/pies-v2-1-0-release' },
      { text: 'Introducing pIES: Open-Source IES Planning Workbench', link: '/en/news/pies-release' },
    ],
  },
  {
    text: 'Quick Links',
    items: [
      { text: 'Installation & Deployment', link: '/en/getting-started/installation' },
      { text: 'Two Starter Cases', link: '/en/tutorials/basic-cases' },
      { text: '5 Energy Systems Cases vs. PyPSA', link: '/en/tutorials/energy-systems-cases' },
      { text: '25-Year Engineering Validation', link: '/en/tutorials/engineering-validation' },
    ],
  },
]

export default defineConfig({
  title: 'pIES',
  titleTemplate: ':title | pIES',
  description: 'Open-Source Integrated Energy System & Microgrid Optimization Platform',
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: false,
  sitemap: {
    hostname: 'https://pies.maopao.fun',
    transformItems: (items) =>
      items
        .filter((item) => item.url !== '' && item.url !== '/')
        .map((item) => {
          const rel = resolveDocRelFromSitemapUrl(item.url)
          const lastmod = rel ? getGitLastMod(rel) : undefined
          let links = item.links
          if (Array.isArray(links)) {
            const seenLangs = new Set<string>()
            const cleaned = links.filter((link) => {
              if (!link || link.url === '' || link.url === '/') return false
              if (seenLangs.has(link.lang)) return false
              seenLangs.add(link.lang)
              return true
            })
            if (cleaned.length > 0 && !seenLangs.has('x-default')) {
              const enAlt = cleaned.find((link) => link.lang === 'en-US')
              cleaned.push({ lang: 'x-default', url: enAlt?.url ?? item.url })
            }
            links = cleaned
          }
          return {
            ...item,
            ...(links ? { links } : {}),
            ...(lastmod ? { lastmod } : {}),
          }
        }),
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
    const canonicalUrl = `${hostname}${cleanPath}`
    const heads: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonicalUrl }],
    ]
    const isZh = rel.startsWith('zh/')
    const isEn = rel.startsWith('en/')
    const isLocalized = isZh || isEn
    const isHome = rel === 'zh/index.md' || rel === 'en/index.md'
    const customOg =
      typeof pageData.frontmatter?.ogImage === 'string'
        ? pageData.frontmatter.ogImage
        : undefined
    const ogImage = customOg
      ? customOg.startsWith('http')
        ? customOg
        : `${hostname}${customOg.startsWith('/') ? customOg : `/${customOg}`}`
      : `${hostname}/images/brand/${isZh ? 'showcase-results-light.png' : 'showcase-results-light-en.png'}`

    if (isLocalized) {
      const suffix = rel.slice(3)
      const hasZh = existsSync(resolve(DOCS_ROOT, `zh/${suffix}`))
      const hasEn = existsSync(resolve(DOCS_ROOT, `en/${suffix}`))
      const zhUrl = `${hostname}${toCleanPath(`zh/${suffix}`)}`
      const enUrl = `${hostname}${toCleanPath(`en/${suffix}`)}`
      if (hasZh) {
        heads.push(['link', { rel: 'alternate', hreflang: 'zh-CN', href: zhUrl }])
      }
      if (hasEn) {
        heads.push(['link', { rel: 'alternate', hreflang: 'en-US', href: enUrl }])
      }
      heads.push([
        'link',
        { rel: 'alternate', hreflang: 'x-default', href: hasEn ? enUrl : canonicalUrl },
      ])

      const pageTitle = isHome
        ? isZh
          ? ZH_DEFAULT_TITLE
          : EN_DEFAULT_TITLE
        : pageData.title
          ? `${pageData.title} | pIES`
          : isZh
            ? ZH_DEFAULT_TITLE
            : EN_DEFAULT_TITLE
      const pageDesc =
        pageData.description || (isZh ? ZH_DEFAULT_DESC : EN_DEFAULT_DESC)

      heads.push(
        ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
        ['meta', { property: 'og:title', content: pageTitle }],
        ['meta', { property: 'og:description', content: pageDesc }],
        ['meta', { property: 'og:image', content: ogImage }],
        ['meta', { property: 'og:url', content: canonicalUrl }],
        ['meta', { property: 'og:site_name', content: 'pIES' }],
        ['meta', { property: 'og:locale', content: isZh ? 'zh_CN' : 'en_US' }],
        ['meta', { property: 'og:locale:alternate', content: isZh ? 'en_US' : 'zh_CN' }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:title', content: pageTitle }],
        ['meta', { name: 'twitter:description', content: pageDesc }],
        ['meta', { name: 'twitter:image', content: ogImage }],
      )
    } else if (rel === 'index.md') {
      heads.push(
        ['link', { rel: 'alternate', hreflang: 'zh-CN', href: `${hostname}/zh/` }],
        ['link', { rel: 'alternate', hreflang: 'en-US', href: `${hostname}/en/` }],
        ['link', { rel: 'alternate', hreflang: 'x-default', href: `${hostname}/en/` }],
      )
    }

    if (isHome) {
      const softwareSchema = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'pIES',
        alternateName: isZh
          ? 'pIES 开源综合能源系统规划与计算平台'
          : 'pIES Integrated Energy System & Microgrid Optimization Platform',
        description: isZh ? ZH_DEFAULT_DESC : EN_DEFAULT_DESC,
        applicationCategory: 'EngineeringApplication',
        operatingSystem: 'Windows, Linux, macOS (Docker)',
        url: canonicalUrl,
        downloadUrl: `${hostname}${isZh ? '/zh/getting-started/installation' : '/en/getting-started/installation'}`,
        codeRepository: 'https://github.com/ThermalEng/pIES',
        license: 'https://www.mozilla.org/en-US/MPL/2.0/',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        screenshot: ogImage,
        inLanguage: isZh ? 'zh-CN' : 'en-US',
      }
      const websiteSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'pIES',
        url: canonicalUrl,
        inLanguage: isZh ? 'zh-CN' : 'en-US',
        description: isZh ? ZH_DEFAULT_DESC : EN_DEFAULT_DESC,
      }
      const orgSchema = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'pIES',
        url: hostname,
        logo: `${hostname}/images/brand/logo-mark-color.svg`,
        email: 'pies@team.maopao.fun',
        sameAs: [
          'https://github.com/ThermalEng/pIES',
          'https://github.com/ThermalEng/pIES-Market',
        ],
      }
      heads.push(
        ['script', { type: 'application/ld+json' }, JSON.stringify(softwareSchema)],
        ['script', { type: 'application/ld+json' }, JSON.stringify(websiteSchema)],
        ['script', { type: 'application/ld+json' }, JSON.stringify(orgSchema)],
      )
    } else if (isLocalized) {
      const localePrefix = isZh ? 'zh' : 'en'
      const parts = rel.slice(3).split('/')
      const section = parts[0] || ''
      const sectionMeta = SECTION_LABELS[section]
      const breadcrumbItems: Array<{ '@type': string; position: number; name: string; item?: string }> = [
        {
          '@type': 'ListItem',
          position: 1,
          name: isZh ? '首页' : 'Home',
          item: `${hostname}/${localePrefix}/`,
        },
      ]
      const isSectionIndex = parts.length === 2 && parts[1] === 'index.md'
      if (sectionMeta) {
        if (isSectionIndex) {
          breadcrumbItems.push({
            '@type': 'ListItem',
            position: 2,
            name: isZh ? sectionMeta.zh : sectionMeta.en,
            item: canonicalUrl,
          })
        } else {
          breadcrumbItems.push({
            '@type': 'ListItem',
            position: 2,
            name: isZh ? sectionMeta.zh : sectionMeta.en,
            ...(sectionMeta.indexLink ? { item: `${hostname}/${localePrefix}/${section}/` } : {}),
          })
          breadcrumbItems.push({
            '@type': 'ListItem',
            position: 3,
            name: pageData.title || parts[parts.length - 1].replace(/\.md$/, ''),
            item: canonicalUrl,
          })
        }
      }
      heads.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        }),
      ])

      const isNewsArticle = !isSectionIndex && section === 'news'
      const isTechArticle =
        !isSectionIndex &&
        (section === 'getting-started' ||
          section === 'tutorials' ||
          section === 'knowledge' ||
          section === 'ai-mcp' ||
          section === 'developer' ||
          rel.endsWith('/overview/comparison.md') ||
          rel.endsWith('/overview/product-introduction.md'))

      if (isNewsArticle || isTechArticle) {
        const lastmod = getGitLastMod(rel)
        const articleSchema = {
          '@context': 'https://schema.org',
          '@type': isNewsArticle ? 'Article' : 'TechArticle',
          headline: pageData.title,
          description: pageData.description || (isZh ? ZH_DEFAULT_DESC : EN_DEFAULT_DESC),
          url: canonicalUrl,
          inLanguage: isZh ? 'zh-CN' : 'en-US',
          image: ogImage,
          author: {
            '@type': 'Organization',
            name: 'pIES Contributors',
            url: 'https://github.com/ThermalEng/pIES',
          },
          publisher: {
            '@type': 'Organization',
            name: 'pIES',
            url: hostname,
            logo: {
              '@type': 'ImageObject',
              url: `${hostname}/images/brand/logo-mark-color.svg`,
            },
          },
          ...(lastmod ? { dateModified: lastmod } : {}),
        }
        heads.push(['script', { type: 'application/ld+json' }, JSON.stringify(articleSchema)])
      }
    }

    if (rel === 'zh/faq/index.md' || rel === 'en/faq/index.md') {
      const faqItems = isZh
        ? [
            {
              q: '启动时提示 8080 端口冲突怎么办？',
              a: '可通过命令行参数 --port 8081（Linux/macOS）或 -Port 8081（Windows）重跑一键安装脚本切换端口，或在 .env 中修改 PIES_PORT 与 PIES_APP_URL 后执行 docker compose up -d。',
            },
            {
              q: '首次安装为什么需要等待 2-5 分钟才能打开页面？',
              a: '首次冷启动需拉取 PostgreSQL、Redis 与基础镜像，并自动构建通用插件运行镜像及完成全套官方求解与评价插件的离线自检；完成后日常重启仅需数秒。',
            },
            {
              q: '如何完整备份与恢复 pIES 数据？',
              a: '建议使用内置跨平台运维脚本 scripts/pies-ops.sh（Linux/macOS）或 scripts/pies-ops.ps1（Windows）一键执行 backup、verify、restore、upgrade 与 rollback，自动生成含 PostgreSQL 快照、受管对象与部署配置的 ies.ops-backup@1.0.0 一致性归档。',
            },
            {
              q: '默认管理员账号与初始密码是什么？',
              a: '冷启动默认管理员账号为 admin，初始密码为 pies-admin-initial（除非在 .env 预先覆盖 PIES_DEFAULT_ADMIN_PASSWORD），首次登录将强制要求修改为高强度密码。',
            },
            {
              q: '在设备「经济参数」页签中，为什么「财税科目」下拉框是空的？',
              a: '新建项目默认尚未绑定地区财税预设。请先前往「参数设定 → 财务配置」引用适用地区财税预设，再返回设备「经济参数」即可看到对应科目列表。',
            },
            {
              q: '为什么 1 年期示范包算出负 NPV，且 IRR 显示超出定义域或无解？',
              a: '当单年回款不足以覆盖初始投资时方程仅存在负根，pIES 仅在非负区间搜索 IRR 并如实标注 out_of_domain；全周期纯支出项目标注 no_solution。实际评估建议设 10-25 年运营期并采用改造前后差额评价。',
            },
            {
              q: '含储能优化算例为什么迭代缓慢或出现低谷买电同时上网套利振荡？',
              a: '当余电上网电价高于或等于最低谷段购电价时容易引发无物理意义的套利振荡。请确保余电上网单价严格低于最低谷段购电价，或关闭余电上网端口。',
            },
          ]
        : [
            {
              q: 'Port 8080 is already in use during startup—how do I change it?',
              a: 'Re-run the one-command installer with --port 8081 (Linux/macOS) or -Port 8081 (Windows), or update PIES_PORT and PIES_APP_URL in .env and run docker compose up -d.',
            },
            {
              q: 'Why does the first installation take 2-5 minutes before opening the web UI?',
              a: 'Cold startup pulls PostgreSQL, Redis, and base images, builds the shared plugin runtime image, and builds plus offline self-tests the bundled official solver and evaluator plugins. Subsequent restarts take seconds.',
            },
            {
              q: 'How do I back up and restore pIES data safely?',
              a: 'Use the built-in cross-platform CLI scripts/pies-ops.sh (Linux/macOS) or scripts/pies-ops.ps1 (Windows) for backup, verify, restore, upgrade, and rollback, producing a consistent ies.ops-backup@1.0.0 archive covering PostgreSQL, managed objects, and deployment config.',
            },
            {
              q: 'What is the default administrator account and initial password?',
              a: 'Cold startup seeds admin with initial password pies-admin-initial (unless overridden via PIES_DEFAULT_ADMIN_PASSWORD in .env) and enforces a password change on first sign-in.',
            },
            {
              q: 'Why is the tax_category dropdown empty inside a device Economics tab?',
              a: 'New projects start without a referenced regional tax profile. Open Setup -> Finance, reference a FinanceProfile preset, and return to System Modeling -> Economics to see all operating and capital categories.',
            },
            {
              q: 'Why does the 1-year starter case report negative NPV and IRR out_of_domain or no_solution?',
              a: 'pIES restricts IRR searches to non-negative roots (out_of_domain) and flags strictly negative cash-flow streams as no_solution. Use a 10-25 year horizon and incremental (with-vs-without) difference evaluation for realistic investment studies.',
            },
            {
              q: 'Why do storage optimization runs oscillate with simultaneous valley charging and export?',
              a: 'Whenever export_price >= valley_import_price, LP relaxations chase synthetic buy-low-sell-immediately arbitrage. Keep export tariffs strictly below the lowest valley import rate or disable export.',
            },
          ]
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      }
      heads.push(['script', { type: 'application/ld+json' }, JSON.stringify(faqSchema)])
    }
    return heads
  },

  head: [
    ['meta', { name: 'theme-color', content: '#0e5cad' }],
    ['meta', { name: 'darkreader-lock', content: '' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/images/brand/favicon.svg' }],
    [
      'script',
      {},
      `if(typeof window!=='undefined'&&window.location.hostname==='pies.maopao.fun'){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zutfctt2vb");}`,
    ],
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

  markdown: {
    config(md) {
      const defaultLinkOpen =
        md.renderer.rules.link_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const href = tokens[idx].attrGet('href') || ''
        const html = defaultLinkOpen(tokens, idx, options, env, self)
        if (!href.startsWith('https://demo.pies.maopao.fun')) return html
        if (/\brel="[^"]*"/.test(html)) {
          return html.replace(/\brel="([^"]*)"/, (_m, relVal: string) => {
            const tokensList = relVal.split(/\s+/).filter(Boolean)
            for (const t of ['noopener', 'noreferrer', 'nofollow']) {
              if (!tokensList.includes(t)) tokensList.push(t)
            }
            return `rel="${tokensList.join(' ')}"`
          })
        }
        return html.replace('<a ', '<a rel="noopener noreferrer nofollow" ')
      }
    },
  },

  transformHtml(code) {
    return code.replace(
      /<a\b([^>]*\bhref=["']https:\/\/demo\.pies\.maopao\.fun[^"']*["'][^>]*)>/g,
      (_m, attrs: string) => {
        if (/\brel=["'][^"']*["']/.test(attrs)) {
          return `<a${attrs.replace(/\brel=["']([^"']*)["']/, (_r, relVal: string) => {
            const parts = relVal.split(/\s+/).filter(Boolean)
            for (const t of ['noopener', 'noreferrer', 'nofollow']) {
              if (!parts.includes(t)) parts.push(t)
            }
            return `rel="${parts.join(' ')}"`
          })}>`
        }
        return `<a rel="noopener noreferrer nofollow"${attrs}>`
      },
    )
  },

  locales: {
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: ZH_DEFAULT_TITLE,
      description: ZH_DEFAULT_DESC,
      themeConfig: {
        nav: [
          { text: '首页', link: '/zh/' },
          {
            text: '动态',
            link: '/zh/news/',
            activeMatch: '^/zh/news/',
          },
          {
            text: '使用文档',
            activeMatch: '^/zh/(overview|getting-started|user-guide|tutorials|ai-mcp|faq|reference)/',
            items: [
              { text: '安装部署指南', link: '/zh/getting-started/installation' },
              { text: '软件选型对比', link: '/zh/overview/comparison' },
              { text: '快速入门与手册', link: '/zh/getting-started/quick-start' },
              { text: '工程案例与验证', link: '/zh/tutorials/basic-cases' },
              { text: '5 项能源系统案例与 PyPSA 对比', link: '/zh/tutorials/energy-systems-cases' },
              { text: 'AI 助手（MCP）', link: '/zh/ai-mcp/mcp-quick-start' },
              { text: '安装及使用 FAQ', link: '/zh/faq/' },
              { text: '许可、引用与贡献', link: '/zh/reference/license-citation-contributing' },
            ],
          },
          {
            text: '专业知识库',
            activeMatch: '^/zh/knowledge/',
            items: [
              { text: '知识库总览', link: '/zh/knowledge/' },
              { text: '全周期 MILP 规划建模基础', link: '/zh/knowledge/ies-milp-modeling-primer' },
              { text: '分时电价、需量与全税制财评', link: '/zh/knowledge/tou-demand-and-after-tax-npv' },
              { text: '园区光储协同选型与调度要点', link: '/zh/knowledge/storage-sizing-and-dispatch-guide' },
              { text: '能源系统公开课（14 讲教材）', link: '/courses/energy-systems/index.html', target: '_blank' },
            ],
          },
          {
            text: '开发者',
            link: '/zh/developer/models-and-plugins',
            activeMatch: '^/zh/developer/',
          },
          {
            text: '在线演示',
            link: 'https://demo.pies.maopao.fun/',
            rel: 'noopener noreferrer nofollow',
          },
          {
            text: '社区市场',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/zh/news/': zhNewsSidebar,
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
            '基于 Mozilla Public License 2.0 (MPL-2.0) 开源发布 · <a href="https://github.com/ThermalEng/pIES" target="_blank" rel="noopener">GitHub 主仓</a> · <a href="https://github.com/ThermalEng/pIES/issues/new/choose" target="_blank" rel="noopener">问题反馈与建议</a> · <a href="https://github.com/ThermalEng/pIES-Market" target="_blank" rel="noopener">社区市场仓</a> · <a href="https://demo.pies.maopao.fun/" target="_blank" rel="noopener noreferrer nofollow">在线演示</a> · <a href="/zh/reference/license-citation-contributing">许可、引用与贡献</a> · <a href="/zh/reference/trademarks">版权与商标政策</a> · 联系交流：<a href="mailto:pies@team.maopao.fun">pies@team.maopao.fun</a>',
          copyright:
            'Copyright © 2026 pIES Contributors · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">蜀ICP备2026084683号</a>',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: EN_DEFAULT_TITLE,
      description: EN_DEFAULT_DESC,
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          {
            text: 'News',
            link: '/en/news/',
            activeMatch: '^/en/news/',
          },
          {
            text: 'Docs',
            activeMatch: '^/en/(overview|getting-started|user-guide|tutorials|ai-mcp|faq|reference)/',
            items: [
              { text: 'Installation & Deployment', link: '/en/getting-started/installation' },
              { text: 'Software Comparison', link: '/en/overview/comparison' },
              { text: 'Quick Start & Manual', link: '/en/getting-started/quick-start' },
              { text: 'Cases & Validation', link: '/en/tutorials/basic-cases' },
              { text: '5 Energy Systems Cases vs. PyPSA', link: '/en/tutorials/energy-systems-cases' },
              { text: 'AI & MCP', link: '/en/ai-mcp/mcp-quick-start' },
              { text: 'FAQ', link: '/en/faq/' },
              { text: 'License, Citation & Contributing', link: '/en/reference/license-citation-contributing' },
            ],
          },
          {
            text: 'Knowledge',
            activeMatch: '^/en/knowledge/',
            items: [
              { text: 'Knowledge Overview', link: '/en/knowledge/' },
              { text: 'Full-Horizon MILP Planning Primer', link: '/en/knowledge/ies-milp-modeling-primer' },
              { text: 'TOU Tariffs, Demand & After-Tax NPV', link: '/en/knowledge/tou-demand-and-after-tax-npv' },
              { text: 'PV + Storage Sizing & Dispatch Guide', link: '/en/knowledge/storage-sizing-and-dispatch-guide' },
              { text: 'Energy Systems Course (14 Lectures)', link: '/courses/energy-systems/en/index.html', target: '_blank' },
            ],
          },
          {
            text: 'Developers',
            link: '/en/developer/models-and-plugins',
            activeMatch: '^/en/developer/',
          },
          {
            text: 'Live Demo',
            link: 'https://demo.pies.maopao.fun/',
            rel: 'noopener noreferrer nofollow',
          },
          {
            text: 'Market',
            link: 'https://market.pies.maopao.fun/',
          },
        ],
        sidebar: {
          '/en/news/': enNewsSidebar,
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
            'Released under Mozilla Public License 2.0 (MPL-2.0) · <a href="https://github.com/ThermalEng/pIES" target="_blank" rel="noopener">GitHub Repo</a> · <a href="https://github.com/ThermalEng/pIES/issues/new/choose" target="_blank" rel="noopener">Issues &amp; Feedback</a> · <a href="https://github.com/ThermalEng/pIES-Market" target="_blank" rel="noopener">Market Repo</a> · <a href="https://demo.pies.maopao.fun/" target="_blank" rel="noopener noreferrer nofollow">Live Demo</a> · <a href="/en/reference/license-citation-contributing">License, Citation &amp; Contributing</a> · <a href="/en/reference/trademarks">Copyright &amp; Trademarks</a> · Contact: <a href="mailto:pies@team.maopao.fun">pies@team.maopao.fun</a>',
          copyright:
            'Copyright © 2026 pIES Contributors · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">蜀ICP备2026084683号</a>',
        },
      },
    },
  },
})
