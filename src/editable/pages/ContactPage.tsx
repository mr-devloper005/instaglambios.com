import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { SummaryLayout, pageTitleClass, sheetInset } from '@/editable/sections/PageSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function ContactPage() {
  const { contact } = pagesContent
  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout aside={<p className="text-base font-bold uppercase text-[var(--slot4-accent)]">{contact.eyebrow}</p>}>
          <h1 className={pageTitleClass}>{contact.title}</h1>
          <p className="mt-5 text-[15px] leading-7 text-[#3a3a3a]">{contact.description}</p>
          <EditableContactLeadForm />
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
