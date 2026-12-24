import { shared } from '@/content/copy'
import { errorWords } from '@/content/errors'
import { emergencyNumbers, smsHref, supportLines, telHref, textLabel } from '@/content/helplines'
import { offlineCss } from './offlineCss'

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const link = (href: string, words: string, attributes = '') => `<a${attributes} href="${escape(href)}">${escape(words)}</a>`

/**
 * DESIGN.md 12.6: plain HTML with no scripts or outside files. A string, because
 * a route handler cannot render React. Same order as ./ServerError.tsx.
 */
export function offlineHtml(preview: boolean): string {
  const { header, help, crisis } = shared
  const emergency = emergencyNumbers
    .map((call) => link(telHref(call), call.display, ' class="crisis-number"'))
    .join(` ${escape(help.or)} `)
  const lines = supportLines
    .map((line) => {
      const links = [
        line.call && link(telHref(line.call), `${help.call} ${line.call.display}`),
        line.text && link(smsHref(line.text), textLabel(line.text)),
      ]
      return `<li><strong>${escape(line.name)}</strong>
<div class="numbers-links">${links.filter(Boolean).join('')}</div>
<div class="numbers-small">${escape(`${line.hours} · ${line.cost}`)}</div>${
        line.note ? `<div class="numbers-small">${escape(line.note)}</div>` : ''
      }</li>`
    })
    .join('\n')

  return `<!DOCTYPE html>
<html lang="en-IE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#141216">
<link rel="icon" href="data:,">
<title>${escape(errorWords.offlineTitle)}</title>
<style>${offlineCss}</style>
</head>
<body>
<a class="skip-link" href="#main">${escape(header.skip)}</a>
${preview ? `<p class="preview-banner">${escape(shared.previewBanner)}</p>` : ''}
<header><div class="header-row">
${link('/help', header.helpNow, ' class="help-now"')}
<a class="brand" translate="no" href="/" aria-label="${escape(header.homeLabel)}">${escape(header.wordmark)}</a>
</div></header>
<main id="main" class="page">
<div class="paper">
<h1>${escape(errorWords.offlineHeading)}</h1>
<p>${escape(errorWords.offlineLead)}</p>
<p class="error-links">${link('/', errorWords.home, ' class="btn"')}${link('/reset', errorWords.breathe)}${link('/help', header.helpNow)}</p>
</div>
<section class="numbers" aria-labelledby="numbers-heading">
<h2 id="numbers-heading">${escape(help.lines)}</h2>
<p><strong>${escape(help.emergency)}</strong> ${emergency}.</p>
<ul>
${lines}
</ul>
<p>${link('/help', crisis.moreWays)}</p>
</section>
</main>
</body>
</html>`
}
