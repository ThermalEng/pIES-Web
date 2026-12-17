import { useI18n } from '../i18n'

/**
 * 全局只读演示提示条：固定于全站最顶部（含登录页与工作台所有子页），
 * 明确告知访客当前为纯前端脱敏预计算演示，非真实在线求解环境。
 */
export function DemoBanner() {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const installUrl = zh
    ? 'https://pies.maopao.fun/zh/getting-started/installation'
    : 'https://pies.maopao.fun/en/getting-started/installation'

  return (
    <div className="ies-demo-banner" role="status" aria-live="polite">
      <span className="ies-demo-banner__badge">{zh ? '在线演示 · DEMO' : 'ONLINE DEMO'}</span>
      <span className="ies-demo-banner__text">
        {zh
          ? '当前为纯前端只读演示，展示脱敏预计算结果，非真实在线求解（不支持计算与保存）。'
          : 'Read-only static demo with precomputed anonymized results — not a live solver (compute & save disabled).'}
      </span>
      <a
        href={installUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="ies-demo-banner__link"
      >
        {zh ? '本地安装完整版 →' : 'Install full version →'}
      </a>
    </div>
  )
}
