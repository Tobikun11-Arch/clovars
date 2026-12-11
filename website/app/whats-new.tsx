'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CHANGELOG, isReleased } from './changelog'

/** "What's new" link that opens the release notes in a dialog on the page. */
export function WhatsNew({ version }: { version: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const entries = CHANGELOG.filter((e) => isReleased(e.version, version))
  // The dialog is portaled to <body> so it doesn't inherit the CTA block's centered text and scaling.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (entries.length === 0) return null

  return (
    <>
      <button type="button" className="final__notes" onClick={() => dialog.current?.showModal()}>
        What&apos;s new in {version}
      </button>

      {mounted &&
        createPortal(
          // Clicking the dimmed backdrop (the dialog element itself) closes it
          <dialog
            ref={dialog}
            className="changelog"
            aria-labelledby="changelog-title"
            onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          >
            <div className="changelog__inner">
              <div className="changelog__head">
                <h2 id="changelog-title">What&apos;s new</h2>
                <button
                  type="button"
                  className="changelog__close"
                  onClick={() => dialog.current?.close()}
                  aria-label="Close"
                >
                  &#10005;
                </button>
              </div>
              {entries.map((e) => (
                <section key={e.version} className="changelog__entry">
                  <h3>
                    Version {e.version} <span>{e.date}</span>
                  </h3>
                  <ul>
                    {e.changes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </dialog>,
          document.body
        )}
    </>
  )
}
