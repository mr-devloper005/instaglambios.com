'use client'

import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export type SummaryItem = { id: string; label: string }

const HEADER_OFFSET = 130

/** "Summary" column: in-page links that follow the reader's scroll position. */
export function EditableSummaryNav({ items, title = 'Summary' }: { items: SummaryItem[]; title?: string }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const update = () => {
      let current = items[0]?.id
      for (const item of items) {
        const element = document.getElementById(item.id)
        if (element && element.getBoundingClientRect().top <= HEADER_OFFSET) current = item.id
      }
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [items])

  if (!items.length) return null

  const links = (
    <ul className="grid gap-1">
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <li key={item.id} className={isActive ? 'mb-2 border-b border-[#e6e6e6]' : undefined}>
            <a
              href={`#${item.id}`}
              aria-current={isActive ? 'location' : undefined}
              className={`inline-block text-[15px] font-medium leading-[1.45] transition ${
                isActive ? '-mb-px border-b-2 border-[var(--slot4-accent)] pb-2 text-[var(--slot4-page-text)]' : 'py-1 text-[#767676] hover:text-[var(--slot4-accent)]'
              }`}
            >
              {item.label}
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <details className="group border border-[#dcdcdc] md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-base font-bold uppercase text-[var(--slot4-accent)] [&::-webkit-details-marker]:hidden">
          {title} <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4">{links}</div>
      </details>
      <nav aria-label={title} className="hidden md:sticky md:top-[92px] md:block md:max-h-[calc(100vh-110px)] md:overflow-y-auto">
        <p className="mb-7 text-base font-bold uppercase text-[var(--slot4-accent)]">{title}</p>
        {links}
      </nav>
    </>
  )
}
