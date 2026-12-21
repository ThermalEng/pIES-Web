function pickLocale(acceptLanguage) {
  if (!acceptLanguage) return 'en'

  const candidates = String(acceptLanguage)
    .split(',')
    .map((part, index) => {
      const [rawTag, ...params] = part.trim().split(';')
      const tag = (rawTag || '').trim().toLowerCase()
      let q = 1
      for (const param of params) {
        const [k, v] = param.trim().split('=')
        if (k && k.trim().toLowerCase() === 'q' && v !== undefined) {
          const parsed = Number.parseFloat(v.trim())
          if (Number.isFinite(parsed)) q = parsed
        }
      }
      return { tag, q, index }
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => (b.q !== a.q ? b.q - a.q : a.index - b.index))

  for (const { tag } of candidates) {
    if (tag === 'zh' || tag.startsWith('zh-')) return 'zh'
    if (tag === 'en' || tag.startsWith('en-')) return 'en'
  }
  return 'en'
}

export function onRequest(context) {
  const { request } = context
  const url = new URL(request.url)
  const locale = pickLocale(request.headers.get('accept-language'))
  const origin =
    url.protocol === 'http:' && url.hostname === 'pies.maopao.fun'
      ? 'https://pies.maopao.fun'
      : url.origin
  const location = new URL(`/${locale}/${url.search}`, origin).toString()

  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      Vary: 'Accept-Language',
      'Cache-Control': 'private, no-store',
    },
  })
}
