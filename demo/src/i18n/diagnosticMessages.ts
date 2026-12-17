/**
 * 单源诊断与修复建议文案适配层（1.11.0-S2）。
 *
 * 直接导入仓库根 `contracts/diagnostics/messages-1.0.0.json`（Docker 构建镜像中位于
 * `/contracts/diagnostics/messages-1.0.0.json`，相对路径 `../../../contracts/...` 在
 * 本地源码与容器 `/app/src/i18n/` 中完全一致），将 `zh-CN` / `en-US` 映射到前端既有
 * `zh` / `en` 语言键，不改变全站 `Locale` 类型。
 */

import diagnosticCatalog from './messages-1.0.0.json'

interface DiagnosticMessageEntry {
  'zh-CN': string
  'en-US': string
  agent?: string
}

interface DiagnosticCatalog {
  messages: Record<string, DiagnosticMessageEntry>
  fix_hints: Record<string, DiagnosticMessageEntry>
}

const catalog = diagnosticCatalog as DiagnosticCatalog

function projectLocale(lang: 'zh-CN' | 'en-US'): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, entry] of Object.entries(catalog.messages)) {
    out[key] = entry[lang]
  }
  for (const [key, entry] of Object.entries(catalog.fix_hints)) {
    out[key] = entry[lang]
  }
  return out
}

export const diagnosticMessagesZh: Record<string, string> = {
  ...projectLocale('zh-CN'),
  'ies.demo.compute_disabled':
    '在线演示环境为纯前端预计算模式，不开放实时计算求解。您可直接前往「任务中心」或「结果分析」浏览已封存的完整优化结果，或按官网指南一键本地安装体验完整功能。',
  'ies.demo.readonly_blocked':
    '在线演示环境为只读预览模式，不支持修改、删除或上传保存。如需完整建模与计算能力，请访问 pies.maopao.fun 一键本地安装。',
}
export const diagnosticMessagesEn: Record<string, string> = {
  ...projectLocale('en-US'),
  'ies.demo.compute_disabled':
    'Online Demo runs in pure-frontend precomputed mode without a live solver. Open Tasks or Results to inspect the full sealed optimization evidence, or install pIES locally at pies.maopao.fun.',
  'ies.demo.readonly_blocked':
    'Online Demo runs in read-only preview mode (saving, deleting, and uploads are disabled). Install pIES locally at pies.maopao.fun for full editing and computation.',
}
