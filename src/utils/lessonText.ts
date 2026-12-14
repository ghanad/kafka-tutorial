/**
 * Extracts the readable text of a lesson while leaving out its figures.
 *
 * Lesson pages mix prose with inline SVG diagrams and interactive
 * simulators. When the reader copies the lesson, only the prose, headings,
 * lists, callouts, code samples and tables should come along — the diagrams
 * and their controls are dropped.
 *
 * Figures are detected in two ways:
 * - an explicit `data-lesson-figure` attribute on the widget root, and
 * - the shared markers every diagram/simulator already renders
 *   (`svg[role="img"]`, `[role="progressbar"]`, `input[type="range"]`).
 *
 * The extraction clones the content into an off-screen node so the browser
 * can normalize whitespace and line breaks with `innerText`, then removes the
 * figure cards, controls and icons from the clone before reading it.
 */

const FIGURE_MARKER_SELECTOR =
  '[data-lesson-figure], svg[role="img"], [role="progressbar"], input[type="range"]'

function removeFigures(clone: HTMLElement): void {
  const markers = Array.from(clone.querySelectorAll(FIGURE_MARKER_SELECTOR))
  const rootsToRemove = new Set<Element>()

  for (const marker of markers) {
    let node: Element | null = marker
    while (node && node.parentElement !== clone) {
      node = node.parentElement
    }
    if (node) rootsToRemove.add(node)
  }

  rootsToRemove.forEach((node) => node.remove())
}

export function extractLessonText(root: HTMLElement): string {
  const clone = root.cloneNode(true) as HTMLElement

  removeFigures(clone)

  // Controls, icons, and code block headers (file/language labels) should never
  // leak into the copied prose. In particular, a bare "bash" line in the copied
  // text can trip uBlock Origin's generic ClickFix clipboard filter.
  clone
    .querySelectorAll(
      'button, input, select, textarea, svg, [data-lesson-copy-ignore]',
    )
    .forEach((node) => node.remove())

  // Collapsed deep dives still hold lesson text, so expand them in the clone.
  clone.querySelectorAll('details').forEach((details) => {
    details.open = true
  })

  clone.setAttribute('aria-hidden', 'true')
  clone.style.position = 'fixed'
  clone.style.top = '0'
  clone.style.left = '-9999px'
  clone.style.width = `${root.clientWidth || 800}px`
  clone.style.pointerEvents = 'none'

  document.body.appendChild(clone)

  try {
    return clone.innerText.replace(/\n{3,}/g, '\n\n').trim()
  } finally {
    clone.remove()
  }
}
