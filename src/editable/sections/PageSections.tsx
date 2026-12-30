import type { ReactNode } from 'react'
import Link from 'next/link'

/** Horizontal inset shared by every block on the sheet. */
export const sheetInset = 'px-5 sm:px-8 lg:px-[5.6%]'

/** Summary column + reading column, the core layout of the site. */
export function SummaryLayout({ aside, children, wide = false }: { aside: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className="grid gap-8 md:grid-cols-[23.4%_minmax(0,1fr)] md:gap-x-[2.2%]">
      <aside className="min-w-0">{aside}</aside>
      <div className={`min-w-0 ${wide ? '' : 'xl:max-w-[78%]'}`}>{children}</div>
    </div>
  )
}

export function SectionHeading({ title, href, linkLabel, note }: { title: string; href?: string; linkLabel?: string; note?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-[#e6e6e6]">
      <h2 className="-mb-px border-b-2 border-[var(--slot4-accent)] pb-3 text-xl font-bold uppercase text-[var(--slot4-page-text)] sm:text-2xl">{title}</h2>
      <div className="flex items-center gap-4 pb-3 text-sm">
        {note ? <span className="text-[var(--slot4-muted-text)]">{note}</span> : null}
        {href ? <Link href={href} className="font-medium text-[var(--slot4-accent)] hover:underline">{linkLabel || 'View all'}</Link> : null}
      </div>
    </div>
  )
}

export function Chip({ children, href }: { children: ReactNode; href?: string }) {
  const style = 'inline-block bg-[#f4f4f4] px-3 py-1.5 text-[13px] text-[#3a3a3a]'
  return href ? <Link href={href} className={`${style} transition hover:bg-[var(--slot4-accent-soft)] hover:text-[var(--slot4-accent)]`}>{children}</Link> : <span className={style}>{children}</span>
}

export const pageTitleClass = 'text-balance text-[1.625rem] font-bold uppercase leading-[1.18] text-[#2b2b2b] sm:text-[2.125rem]'
export const primaryButtonClass = 'inline-flex min-h-11 items-center justify-center gap-2 bg-[var(--slot4-accent-fill)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--slot4-dark-bg)]'
export const secondaryButtonClass = 'inline-flex min-h-11 items-center justify-center gap-2 border border-[var(--slot4-accent)] px-5 py-2.5 text-sm font-medium text-[var(--slot4-accent)] transition hover:bg-[var(--slot4-accent-soft)]'
