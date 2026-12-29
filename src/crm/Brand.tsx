/** CLATutor gavel mark and name, set the way clatutor.com sets them in its counselling panel. */
export function Brand({ tagline = false }: { tagline?: boolean }) {
  return (
    <a className="brand" href="/" title="CLATutor website">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="32" fill="#FFB400"/><g fill="#0A0A0A"><g transform="rotate(40 30 26)"><rect x="17" y="19" width="22" height="13" rx="2"/><rect x="14" y="16.500" width="4.500" height="18" rx="2"/><rect x="37.500" y="16.500" width="4.500" height="18" rx="2"/></g><path d="M34 30.500 50.500 44a3 3 0 0 1-3.800 4.700L30.500 35z"/><rect x="13" y="45" width="22" height="4.500" rx="2"/></g>
      </svg>
      <div>
        <div className="brand-name">CLATutor</div>
        {tagline && <div className="brand-tag">Shaping minds since 2008</div>}
      </div>
    </a>
  )
}
