import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Page not found — Tiana Horn",
  description: "This page wandered off. Head back to the studio.",
}

/*
 * 404, riso edition: the same two-plate print as the hero. The plates start
 * out of register and slide back into place, then sit still.
 */
export default function NotFound() {
  return (
    <main className="ri nf">
      <div className="ri-dots" aria-hidden="true" />

      <header className="ri-head">
        <a href="/" className="ri-mark">
          tiana horn
        </a>
        <nav aria-label="Site" className="ri-nav">
          <a href="/#desktop">About</a>
          <a href="/#experience">Experience</a>
          <a href="/#contact" className="ri-nav-hot">
            Contact
          </a>
        </nav>
      </header>

      <div className="nf-body">
        <div className="nf-art" aria-hidden="true">
          <div className="nf-circle" />
          <div className="nf-ring" />
          <span className="nf-num nf-num-back">404</span>
          <span className="nf-num nf-num-front">404</span>
        </div>

        <div className="nf-copy">
          <h1 className="nf-h1">This page hopped off.</h1>
          <p className="ri-bio">
            Whatever was here has moved, or it never existed. The good stuff is still back in the
            studio, though.
          </p>
          <div className="ri-ctas">
            <a href="/" className="ri-btn ri-btn-solid">
              Take me home
            </a>
            <a href="/#contact" className="ri-btn ri-btn-line">
              Say hi
            </a>
          </div>
        </div>
      </div>
    </main>
  )
}
