import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SummaryLayout, pageTitleClass, sheetInset } from '@/editable/sections/PageSections'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Login', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout aside={<p className="text-base font-bold uppercase text-[var(--slot4-accent)]">{pagesContent.auth.login.badge}</p>}>
          <h1 className={pageTitleClass}>{pagesContent.auth.login.title}</h1>
          <p className="mt-5 text-[15px] leading-7 text-[#3a3a3a]">{pagesContent.auth.login.description}</p>
          <div className="mt-8 max-w-md">
            <EditableLocalLoginForm />
            <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">New here? <Link href="/signup" className="font-medium text-[var(--slot4-accent)] underline underline-offset-4">{pagesContent.auth.login.createCta}</Link></p>
          </div>
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
