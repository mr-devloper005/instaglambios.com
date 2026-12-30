import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'

/** Same drawing as public/favicon.svg — keep the two in step. */
export function EditableLogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" fill="#1f7a82" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeWidth="6" />
      <circle cx="32" cy="32" r="8" fill="#fff" />
      <circle cx="51" cy="13" r="5" fill="#fff" />
    </svg>
  )
}

export function EditableLogo() {
  return (
    <Link href="/" aria-label={`${SITE_CONFIG.name} home`} className="relative inline-flex min-w-0 items-center gap-3 py-2 pr-3">
      {/* Pale disc behind the end of the wordmark */}
      <span className="absolute right-0 top-1/2 h-14 w-14 -translate-y-1/2 rounded-full bg-[#f1f1f1] sm:h-16 sm:w-16" aria-hidden="true" />
      <EditableLogoMark className="relative h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
      <span className="relative truncate text-[13px] font-medium uppercase tracking-[0.22em] text-[#1c1c1c] sm:text-[17px] sm:tracking-[0.28em]">
        {SITE_CONFIG.name}
      </span>
    </Link>
  )
}
