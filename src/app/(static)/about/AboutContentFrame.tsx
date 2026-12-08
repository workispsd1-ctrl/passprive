'use client'

import { useEffect, useRef, useState } from 'react'

// app parity: AboutAppScreen buildHtmlDocument — the CMS HTML in its own styled document
const STYLE = `
  body { margin: 0; font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-weight: 500; color: rgba(44,45,50,1); font-size: 14px; line-height: 22px; }
  h1,h2,h3,h4,h5,h6 { color: #130E18; line-height: 1.3; }
  li { margin-bottom: 6px; }
  a { color: #FF4800; text-decoration: none; }
  blockquote { margin: 0; padding: 8px 12px; background: #F7F3FC; border-left: 3px solid #FF4800; border-radius: 8px; }
  table { border-collapse: collapse; } th, td { text-align: left; }
  img { max-width: 100%; height: auto; border-radius: 10px; }
  html[data-theme=dark] { color-scheme: dark; }
  html[data-theme=dark] body { color: #E6E1E5; }
  html[data-theme=dark] :is(h1,h2,h3,h4,h5,h6) { color: #FFFBFF; }
  html[data-theme=dark] blockquote { background: #322F35; }
`

/** Appearance: the frame is its own document, so copy the site's theme onto it. */
function syncTheme(frame: HTMLIFrameElement | null) {
  const doc = frame?.contentDocument
  if (doc) doc.documentElement.dataset.theme = document.documentElement.dataset.theme ?? 'light'
}

/**
 * Renders CMS HTML the way the app's WebView does: in a sandboxed frame with
 * scripts disabled, so nothing in the content can run on this site. Same-origin
 * is allowed only so the frame can be sized to its content.
 */
export function AboutContentFrame({ html }: { html: string }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(200)

  useEffect(() => {
    const sync = () => syncTheme(ref.current)
    // the frame can finish loading before hydration, when onLoad isn't attached yet
    sync()
    const doc = ref.current?.contentDocument
    if (doc?.readyState === 'complete') setHeight(doc.documentElement.scrollHeight)
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  return (
    <iframe
      ref={ref}
      title='About PassPrivé'
      sandbox='allow-same-origin allow-popups'
      srcDoc={`<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>${STYLE}</style></head><body>${html}</body></html>`}
      onLoad={() => {
        const doc = ref.current?.contentDocument
        syncTheme(ref.current)
        if (doc) setHeight(doc.documentElement.scrollHeight)
      }}
      className='block w-full border-0'
      style={{ height }}
    />
  )
}
