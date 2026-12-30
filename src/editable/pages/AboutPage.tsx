import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSummaryNav } from '@/editable/components/EditableSummaryNav'
import { SummaryLayout, pageTitleClass, primaryButtonClass, sheetInset } from '@/editable/sections/PageSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

const { about } = pagesContent
const summary = [{ id: 'introduction', label: 'Introduction' }, ...about.values.map((value, index) => ({ id: `about-${index + 1}`, label: value.title }))]

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout aside={<EditableSummaryNav items={summary} />}>
          <h1 id="introduction" className={pageTitleClass}>About {SITE_CONFIG.name}</h1>
          <p className="mt-6 text-[17px] leading-8">{about.description}</p>
          {about.paragraphs.map((paragraph) => <p key={paragraph} className="mt-5 text-[15px] leading-7 text-[#3a3a3a]">{paragraph}</p>)}
          {about.values.map((value, index) => (
            <section key={value.title} id={`about-${index + 1}`} className="mt-10">
              <h2 className="text-[1.375rem] font-bold uppercase leading-snug">{value.title}</h2>
              <p className="mt-3 text-[15px] leading-7 text-[#3a3a3a]">{value.description}</p>
            </section>
          ))}
          <Link href="/contact" className={`mt-10 ${primaryButtonClass}`}>Contact us</Link>
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
