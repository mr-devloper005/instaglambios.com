import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { EditableLogo } from '@/editable/shell/EditableLogo'
import { globalContent } from '@/editable/content/global.content'

export function EditableFooter() {
  return (
    <footer>
      <div className="grid gap-10 border-t border-[#dcdcdc] bg-white px-5 py-12 sm:grid-cols-[2fr_1fr_1fr_1fr] sm:px-8 lg:px-[5.6%]">
        <div className="min-w-0">
          <EditableLogo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--slot4-muted-text)]">{SITE_CONFIG.description}</p>
        </div>
        {globalContent.footer.columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-bold uppercase text-[var(--slot4-accent)]">{column.title}</h2>
            <ul className="mt-3 grid">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1.5 text-sm text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="px-4 py-4 text-center text-xs text-white">© {new Date().getFullYear()} {SITE_CONFIG.name}</p>
    </footer>
  )
}
