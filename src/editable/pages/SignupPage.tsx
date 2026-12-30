import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SummaryLayout, pageTitleClass, sheetInset } from '@/editable/sections/PageSections'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Sign up', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className={`pb-16 pt-10 lg:pt-14 ${sheetInset}`}>
        <SummaryLayout aside={<p className="text-base font-bold uppercase text-[var(--slot4-accent)]">{pagesContent.auth.signup.badge}</p>}>
          <h1 className={pageTitleClass}>{pagesContent.auth.signup.title}</h1>
          <p className="mt-5 text-[15px] leading-7 text-[#3a3a3a]">{pagesContent.auth.signup.description}</p>
          <div className="mt-8 max-w-md">
            <EditableLocalSignupForm />
            <p className="mt-6 text-sm text-[var(--slot4-muted-text)]">Already have an account? <Link href="/login" className="font-medium text-[var(--slot4-accent)] underline underline-offset-4">{pagesContent.auth.signup.loginCta}</Link></p>
          </div>
        </SummaryLayout>
      </main>
    </EditableSiteShell>
  )
}
